import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { X, Save, MapPin, Ruler, Leaf, Calendar, Plus, Trash2, Search } from 'lucide-react-native';
import { LLPoint, FieldData } from '../types/map';

interface FieldModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (fieldData: FieldData) => void;
  points: LLPoint[];
  polygon: LLPoint[];
  region?: string;
}

// Упрощенные списки для выбора
const SOIL_TYPES = [
  'Чернозем', 'Суглинок', 'Супесь', 'Песчаная', 'Глинистая',
  'Торфяная', 'Дерново-подзолистая', 'Серая лесная', 'Каштановая'
];

const OPERATION_TYPES = [
  'Вспашка', 'Культивация', 'Боронование', 'Посев', 'Внесение удобрений',
  'Обработка СЗР', 'Полив', 'Уборка урожая'
];

const FERTILIZER_TYPES = [
  'Азотные', 'Фосфорные', 'Калийные', 'Органические', 'Комплексные'
];

// Список регионов
const REGIONS = [
  "Алтайский край",
  "Амурская обл.",
  "Архангельская обл.",
  "Астраханская обл.",
  "Белгородская обл.",
  "Брянская обл.",
  "Владимирская обл.",
  "Волгоградская обл.",
  "Вологодская обл.",
  "Воронежская обл.",
  "Еврейская АО",
  "Забайкальский край",
  "Ивановская обл.",
  "Иркутская обл.",
  "Кабардино-Балкарская Республика",
  "Калининградская обл.",
  "Калужская обл.",
  "Камчатский край",
  "Карачаево-Черкесская Республика",
  "Кемеровская обл. - Кузбасс",
  "Кировская обл.",
  "Костромская обл.",
  "Краснодарский край",
  "Красноярский край",
  "Курганская обл.",
  "Курская обл.",
  "Ленинградская обл.",
  "Липецкая обл.",
  "Магаданская обл.",
  "Московская обл.",
  "Мурманская обл.",
  "Ненецкий АО",
  "Нижегородская обл.",
  "Новгородская обл.",
  "Новосибирская обл.",
  "Омская обл.",
  "Оренбургская обл.",
  "Орловская обл.",
  "Пензенская обл.",
  "Пермский край",
  "Приморский край",
  "Псковская обл.",
  "Республика Адыгея (Адыгея)",
  "Республика Алтай",
  "Республика Башкортостан",
  "Республика Бурятия",
  "Республика Дагестан",
  "Республика Ингушетия",
  "Республика Калмыкия",
  "Республика Карелия",
  "Республика Коми",
  "Республика Крым",
  "Республика Марий Эл",
  "Республика Мордовия",
  "Республика Саха (Якутия)",
  "Республика Северная Осетия - Алания",
  "Республика Татарстан (Татарстан)",
  "Республика Тыва",
  "Республика Хакасия",
  "Ростовская обл.",
  "Рязанская обл.",
  "Самарская обл.",
  "Саратовская обл.",
  "Сахалинская обл.",
  "Свердловская обл.",
  "Смоленская обл.",
  "Ставропольский край",
  "Тамбовская обл.",
  "Тверская обл.",
  "Томская обл.",
  "Тульская обл.",
  "Тюменская обл.",
  "Удмуртская Республика",
  "Ульяновская обл.",
  "Хабаровский край",
  "Ханты-Мансийский АО - Югра",
  "Челябинская обл.",
  "Чеченская Республика",
  "Чувашская Республика - Чувашия",
  "Чукотский АО",
  "Ямало-Ненецкий АО",
  "Ярославская обл.",
  "г. Москва",
  "г. Санкт-Петербург",
  "город федерального значения Севастополь"
];

// Цвета темы
const COLORS = {
  // Темная тема (по умолчанию)
  dark: {
    primary: '#172B3E',
    secondary: '#0F1F2E',
    background: '#0A1625',
    card: '#172B3E',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    border: '#1E3A5C',
    inputBackground: '#1A2D42',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6'
  },
  // Светлая тема (для будущего использования)
  light: {
    primary: '#3B82F6',
    secondary: '#F8FAFC',
    background: '#FFFFFF',
    card: '#F1F5F9',
    text: '#1E293B',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    inputBackground: '#F8FAFC',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6'
  }
};

// Используем темную тему по умолчанию
const theme = COLORS.dark;

