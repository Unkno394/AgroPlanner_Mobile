// components/profile/FieldsHistoryTab.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList
} from 'react-native';
import { MapPin, Calendar, Crop, Trash2 } from 'lucide-react-native';
import { FieldHistory } from '../../types/profile';

interface FieldsHistoryTabProps {
  fields: FieldHistory[];
  onFieldDelete: (fieldId: string) => void;
  theme: any;
}

export const FieldsHistoryTab: React.FC<FieldsHistoryTabProps> = ({ fields, onFieldDelete, theme }) => {
  const handleDelete = (fieldId: string, fieldName: string) => {
    Alert.alert(
      'Удалить поле',
      `Вы уверены, что хотите удалить поле "${fieldName}"?`,
      [
        {
          text: 'Отмена',
          style: 'cancel'
        },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => onFieldDelete(fieldId)
        }
      ]
    );
  };

  const calculateDaysWorking = (createdDate: string): number => {
    return Math.floor((new Date().getTime() - new Date(createdDate).getTime()) / (1000 * 60 * 60 * 24));
  };

  const renderFieldItem = ({ item }: { item: FieldHistory }) => (
    <View style={[styles.fieldCard, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
      <View style={styles.cardHeader}>
        <View style={styles.headerContent}>
          <Text style={[styles.fieldName, { color: theme.text }]}>{item.name}</Text>
          <Text style={[styles.fieldDate, { color: theme.textSecondary }]}>
            Создано: {new Date(item.created).toLocaleDateString('ru-RU')}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <View style={[
            styles.statusBadge,
            item.status === 'active' 
              ? [styles.statusActive, { backgroundColor: theme.success }] 
              : [styles.statusArchived, { backgroundColor: theme.warning }]
          ]}>
            <Text style={[styles.statusText, { color: theme.text }]}>
              {item.status === 'active' ? 'Активно' : 'Архив'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDelete(item.id, item.name)}
            style={styles.deleteButton}
          >
            <Trash2 size={18} color={theme.error} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.fieldInfo}>
        <View style={styles.infoItem}>
          <Crop size={16} color={theme.textSecondary} />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Культура:</Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>{item.crop}</Text>
        </View>

        <View style={styles.infoItem}>
          <MapPin size={16} color={theme.textSecondary} />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Площадь:</Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>{item.area} га</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Регион:</Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>{item.region || 'Не указан'}</Text>
        </View>

        <View style={styles.infoItem}>
          <Calendar size={16} color={theme.textSecondary} />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>В работе:</Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>{calculateDaysWorking(item.created)} дн.</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>История полей</Text>
      </View>

      {fields.length === 0 ? (
        <View style={styles.emptyState}>
          <MapPin size={48} color={theme.textSecondary} />
          <Text style={[styles.emptyStateText, { color: theme.textSecondary }]}>
            У вас пока нет созданных полей
          </Text>
        </View>
      ) : (
        <FlatList
          data={fields}
          renderItem={renderFieldItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: 14,
    textAlign: 'center',
  },
  fieldCard: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerContent: {
    flex: 1,
  },
  fieldName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  fieldDate: {
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusActive: {},
  statusArchived: {},
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 4,
  },
  fieldInfo: {
    gap: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '500',
  },
});