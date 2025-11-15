import React, { useRef, useEffect, useState } from 'react';
import { WebView } from 'react-native-webview';
import { View, StyleSheet, Alert } from 'react-native';
import { useOfflineMaps } from '../../hooks/useOfflineMaps';
import * as FileSystem from 'expo-file-system';

interface MapContainerProps {
  drawingState: any;
  shapes: any[];
  onMapPress: (coordinate: { latitude: number; longitude: number }) => void;
  mapRef: any;
}

const MapContainer: React.FC<MapContainerProps> = ({
  drawingState,
  shapes,
  onMapPress,
  mapRef
}) => {
  const webViewRef = useRef<WebView>(null);
  const { 
    tileService, 
    getDownloadedRegions, 
    regions 
  } = useOfflineMaps();
  const [downloadedRegions, setDownloadedRegions] = useState<string[]>([]);
  const [isUsingOffline, setIsUsingOffline] = useState(false);
  const [webViewReady, setWebViewReady] = useState(false);
  const [currentViewport, setCurrentViewport] = useState<{
    bounds: { north: number; south: number; east: number; west: number };
    zoom: number;
  } | null>(null);

  const mapHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgroPlanner Map</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <style>
        body { 
            margin: 0; 
            padding: 0; 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        #map { 
            height: 100vh; 
            width: 100vw; 
            background: #f8f9fa;
        }
        
        .leaflet-control-zoom { 
            display: none !important; 
        }
        .leaflet-control-attribution { 
            display: none !important; 
        }
        
        .drawing-polygon {
            stroke: #3182ce;
            stroke-width: 3;
            fill: rgba(49, 130, 206, 0.1);
            stroke-dasharray: 10, 5;
        }
        
        .saved-field {
            stroke: #38a169;
            stroke-width: 3;
            fill: rgba(56, 161, 105, 0.2);
        }
        
        .field-marker {
            background: #3182ce;
            border: 3px solid white;
            border-radius: 50%;
            width: 12px;
            height: 12px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        
        .map-indicator {
            position: absolute;
            top: 10px;
            right: 10px;
            color: white;
            padding: 8px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            z-index: 1000;
            backdrop-filter: blur(10px);
            background: rgba(0, 0, 0, 0.8);
        }
        
        .offline-indicator {
            background: rgba(56, 161, 105, 0.9);
        }
        
        .online-indicator {
            background: rgba(0, 0, 0, 0.8);
        }
        
        .loading-indicator {
            background: rgba(245, 158, 11, 0.9);
        }
        
        .hybrid-indicator {
            background: rgba(49, 130, 206, 0.9);
        }
    </style>
</head>
<body>
    <div id="map"></div>
    <div id="mapIndicator" class="map-indicator online-indicator">🌐 Онлайн</div>
    
    <script>
        let map;
        let currentMarkers = [];
        let currentPolygon = null;
        let savedPolygons = [];
        let offlineLayers = new Map();
        let onlineLayer = null;
        let isOfflineMode = false;
        let currentBounds = null;
        let currentZoom = 10;
        
        function initMap() {
            console.log('Initializing map...');
            
            map = L.map('map', {
                zoomControl: false,
                attributionControl: false,
                preferCanvas: true,
                fadeAnimation: true,
                zoomAnimation: true
            }).setView([55.7558, 37.6173], 10);
            
            onlineLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '',
                maxZoom: 19,
                detectRetina: true
            }).addTo(map);
            
            updateIndicator('online');
            
            map.on('click', function(e) {
                window.ReactNativeWebView.postMessage(
                    JSON.stringify({
                        type: 'mapClick',
                        latitude: e.latlng.lat,
                        longitude: e.latlng.lng
                    })
                );
            });
            
            map.on('moveend', function() {
                const bounds = map.getBounds();
                const zoom = map.getZoom();
                currentBounds = bounds;
                currentZoom = zoom;
                
                window.ReactNativeWebView.postMessage(
                    JSON.stringify({
                        type: 'mapMove',
                        bounds: {
                            north: bounds.getNorth(),
                            south: bounds.getSouth(),
                            east: bounds.getEast(),
                            west: bounds.getWest()
                        },
                        zoom: zoom,
                        isOffline: isOfflineMode
                    })
                );
            });
            
            currentBounds = map.getBounds();
            currentZoom = map.getZoom();
            
            console.log('Map initialized successfully');
            
            window.ReactNativeWebView.postMessage(
                JSON.stringify({
                    type: 'mapReady'
                })
            );
        }
        
        function updateIndicator(mode) {
            const indicator = document.getElementById('mapIndicator');
            indicator.className = 'map-indicator';
            
            switch(mode) {
                case 'offline':
                    indicator.textContent = '📱 Оффлайн';
                    indicator.classList.add('offline-indicator');
                    break;
                case 'online':
                    indicator.textContent = '🌐 Онлайн';
                    indicator.classList.add('online-indicator');
                    break;
                case 'loading':
                    indicator.textContent = '⏳ Загрузка...';
                    indicator.classList.add('loading-indicator');
                    break;
                case 'hybrid':
                    indicator.textContent = '🔀 Гибрид';
                    indicator.classList.add('hybrid-indicator');
                    break;
            }
        }
        
        function loadOfflineRegion(regionId) {
            console.log('Loading offline region:', regionId);
  
            if (offlineLayers.has(regionId)) {
                console.log('ℹRegion already loaded:', regionId);
                return;
            }
            
            const offlineLayer = L.tileLayer('', {
                maxZoom: 19,
                minZoom: 0,
                tileSize: 256,
                detectRetina: true,
                
                getTileUrl: function(coords) {
                    const z = coords.z;
                    const x = coords.x;
                    const y = coords.y;
                    
                    return 'react-native://tile/' + regionId + '/' + z + '/' + x + '/' + y + '.png';
                }
            });
            
            offlineLayer.addTo(map);
            offlineLayers.set(regionId, offlineLayer);
            
            updateIndicator('hybrid');
            
            console.log('Offline region loaded (hybrid):', regionId);
            
            window.ReactNativeWebView.postMessage(
                JSON.stringify({
                    type: 'offlineRegionLoaded',
                    regionId: regionId,
                    mode: 'hybrid'
                })
            );
        }
        
        function switchToFullOfflineMode() {
            if (onlineLayer) {
                map.removeLayer(onlineLayer);
            }
            isOfflineMode = true;
            updateIndicator('offline');
            
            window.ReactNativeWebView.postMessage(
                JSON.stringify({
                    type: 'offlineModeChanged',
                    isOffline: true
                })
            );
        }

        function switchToOnlineMode() {
            // Удаляем все оффлайн слои
            offlineLayers.forEach((layer, regionId) => {
                map.removeLayer(layer);
            });
            offlineLayers.clear();
            
            // Восстанавливаем онлайн слой
            if (onlineLayer && !map.hasLayer(onlineLayer)) {
                onlineLayer.addTo(map);
            }
            
            isOfflineMode = false;
            updateIndicator('online');
            
            window.ReactNativeWebView.postMessage(
                JSON.stringify({
                    type: 'offlineModeChanged',
                    isOffline: false
                })
            );
        }
        
        // Удаление оффлайн региона
        function removeOfflineRegion(regionId) {
            if (offlineLayers.has(regionId)) {
                const layer = offlineLayers.get(regionId);
                map.removeLayer(layer);
                offlineLayers.delete(regionId);
                
                if (offlineLayers.size === 0) {
                    updateIndicator('online');
                } else {
                    updateIndicator('hybrid');
                }
                
                console.log('Offline region removed:', regionId);
            }
        }
        
        function getLoadedOfflineRegions() {
            return Array.from(offlineLayers.keys());
        }
        
        function updatePoints(points) {
            currentMarkers.forEach(marker => map.removeLayer(marker));
            currentMarkers = [];
            
            points.forEach((point, index) => {
                const marker = L.circleMarker([point.latitude, point.longitude], {
                    radius: 8,
                    fillColor: '#3182ce',
                    color: '#ffffff',
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.9,
                    className: 'field-marker'
                }).addTo(map);
                
                marker.bindPopup(\`Точка \${point.name || (index + 1)}\`);
                currentMarkers.push(marker);
            });
            
            if (points.length >= 2) {
                const latlngs = points.map(p => [p.latitude, p.longitude]);
                if (points.length >= 3) {
                    latlngs.push([points[0].latitude, points[0].longitude]);
                }
                
                if (currentPolygon) {
                    map.removeLayer(currentPolygon);
                }
                
                currentPolygon = L.polygon(latlngs, {
                    color: '#3182ce',
                    fillColor: '#3182ce',
                    fillOpacity: 0.1,
                    weight: 3,
                    dashArray: '10, 5',
                    className: 'drawing-polygon'
                }).addTo(map);
            } else if (currentPolygon) {
                map.removeLayer(currentPolygon);
                currentPolygon = null;
            }
            
            if (points.length > 0) {
                const group = new L.FeatureGroup([...currentMarkers, ...(currentPolygon ? [currentPolygon] : [])]);
                map.fitBounds(group.getBounds(), { padding: [20, 20] });
            }
        }
        
        function updateShapes(shapes) {
            savedPolygons.forEach(polygon => map.removeLayer(polygon));
            savedPolygons = [];
            
            shapes.forEach((shape, index) => {
                const latlngs = shape.points.map(p => [p.latitude, p.longitude]);
                latlngs.push([shape.points[0].latitude, shape.points[0].longitude]);
                
                const polygon = L.polygon(latlngs, {
                    color: '#38a169',
                    fillColor: '#38a169',
                    fillOpacity: 0.2,
                    weight: 3,
                    className: 'saved-field'
                }).addTo(map)
                .bindPopup(\`
                    <div style="padding: 8px;">
                        <strong>\${shape.fieldData?.name || 'Поле ' + (index + 1)}</strong><br>
                        \${shape.fieldData?.area ? shape.fieldData.area + ' га' : ''}<br>
                        \${shape.fieldData?.crop ? 'Культура: ' + shape.fieldData.crop : ''}
                    </div>
                \`);
                
                savedPolygons.push(polygon);
            });
        }
        
        document.addEventListener('DOMContentLoaded', initMap);
    </script>
</body>
</html>
  `;

  const checkRegionIntersection = (regionBounds: any, viewportBounds: any) => {
    return !(regionBounds.east < viewportBounds.west || 
             regionBounds.west > viewportBounds.east || 
             regionBounds.south > viewportBounds.north || 
             regionBounds.north < viewportBounds.south);
  };

  useEffect(() => {
    loadDownloadedRegions();
  }, []);

  const loadDownloadedRegions = async () => {
    try {
      const downloaded = await getDownloadedRegions();
      console.log(' Downloaded regions found:', downloaded);
      setDownloadedRegions(downloaded);
    } catch (error) {
      console.error('Error loading downloaded regions:', error);
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('WebView message:', data.type, data);

      switch (data.type) {
        case 'mapClick':
          onMapPress({
            latitude: data.latitude,
            longitude: data.longitude
          });
          break;

        case 'mapMove':
          setCurrentViewport({
            bounds: data.bounds,
            zoom: data.zoom
          });
          console.log('Map moved, offline:', data.isOffline);
          
          handleCheckOfflineRegions(data.bounds, data.zoom);
          break;

        case 'mapReady':
          console.log('WebView map is ready');
          setWebViewReady(true);
          break;

        case 'offlineModeChanged':
          setIsUsingOffline(data.isOffline);
          console.log('Offline mode:', data.isOffline);
          break;

        case 'offlineRegionLoaded':
          console.log('Offline region loaded in map:', data.regionId, 'Mode:', data.mode);
          break;

        default:
          console.log('Unknown message type:', data.type);
      }
    } catch (error) {
      console.log('WebView message error:', error);
    }
  };

  const handleCheckOfflineRegions = (bounds: any, zoom: number) => {
    if (downloadedRegions.length === 0 || !regions) return;

    console.log('Checking offline regions for current viewport...');

    const availableRegions = regions.filter(region => 
      downloadedRegions.includes(region.id) &&
      checkRegionIntersection(region.bounds, bounds) &&
      zoom >= region.minZoom && 
      zoom <= region.maxZoom
    );

    if (availableRegions.length > 0) {
      console.log('Available offline regions for current view:', availableRegions.map(r => r.name));
      
      availableRegions.forEach(region => {
        loadRegionToMap(region.id);
      });
    } else {
      console.log('No offline regions available for current view - using online only');
    }
  };

  const loadRegionToMap = (regionId: string) => {
    if (!webViewRef.current || !webViewReady) return;

    console.log('Loading region to map:', regionId);

    webViewRef.current.injectJavaScript(`
      if (typeof loadOfflineRegion === 'function') {
        loadOfflineRegion('${regionId}');
        true;
      } else {
        console.error('loadOfflineRegion function not available');
        false;
      }
    `);
  };

  const handleShouldStartLoadWithRequest = (event: any) => {
    const { url } = event;

    if (url.startsWith('react-native://tile/')) {
      console.log('Tile request intercepted (not implemented yet)');
      return false;
    }

    return true;
  };

  useEffect(() => {
    if (webViewRef.current && webViewReady && drawingState.currentPoints) {
      const pointsData = JSON.stringify(drawingState.currentPoints);
      const shapesData = JSON.stringify(shapes);

      webViewRef.current.injectJavaScript(`
        if (typeof updatePoints === 'function') {
          updatePoints(${pointsData});
        }
        if (typeof updateShapes === 'function') {
          updateShapes(${shapesData});
        }
        true;
      `);
    }
  }, [drawingState.currentPoints, shapes, webViewReady]);

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.warn('WebView error: ', nativeEvent);
  };

  const handleLoadEnd = () => {
    console.log('WebView loaded successfully');
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: mapHtml }}
        style={styles.webview}
        onMessage={handleMessage}
        onError={handleError}
        onLoadEnd={handleLoadEnd}
        onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        mixedContentMode="compatibility"
        overScrollMode="never"
        setBuiltInZoomControls={false}
        setDisplayZoomControls={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1625',
  },
  webview: {
    flex: 1,
  },
});

export default MapContainer;