export const FieldModal: React.FC<FieldModalProps> = ({
  visible,
  onClose,
  onSave,
  points,
  polygon,
  region = 'Не выбран'
}) => {
  const [formData, setFormData] = useState<FieldData>({
    name: '',
    area: 0,
    crop: '',
    isActive: false,
    soilType: '',
    segmentLengths: [],
    notes: '',
    cropRotationHistory: '',
    plannedOperations: [],
    fertilizers: [],
    irrigationSystem: {
      hasSystem: false,
      type: '',
      description: ''
    }
  });

  const [manualSegmentLengths, setManualSegmentLengths] = useState<{ segment: string; length: string }[]>([]);
  const [newOperation, setNewOperation] = useState({ type: '', date: '' });
  const [newFertilizer, setNewFertilizer] = useState({ 
    type: '', 
    name: '', 
    applicationDate: '', 
    amount: '', 
    unit: 'кг/га' 
  });
  const [showOperationForm, setShowOperationForm] = useState(false);
  const [showFertilizerForm, setShowFertilizerForm] = useState(false);
  const [showRegionSelector, setShowRegionSelector] = useState(false);
  const [regionSearch, setRegionSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState(region);

  useEffect(() => {
    if (visible && points.length >= 3) {
      // Инициализируем длины сегментов
      const initialSegments = points.map((point, index) => {
        const nextIndex = (index + 1) % points.length;
        const segmentName = `${point.name || `Т${index + 1}`}-${points[nextIndex].name || `Т${nextIndex + 1}`}`;
        return {
          segment: segmentName,
          length: '100'
        };
      });
      
      setManualSegmentLengths(initialSegments);
      
      // Рассчитываем приблизительную площадь
      const area = calculateApproximateArea(points);
      
      setFormData(prev => ({
        ...prev,
        name: `Поле ${new Date().toLocaleDateString('ru-RU')}`,
        segmentLengths: initialSegments.map(s => ({ ...s, length: parseInt(s.length) || 100 })),
        area
      }));
    }
  }, [visible, points]);

  const calculateApproximateArea = (points: LLPoint[]): number => {
    if (points.length < 3) return 0;
    
    let area = 0;
    const n = points.length;
    
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += points[i].longitude * points[j].latitude;
      area -= points[j].longitude * points[i].latitude;
    }
    
    area = Math.abs(area) / 2;
    return Math.max(area * 10000, 0.01);
  };

  const handleSegmentLengthChange = (index: number, value: string) => {
    const numericValue = value.replace(/[^0-9]/g, '');
    const updatedSegments = [...manualSegmentLengths];
    updatedSegments[index] = {
      ...updatedSegments[index],
      length: numericValue
    };
    
    setManualSegmentLengths(updatedSegments);
    
    // Пересчитываем площадь при изменении длин сторон
    const newArea = calculateAreaWithSides(points, updatedSegments.map(s => parseInt(s.length) || 100));
    
    setFormData(prev => ({
      ...prev,
      segmentLengths: updatedSegments.map(s => ({ ...s, length: parseInt(s.length) || 100 })),
      area: newArea
    }));
  };

  const calculateAreaWithSides = (points: LLPoint[], sides: number[]): number => {
    if (points.length < 3) return 0;
    
    let area = 0;
    const n = points.length;
    
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += points[i].longitude * points[j].latitude;
      area -= points[j].longitude * points[i].latitude;
    }
    
    area = Math.abs(area) / 2;
    return Math.max(area * 10000, 0.01);
  };

  const addOperation = () => {
    if (!newOperation.type || !newOperation.date) {
      Alert.alert('Ошибка', 'Заполните тип работы и дату');
      return;
    }

    const operation = {
      ...newOperation,
      status: 'planned' as const
    };

    setFormData(prev => ({
      ...prev,
      plannedOperations: [...prev.plannedOperations, operation]
    }));

    setNewOperation({ type: '', date: '' });
    setShowOperationForm(false);
  };

  const removeOperation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      plannedOperations: prev.plannedOperations.filter((_, i) => i !== index)
    }));
  };

  const addFertilizer = () => {
    if (!newFertilizer.type || !newFertilizer.name || !newFertilizer.applicationDate) {
      Alert.alert('Ошибка', 'Заполните тип, название и дату внесения удобрения');
      return;
    }

    const fertilizer = {
      ...newFertilizer,
      amount: parseFloat(newFertilizer.amount) || 0
    };

    setFormData(prev => ({
      ...prev,
      fertilizers: [...prev.fertilizers, fertilizer]
    }));

    setNewFertilizer({ type: '', name: '', applicationDate: '', amount: '', unit: 'кг/га' });
    setShowFertilizerForm(false);
  };

  const removeFertilizer = (index: number) => {
    setFormData(prev => ({
      ...prev,
      fertilizers: prev.fertilizers.filter((_, i) => i !== index)
    }));
  };

  const handleRegionSelect = (region: string) => {
    setSelectedRegion(region);
    setShowRegionSelector(false);
    setRegionSearch('');
  };

  const filteredRegions = REGIONS.filter(region => 
    region.toLowerCase().includes(regionSearch.toLowerCase())
  );

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, введите название поля');
      return;
    }
    
    if (formData.area <= 0) {
      Alert.alert('Ошибка', 'Площадь поля должна быть больше нуля');
      return;
    }

    if (formData.isActive && !formData.crop.trim()) {
      Alert.alert('Ошибка', 'Для активного поля необходимо указать культуру');
      return;
    }

    const firstPoint = points[0];

    const fieldDataWithCoords: FieldData = {
      ...formData,
      id: `field-${Date.now()}`,
      coordinates: { lat: firstPoint.latitude, lng: firstPoint.longitude },
      polygon: polygon,
      region: selectedRegion,
      createdAt: new Date().toISOString()
    };
    
    onSave(fieldDataWithCoords);
  };

  const getTotalPerimeter = () => {
    return manualSegmentLengths.reduce((total, segment) => {
      return total + (parseInt(segment.length) || 0);
    }, 0);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        style={[styles.container, { backgroundColor: theme.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.primary, borderBottomColor: theme.border }]}>
          <View style={styles.headerContent}>
            <Text style={[styles.title, { color: theme.text }]}>Создание нового поля</Text>
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Основная информация */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Основная информация</Text>
            
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Название поля *</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border,
                  color: theme.text 
                }]}
                value={formData.name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                placeholder="Введите название поля"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Регион</Text>
              <TouchableOpacity 
                style={[styles.regionContainer, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border 
                }]}
                onPress={() => setShowRegionSelector(true)}
              >
                <MapPin size={16} color={theme.textSecondary} />
                <Text style={[styles.regionText, { color: theme.text }]}>{selectedRegion}</Text>
              </TouchableOpacity>

              {showRegionSelector && (
                <View style={[styles.regionSelector, { 
                  backgroundColor: theme.card, 
                  borderColor: theme.border 
                }]}>
                  <View style={[styles.searchContainer, { borderBottomColor: theme.border }]}>
                    <Search size={16} color={theme.textSecondary} />
                    <TextInput
                      style={[styles.searchInput, { color: theme.text }]}
                      value={regionSearch}
                      onChangeText={setRegionSearch}
                      placeholder="Поиск региона..."
                      placeholderTextColor={theme.textSecondary}
                    />
                  </View>
                  <ScrollView 
                    style={styles.regionList} 
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}
                  >
                    {filteredRegions.map((region, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[styles.regionItem, { borderBottomColor: theme.border }]}
                        onPress={() => handleRegionSelect(region)}
                      >
                        <Text style={[styles.regionItemText, { color: theme.text }]}>{region}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Площадь поля (га) *</Text>
              <View style={styles.areaInputContainer}>
                <TextInput
                  style={[styles.areaInput, { 
                    backgroundColor: theme.inputBackground, 
                    borderColor: theme.border,
                    color: theme.text 
                  }]}
                  value={formData.area.toString()}
                  onChangeText={(text) => {
                    const numericValue = text.replace(/[^0-9.]/g, '');
                    setFormData(prev => ({ 
                      ...prev, 
                      area: parseFloat(numericValue) || 0 
                    }));
                  }}
                  keyboardType="numeric"
                  placeholder="0.00"
                  placeholderTextColor={theme.textSecondary}
                />
                <Text style={[styles.areaUnit, { color: theme.textSecondary }]}>га</Text>
              </View>
              <Text style={[styles.areaConversion, { color: theme.textSecondary }]}>
                ≈ {(formData.area * 10000).toLocaleString('ru-RU')} м²
              </Text>
            </View>
          </View>

          {/* Статус поля и культура */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Статус поля</Text>
            <View style={[styles.switchContainer, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
              <View style={styles.switchLabel}>
                <Leaf size={20} color={formData.isActive ? theme.success : theme.textSecondary} />
                <Text style={[styles.switchText, { color: theme.text }]}>Поле активно (посажена культура)</Text>
              </View>
              <Switch
                value={formData.isActive}
                onValueChange={(value) => setFormData(prev => ({ ...prev, isActive: value }))}
                trackColor={{ false: theme.inputBackground, true: theme.success + '40' }}
                thumbColor={formData.isActive ? theme.success : theme.textSecondary}
                ios_backgroundColor={theme.inputBackground}
              />
            </View>

            {formData.isActive && (
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Культура: </Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: theme.inputBackground, 
                    borderColor: theme.border,
                    color: theme.text 
                  }]}
                  value={formData.crop}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, crop: text }))}
                  placeholder="Введите название культуры"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            )}
          </View>

          {/* Тип почвы */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Тип почвы</Text>
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Выберите тип почвы</Text>
              <View style={styles.pickerContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.soilTypesContainer}>
                    {SOIL_TYPES.map((soilType) => (
                      <TouchableOpacity
                        key={soilType}
                        style={[
                          styles.soilTypeButton,
                          { 
                            backgroundColor: theme.inputBackground, 
                            borderColor: theme.border 
                          },
                          formData.soilType === soilType && [
                            styles.soilTypeButtonSelected,
                            { backgroundColor: theme.info, borderColor: theme.info }
                          ]
                        ]}
                        onPress={() => setFormData(prev => ({ ...prev, soilType }))}
                      >
                        <Text style={[
                          styles.soilTypeText,
                          { color: theme.textSecondary },
                          formData.soilType === soilType && [
                            styles.soilTypeTextSelected,
                            { color: theme.text }
                          ]
                        ]}>
                          {soilType}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </View>
          </View>

          {/* Длины сторон */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Геометрия поля</Text>
              <View style={[styles.perimeterBadge, { backgroundColor: theme.inputBackground }]}>
                <Ruler size={14} color={theme.textSecondary} />
                <Text style={[styles.perimeterText, { color: theme.textSecondary }]}>
                  Периметр: {getTotalPerimeter()} м
                </Text>
              </View>
            </View>

            <View style={[styles.segmentsContainer, { 
              backgroundColor: theme.inputBackground, 
              borderColor: theme.border 
            }]}>
              {manualSegmentLengths.map((segment, index) => (
                <View key={index} style={styles.segmentRow}>
                  <Text style={[styles.segmentLabel, { color: theme.text }]}>{segment.segment}</Text>
                  <View style={styles.segmentInputContainer}>
                    <TextInput
                      style={[styles.segmentInput, { 
                        backgroundColor: theme.background, 
                        borderColor: theme.border,
                        color: theme.text 
                      }]}
                      value={segment.length}
                      onChangeText={(value) => handleSegmentLengthChange(index, value)}
                      keyboardType="numeric"
                      maxLength={6}
                    />
                    <Text style={[styles.segmentUnit, { color: theme.textSecondary }]}>м</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Планируемые работы */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Планируемые работы</Text>
              <TouchableOpacity 
                style={[styles.addButton, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border 
                }]}
                onPress={() => setShowOperationForm(true)}
              >
                <Plus size={16} color={theme.info} />
                <Text style={[styles.addButtonText, { color: theme.info }]}>Добавить</Text>
              </TouchableOpacity>
            </View>

            {showOperationForm && (
              <View style={[styles.operationForm, { 
                backgroundColor: theme.inputBackground, 
                borderColor: theme.border 
              }]}>
                <Text style={[styles.formSubtitle, { color: theme.text }]}>Новая работа</Text>
                
                <View style={styles.pickerContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.operationTypesContainer}>
                      {OPERATION_TYPES.map((opType) => (
                        <TouchableOpacity
                          key={opType}
                          style={[
                            styles.operationTypeButton,
                            { 
                              backgroundColor: theme.inputBackground, 
                              borderColor: theme.border 
                            },
                            newOperation.type === opType && [
                              styles.operationTypeButtonSelected,
                              { backgroundColor: theme.info, borderColor: theme.info }
                            ]
                          ]}
                          onPress={() => setNewOperation(prev => ({ ...prev, type: opType }))}
                        >
                          <Text style={[
                            styles.operationTypeText,
                            { color: theme.textSecondary },
                            newOperation.type === opType && [
                              styles.operationTypeTextSelected,
                              { color: theme.text }
                            ]
                          ]}>
                            {opType}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>

                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Дата</Text>
                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: theme.inputBackground, 
                      borderColor: theme.border,
                      color: theme.text 
                    }]}
                    value={newOperation.date}
                    onChangeText={(text) => setNewOperation(prev => ({ ...prev, date: text }))}
                    placeholder="ГГГГ-ММ-ДД"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>

                <View style={styles.formActions}>
                  <TouchableOpacity 
                    style={[styles.cancelSmallButton, { 
                      backgroundColor: theme.inputBackground, 
                      borderColor: theme.border 
                    }]}
                    onPress={() => setShowOperationForm(false)}
                  >
                    <Text style={[styles.cancelSmallButtonText, { color: theme.text }]}>Отмена</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.saveSmallButton, { backgroundColor: theme.info }]}
                    onPress={addOperation}
                  >
                    <Text style={[styles.saveSmallButtonText, { color: theme.text }]}>Сохранить</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {formData.plannedOperations.map((operation, index) => (
              <View key={index} style={[styles.operationItem, { 
                backgroundColor: theme.inputBackground, 
                borderColor: theme.border 
              }]}>
                <View style={styles.operationInfo}>
                  <Text style={[styles.operationType, { color: theme.text }]}>{operation.type}</Text>
                  <Text style={[styles.operationDate, { color: theme.textSecondary }]}>{operation.date}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => removeOperation(index)}
                >
                  <Trash2 size={16} color={theme.error} />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Удобрения */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Удобрения</Text>
              <TouchableOpacity 
                style={[styles.addButton, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border 
                }]}
                onPress={() => setShowFertilizerForm(true)}
              >
                <Plus size={16} color={theme.info} />
                <Text style={[styles.addButtonText, { color: theme.info }]}>Добавить</Text>
              </TouchableOpacity>
            </View>

            {showFertilizerForm && (
              <View style={[styles.fertilizerForm, { 
                backgroundColor: theme.inputBackground, 
                borderColor: theme.border 
              }]}>
                <Text style={[styles.formSubtitle, { color: theme.text }]}>Новое удобрение</Text>
                
                <View style={styles.pickerContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.fertilizerTypesContainer}>
                      {FERTILIZER_TYPES.map((fertType) => (
                        <TouchableOpacity
                          key={fertType}
                          style={[
                            styles.fertilizerTypeButton,
                            { 
                              backgroundColor: theme.inputBackground, 
                              borderColor: theme.border 
                            },
                            newFertilizer.type === fertType && [
                              styles.fertilizerTypeButtonSelected,
                              { backgroundColor: theme.success, borderColor: theme.success }
                            ]
                          ]}
                          onPress={() => setNewFertilizer(prev => ({ ...prev, type: fertType }))}
                        >
                          <Text style={[
                            styles.fertilizerTypeText,
                            { color: theme.textSecondary },
                            newFertilizer.type === fertType && [
                              styles.fertilizerTypeTextSelected,
                              { color: theme.text }
                            ]
                          ]}>
                            {fertType}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>

                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Название</Text>
                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: theme.inputBackground, 
                      borderColor: theme.border,
                      color: theme.text 
                    }]}
                    value={newFertilizer.name}
                    onChangeText={(text) => setNewFertilizer(prev => ({ ...prev, name: text }))}
                    placeholder="Название удобрения"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>

                <View style={styles.formRow}>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={[styles.label, { color: theme.text }]}>Количество</Text>
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: theme.inputBackground, 
                        borderColor: theme.border,
                        color: theme.text 
                      }]}
                      value={newFertilizer.amount}
                      onChangeText={(text) => setNewFertilizer(prev => ({ ...prev, amount: text }))}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor={theme.textSecondary}
                    />
                  </View>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={[styles.label, { color: theme.text }]}>Единица</Text>
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: theme.inputBackground, 
                        borderColor: theme.border,
                        color: theme.text 
                      }]}
                      value={newFertilizer.unit}
                      onChangeText={(text) => setNewFertilizer(prev => ({ ...prev, unit: text }))}
                      placeholder="кг/га"
                      placeholderTextColor={theme.textSecondary}
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Дата внесения</Text>
                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: theme.inputBackground, 
                      borderColor: theme.border,
                      color: theme.text 
                    }]}
                    value={newFertilizer.applicationDate}
                    onChangeText={(text) => setNewFertilizer(prev => ({ ...prev, applicationDate: text }))}
                    placeholder="ГГГГ-ММ-ДД"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>

                <View style={styles.formActions}>
                  <TouchableOpacity 
                    style={[styles.cancelSmallButton, { 
                      backgroundColor: theme.inputBackground, 
                      borderColor: theme.border 
                    }]}
                    onPress={() => setShowFertilizerForm(false)}
                  >
                    <Text style={[styles.cancelSmallButtonText, { color: theme.text }]}>Отмена</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.saveSmallButton, { backgroundColor: theme.success }]}
                    onPress={addFertilizer}
                  >
                    <Text style={[styles.saveSmallButtonText, { color: theme.text }]}>Сохранить</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {formData.fertilizers.map((fertilizer, index) => (
              <View key={index} style={[styles.fertilizerItem, { 
                backgroundColor: theme.inputBackground, 
                borderColor: theme.border 
              }]}>
                <View style={styles.fertilizerInfo}>
                  <Text style={[styles.fertilizerName, { color: theme.text }]}>{fertilizer.name}</Text>
                  <Text style={[styles.fertilizerDetails, { color: theme.textSecondary }]}>
                    {fertilizer.type} • {fertilizer.amount} {fertilizer.unit} • {fertilizer.applicationDate}
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => removeFertilizer(index)}
                >
                  <Trash2 size={16} color={theme.error} />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Заметки */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Заметки</Text>
            <TextInput
              style={[styles.input, styles.textArea, { 
                backgroundColor: theme.inputBackground, 
                borderColor: theme.border,
                color: theme.text 
              }]}
              value={formData.notes}
              onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
              placeholder="Дополнительная информация о поле..."
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Кнопки действий */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.cancelButton, { 
                backgroundColor: theme.inputBackground, 
                borderColor: theme.border 
              }]} 
              onPress={onClose}
            >
              <Text style={[styles.cancelButtonText, { color: theme.text }]}>Отмена</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.saveButton, { backgroundColor: theme.info }]} 
              onPress={handleSubmit}
            >
              <Save size={20} color={theme.text} />
              <Text style={[styles.saveButtonText, { color: theme.text }]}>Сохранить поле</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    marginTop: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
    marginBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 19,
  },
  formSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  regionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  regionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  regionSelector: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 1000,
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 300,
    overflow: 'hidden',
    marginTop: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderBottomWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  regionList: {
    maxHeight: 250,
  },
  regionItem: {
    padding: 16,
    borderBottomWidth: 1,
  },
  regionItemText: {
    fontSize: 16,
  },
  areaInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  areaInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  areaUnit: {
    fontSize: 16,
    fontWeight: '500',
    minWidth: 40,
  },
  areaConversion: {
    fontSize: 14,
    marginTop: 8,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  switchText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  pickerContainer: {
    marginBottom: 16,
  },
  soilTypesContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  soilTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  soilTypeButtonSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  soilTypeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  soilTypeTextSelected: {
    color: '#fff',
  },
  segmentsContainer: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  segmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  segmentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  segmentInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    width: 80,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  segmentUnit: {
    fontSize: 14,
    fontWeight: '500',
    width: 20,
  },
  perimeterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  perimeterText: {
    fontSize: 12,
    fontWeight: '500',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  operationForm: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  fertilizerForm: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  operationTypesContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  operationTypeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  operationTypeButtonSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  operationTypeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  operationTypeTextSelected: {
    color: '#fff',
  },
  fertilizerTypesContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  fertilizerTypeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  fertilizerTypeButtonSelected: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  fertilizerTypeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  fertilizerTypeTextSelected: {
    color: '#fff',
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  cancelSmallButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelSmallButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  saveSmallButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveSmallButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  operationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  operationInfo: {
    flex: 1,
  },
  operationType: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  operationDate: {
    fontSize: 12,
  },
  fertilizerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  fertilizerInfo: {
    flex: 1,
  },
  fertilizerName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  fertilizerDetails: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 2,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});