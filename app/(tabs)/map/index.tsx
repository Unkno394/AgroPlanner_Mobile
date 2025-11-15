
import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  StatusBar, 
  TextInput, 
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useMapDrawing } from '../../../hooks/useMapDrawing';
import MapContainer from '../../../components/map/MapContainer';
import { FieldModal } from '../../../components/FieldModal';
import { BottomSheet } from '../../../components/BottomSheet';
import { OfflineMapModal } from '../../../components/OfflineMapModal';
import { useOfflineMaps } from '../../../hooks/useOfflineMaps';
import { useRouter } from 'expo-router';

const COLORS = {
  dark: {
    primary: '#172B3E',
    secondary: '#0F1F2E',
    background: '#0A1625',
    card: 'rgba(23, 43, 62, 0.95)',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    border: '#1E3A5C',
    inputBackground: 'rgba(26, 45, 66, 0.8)',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    searchBackground: 'rgba(26, 45, 66, 0.8)',
    profileBackground: 'rgba(26, 45, 66, 0.8)',
    statusBackground: 'rgba(23, 43, 62, 0.95)'
  }
};

const theme = COLORS.dark;

const MOCK_FIELDS = [
  {
    id: '1',
    name: 'Поле Северное',
    area: 45.2,
    crop: 'Пшеница',
    isActive: true,
    soilType: 'Чернозем',
    region: 'Московская область',
    coordinates: { lat: 55.7558, lng: 37.6173 }
  },
  {
    id: '2', 
    name: 'Южный участок',
    area: 32.8,
    crop: 'Кукуруза',
    isActive: false,
    soilType: 'Суглинок',
    region: 'Краснодарский край',
    coordinates: { lat: 45.0355, lng: 38.9753 }
  }
];

