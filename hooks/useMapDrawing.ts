// hooks/useMapDrawing.ts
import { useState, useRef, useCallback } from 'react';
import { useOfflineMaps } from './useOfflineMaps';

export const useMapDrawing = () => {
  const [drawingState, setDrawingState] = useState({
    drawingMode: false,
    currentPoints: [],
    isComplete: false
  });
  
  const [shapes, setShapes] = useState([]);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [completedShape, setCompletedShape] = useState(null);
  const [detectedRegion, setDetectedRegion] = useState('');
  
  // Интеграция с оффлайн картами
  const {
    suggestRegionDownload,
    showDownloadModal,
    setShowDownloadModal
  } = useOfflineMaps();

  const startDrawing = useCallback(() => {
    setDrawingState({
      drawingMode: true,
      currentPoints: [],
      isComplete: false
    });
  }, []);

  const stopDrawing = useCallback(() => {
    if (drawingState.currentPoints.length >= 3) {
      setCompletedShape([...drawingState.currentPoints]);
      setShowFieldModal(true);
      
      // Определяем регион по координатам поля
      const centerPoint = calculateCenter(drawingState.currentPoints);
      detectRegion(centerPoint);
    }
    
    setDrawingState(prev => ({
      ...prev,
      drawingMode: false
    }));
  }, [drawingState.currentPoints]);

  const addPoint = useCallback((coordinate) => {
    if (!drawingState.drawingMode) return;
    
    const newPoint = {
      ...coordinate,
      name: `Т${drawingState.currentPoints.length + 1}`
    };
    
    setDrawingState(prev => ({
      ...prev,
      currentPoints: [...prev.currentPoints, newPoint]
    }));
  }, [drawingState.drawingMode]);

  const calculateCenter = (points) => {
    if (points.length === 0) return null;
    
    const sum = points.reduce((acc, point) => ({
      lat: acc.lat + point.latitude,
      lng: acc.lng + point.longitude
    }), { lat: 0, lng: 0 });
    
    return {
      lat: sum.lat / points.length,
      lng: sum.lng / points.length
    };
  };

  const detectRegion = (centerPoint) => {
    if (!centerPoint) return;
    
    // Простое определение региона по координатам
    let regionName = '';
    
    // Московская область
    if (centerPoint.lat > 54.5 && centerPoint.lat < 56.5 && 
        centerPoint.lng > 35.5 && centerPoint.lng < 39.0) {
      regionName = 'Московская область';
    }
    // Ленинградская область
    else if (centerPoint.lat > 58.5 && centerPoint.lat < 61.5 && 
             centerPoint.lng > 28.0 && centerPoint.lng < 35.0) {
      regionName = 'Ленинградская область';
    }
    // Краснодарский край
    else if (centerPoint.lat > 44.0 && centerPoint.lat < 46.5 && 
             centerPoint.lng > 37.0 && centerPoint.lng < 41.0) {
      regionName = 'Краснодарский край';
    }
    // Ростовская область
    else if (centerPoint.lat > 46.0 && centerPoint.lat < 49.0 && 
             centerPoint.lng > 38.0 && centerPoint.lng < 43.0) {
      regionName = 'Ростовская область';
    }
    
    setDetectedRegion(regionName);
    
    // Предлагаем скачать карту региона
    if (regionName) {
      setTimeout(() => {
        suggestRegionDownload(regionName, centerPoint);
      }, 1000); // Задержка чтобы показать после сохранения поля
    }
  };

  const saveField = useCallback((fieldData) => {
    const newShape = {
      id: `shape-${Date.now()}`,
      points: completedShape,
      fieldData: fieldData
    };
    
    setShapes(prev => [...prev, newShape]);
    setShowFieldModal(false);
    setCompletedShape(null);
    setDrawingState({
      drawingMode: false,
      currentPoints: [],
      isComplete: false
    });
  }, [completedShape]);

  const closeFieldModal = useCallback(() => {
    setShowFieldModal(false);
    setCompletedShape(null);
    setDrawingState(prev => ({
      ...prev,
      drawingMode: false,
      currentPoints: []
    }));
  }, []);

  const clearAllShapes = useCallback(() => {
    setShapes([]);
  }, []);

  const resetCurrentShape = useCallback(() => {
    setDrawingState({
      drawingMode: false,
      currentPoints: [],
      isComplete: false
    });
  }, []);

  return {
    drawingState,
    shapes,
    showFieldModal,
    completedShape,
    detectedRegion,
    startDrawing,
    stopDrawing,
    addPoint,
    clearAllShapes,
    resetCurrentShape,
    saveField,
    closeFieldModal
  };
};