const SimpleInfoTab = ({ fieldData, onDownloadMap, onEditField }: { 
  fieldData: any, 
  onDownloadMap: () => void,
  onEditField: () => void 
}) => {
  if (!fieldData) {
    return (
      <View style={simpleStyles.container}>
        <Text style={simpleStyles.title}>Информация о поле</Text>
        <View style={simpleStyles.emptyState}>
          <Icon name="map-marker" size={48} color={theme.textSecondary} />
          <Text style={simpleStyles.emptyText}>
            Создайте поле на карте для просмотра информации
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={simpleStyles.container} showsVerticalScrollIndicator={false}>
      <Text style={simpleStyles.title}>{fieldData.name}</Text>
      <View style={simpleStyles.grid}>
        <View style={simpleStyles.card}>
          <Icon name="ruler" size={24} color="#F59E0B" />
          <Text style={simpleStyles.cardValue}>{fieldData.area} га</Text>
          <Text style={simpleStyles.cardLabel}>Площадь</Text>
        </View>
        <View style={simpleStyles.card}>
          <Icon name="sprout" size={24} color="#10B981" />
          <Text style={simpleStyles.cardValue}>{fieldData.crop || "Не указана"}</Text>
          <Text style={simpleStyles.cardLabel}>Культура</Text>
        </View>
        <View style={simpleStyles.card}>
          <Icon name="terrain" size={24} color="#3B82F6" />
          <Text style={simpleStyles.cardValue}>{fieldData.soilType || "Не указан"}</Text>
          <Text style={simpleStyles.cardLabel}>Тип почвы</Text>
        </View>
        <View style={simpleStyles.card}>
          <Icon name="map-marker" size={24} color="#EF4444" />
          <Text style={simpleStyles.cardValue}>{fieldData.region || "Не указан"}</Text>
          <Text style={simpleStyles.cardLabel}>Регион</Text>
        </View>
      </View>
      
      {fieldData.isActive && (
        <View style={simpleStyles.statusBadge}>
          <Icon name="check-circle" size={16} color="#10B981" />
          <Text style={simpleStyles.statusText}>Активное поле</Text>
        </View>
      )}

      <View style={simpleStyles.actionsContainer}>
        <TouchableOpacity 
          style={[simpleStyles.editButton, { backgroundColor: theme.warning }]}
          onPress={onEditField}
        >
          <Icon name="pencil" size={20} color={theme.text} />
          <Text style={simpleStyles.editButtonText}>Редактировать</Text>
        </TouchableOpacity>

        {fieldData.region && (
          <TouchableOpacity 
            style={[simpleStyles.downloadMapButton, { backgroundColor: theme.info }]}
            onPress={onDownloadMap}
          >
            <Icon name="download" size={20} color={theme.text} />
            <Text style={simpleStyles.downloadMapText}>Скачать карту региона</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const SimpleFieldsTab = ({ fields, onFieldSelect, onNewField, onOpenOfflineMaps }: { 
  fields: any[], 
  onFieldSelect: (field: any) => void, 
  onNewField: () => void,
  onOpenOfflineMaps: () => void 
}) => {
  return (
    <View style={simpleStyles.container}>
      <Text style={simpleStyles.title}>Мои поля ({fields.length})</Text>
      
      <ScrollView style={simpleStyles.fieldsList} showsVerticalScrollIndicator={false}>
        {fields.map((field) => (
          <TouchableOpacity
            key={field.id}
            style={simpleStyles.fieldItem}
            onPress={() => onFieldSelect(field)}
          >
            <View style={simpleStyles.fieldInfo}>
              <Text style={simpleStyles.fieldName}>{field.name}</Text>
              <Text style={simpleStyles.fieldDetails}>
                {field.area} га • {field.crop || 'Культура не указана'} • {field.region}
              </Text>
            </View>
            <View style={[
              simpleStyles.fieldStatus,
              { backgroundColor: field.isActive ? '#10B98120' : '#F59E0B20' }
            ]}>
              <Text style={[
                simpleStyles.fieldStatusText,
                { color: field.isActive ? '#10B981' : '#F59E0B' }
              ]}>
                {field.isActive ? 'Активно' : 'Не активно'}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={simpleStyles.actionsContainer}>
        <TouchableOpacity 
          style={[simpleStyles.newFieldButton, { backgroundColor: theme.success }]}
          onPress={onNewField}
        >
          <Icon name="plus" size={20} color={theme.text} />
          <Text style={simpleStyles.newFieldText}>Новое поле</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[simpleStyles.offlineMapsButton, { backgroundColor: theme.info }]}
          onPress={onOpenOfflineMaps}
        >
          <Icon name="map" size={20} color={theme.text} />
          <Text style={simpleStyles.offlineMapsText}>Оффлайн карты</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function MapScreen() {
  const router = useRouter();
  const [selectedField, setSelectedField] = useState<any>(null);
  const [showBottomSheet, setShowBottomSheet] = useState(true);
  const [bottomSheetTab, setBottomSheetTab] = useState('info');
  const [bottomSheetExpanded, setBottomSheetExpanded] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false); 
  const {
    drawingState,
    shapes,
    mapRef,
    showFieldModal,
    completedShape,
    detectedRegion,
    startDrawing,
    stopDrawing,
    addPoint,
    clearAllShapes,
    resetCurrentShape,
    saveField,
    closeFieldModal,
    updateField
  } = useMapDrawing();

  const {
    regions,
    downloadingRegion,
    downloadMap,
    deleteMap,
    isDownloaded,
    getDownloadedRegions
  } = useOfflineMaps();

  useEffect(() => {
    console.log("🗺️ MapScreen mounted - ready for field drawing");
  }, []);

  const handleMapPress = (coordinate: { latitude: number; longitude: number }) => {
    if (drawingState.drawingMode) {
      addPoint(coordinate);
    }
  };

  const handleToggleDrawing = () => {
    if (drawingState.drawingMode) {
      stopDrawing();
    } else {
      startDrawing();
    }
  };

  const handleSaveField = (fieldData: any) => {
    console.log('💾 Saving field:', fieldData.name);

    saveField(fieldData);
    setSelectedField(fieldData);
    setShowBottomSheet(true);
    setBottomSheetTab('info');
    
    if (fieldData.coordinates) {
      console.log('📍 Field coordinates:', fieldData.coordinates);
      setShowDownloadModal(true);
    }
  };

  const handleUpdateField = (updatedFieldData: any) => {
    console.log('✏️ Updating field:', updatedFieldData.name);

    if (updateField) {
      updateField(selectedField.id, updatedFieldData);
    } else {

      saveField(updatedFieldData);
    }
    
    setSelectedField(updatedFieldData);
    setShowEditModal(false);
  };

  const handleProfilePress = () => {
    router.push('/(tabs)/profile');
  };

  const handleFieldSelect = (field: any) => {
    setSelectedField(field);
    setBottomSheetTab('info');
  };

  const handleEditField = () => {
    if (selectedField) {
      setShowEditModal(true);
    }
  };

  const handleDownloadMap = (regionId: string) => {
    console.log(' Downloading map for region:', regionId);
    downloadMap(regionId);
  };

  const handleDownloadMapForCurrentField = () => {
    if (selectedField?.region) {
      const region = regions.find(r => 
        selectedField.region.toLowerCase().includes(r.name.toLowerCase())
      );
      if (region) {
        handleDownloadMap(region.id);
      } else {
        setShowDownloadModal(true);
      }
    }
  };

  const handleCloseOfflineModal = () => {
    setShowDownloadModal(false);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
  };

  const handleOpenOfflineMaps = () => {
    setShowDownloadModal(true);
  };

  const renderBottomSheetContent = () => {
    switch (bottomSheetTab) {
      case 'info':
        return (
          <SimpleInfoTab 
            fieldData={selectedField} 
            onDownloadMap={handleDownloadMapForCurrentField}
            onEditField={handleEditField}
          />
        );
      case 'fields':
        return (
          <SimpleFieldsTab 
            fields={MOCK_FIELDS}
            onFieldSelect={handleFieldSelect}
            onNewField={startDrawing}
            onOpenOfflineMaps={handleOpenOfflineMaps}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <View style={styles.mapContainer}>
        <MapContainer
          drawingState={drawingState}
          shapes={shapes}
          onMapPress={handleMapPress}
          mapRef={mapRef}
        />

        {/* Плавающий хедер */}
        <View style={[styles.floatingHeader, { 
          backgroundColor: theme.card,
          borderColor: theme.border
        }]}>
          <TouchableOpacity 
            style={[styles.profileButton, { 
              backgroundColor: theme.profileBackground 
            }]} 
            onPress={handleProfilePress}
          >
            <Icon name="account" size={24} color={theme.text} />
          </TouchableOpacity>

          <View style={[styles.searchContainer, { 
            backgroundColor: theme.searchBackground 
          }]}>
            <Icon name="magnify" size={20} color={theme.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Поиск на карте..."
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <TouchableOpacity 
            style={[
              styles.actionButton,
              { backgroundColor: theme.profileBackground },
              drawingState.drawingMode && [styles.drawingModeActive, { backgroundColor: theme.success }]
            ]}
            onPress={handleToggleDrawing}
          >
            {drawingState.drawingMode ? (
              <Icon name="check" size={24} color={theme.text} />
            ) : (
              <Icon name="pencil" size={24} color={theme.text} />
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.offlineButton, { backgroundColor: theme.profileBackground }]}
            onPress={handleOpenOfflineMaps}
          >
            <Icon name="map" size={20} color={theme.text} />
          </TouchableOpacity>
        </View>

        {drawingState.drawingMode && (
          <View style={[styles.statusBar, { 
            backgroundColor: theme.statusBackground,
            borderColor: theme.border
          }]}>
            <View style={[styles.statusItem, styles.drawingModeText]}>
              <Icon name="draw" size={16} color={theme.text} />
              <Text style={[styles.statusText, { color: theme.text }]}>
                Режим рисования поля
              </Text>
            </View>
           
            {drawingState.currentPoints.length >= 3 && (
              <View style={styles.statusItem}>
                <Icon name="check-circle" size={16} color={theme.success} />
                <Text style={[styles.statusText, styles.completeText, { color: theme.success }]}>
                  Можно сохранить!
                </Text>
              </View>
            )}
            {drawingState.currentPoints.length < 3 && (
              <View style={styles.statusItem}>
                <Icon name="alert-circle" size={16} color={theme.warning} />
                <Text style={[styles.statusText, styles.warningText, { color: theme.warning }]}>
                  Нужно {3 - drawingState.currentPoints.length} точки
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      <BottomSheet
        isVisible={showBottomSheet}
        expanded={bottomSheetExpanded}
        onExpandToggle={() => setBottomSheetExpanded(!bottomSheetExpanded)}
        onExpand={() => console.log('Expanded')}
        onCollapse={() => console.log('Collapsed')}
      >
        <View style={sheetStyles.tabContainer}>
          <TouchableOpacity
            style={[
              sheetStyles.tab,
              bottomSheetTab === 'info' && sheetStyles.activeTab
            ]}
            onPress={() => setBottomSheetTab('info')}
          >
            <Icon 
              name="information" 
              size={20} 
              color={bottomSheetTab === 'info' ? theme.info : theme.textSecondary} 
            />
            <Text style={[
              sheetStyles.tabText,
              { color: bottomSheetTab === 'info' ? theme.info : theme.textSecondary }
            ]}>
              Информация
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              sheetStyles.tab,
              bottomSheetTab === 'fields' && sheetStyles.activeTab
            ]}
            onPress={() => setBottomSheetTab('fields')}
          >
            <Icon 
              name="map-marker" 
              size={20} 
              color={bottomSheetTab === 'fields' ? theme.info : theme.textSecondary} 
            />
            <Text style={[
              sheetStyles.tabText,
              { color: bottomSheetTab === 'fields' ? theme.info : theme.textSecondary }
            ]}>
              Все поля
            </Text>
          </TouchableOpacity>
        </View>

        <View style={sheetStyles.content}>
          {renderBottomSheetContent()}
        </View>
      </BottomSheet>

      <FieldModal
        visible={showFieldModal}
        onClose={closeFieldModal}
        onSave={handleSaveField}
        points={completedShape}
        polygon={completedShape}
        region={detectedRegion}
      />

      <FieldModal
        visible={showEditModal}
        onClose={handleCloseEditModal}
        onSave={handleUpdateField}
        points={selectedField?.coordinates ? [selectedField.coordinates] : []}
        polygon={selectedField?.coordinates ? [selectedField.coordinates] : []}
        region={selectedField?.region}
        fieldData={selectedField}
        isEdit={true} 
      />
      <OfflineMapModal
        visible={showDownloadModal}
        onClose={handleCloseOfflineModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
  },
  floatingHeader: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  drawingModeActive: {
    transform: [{ scale: 1.1 }],
  },
  offlineButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  drawingModeText: {
    flex: 1,
  },
  completeText: {
    fontWeight: '600',
  },
  warningText: {
    fontWeight: '500',
  },
});

const sheetStyles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.info,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
});

const simpleStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: theme.textSecondary,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  card: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.card,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.text,
    marginVertical: 8,
  },
  cardLabel: {
    fontSize: 12,
    color: theme.textSecondary,
    textAlign: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#10B98120',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 6,
  },
  actionsContainer: {
    gap: 12,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
  downloadMapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  downloadMapText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
  fieldsList: {
    flex: 1,
    marginBottom: 20,
  },
  fieldItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 12,
  },
  fieldInfo: {
    flex: 1,
  },
  fieldName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  fieldDetails: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  fieldStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  fieldStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  newFieldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  newFieldText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
  offlineMapsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  offlineMapsText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
  },
});