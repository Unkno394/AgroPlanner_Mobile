// components/profile/ProfileInfoTab.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Save } from 'lucide-react-native';
import { UserProfile, ProfileUpdateData } from '../../types/profile';

interface ProfileInfoTabProps {
  user: UserProfile;
  onUpdate: (data: ProfileUpdateData) => Promise<{ success: boolean; error?: string }>;
  theme: any;
}

export const ProfileInfoTab: React.FC<ProfileInfoTabProps> = ({ user, onUpdate, theme }) => {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    username: user.username,
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!formData.username.trim()) {
      Alert.alert('Ошибка', 'Имя пользователя не может быть пустым');
      return;
    }

    setLoading(true);
    const result = await onUpdate(formData);
    setLoading(false);
    
    if (result.success) {
      setEditMode(false);
      Alert.alert('Успех', 'Профиль успешно обновлен');
    } else {
      Alert.alert('Ошибка', result.error || 'Неизвестная ошибка');
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setFormData({
      username: user.username,
    });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.section, { borderBottomColor: theme.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: theme.text }]}>Основная информация</Text>
        </View>
      </View>

      <View style={[styles.formGroup, { borderBottomColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.text }]}>Имя пользователя</Text>
        <TextInput
          style={[styles.input, { 
            backgroundColor: theme.inputBackground, 
            borderColor: theme.border,
            color: theme.text 
          }, !editMode && styles.inputDisabled]}
          value={formData.username}
          onChangeText={(text) => setFormData(prev => ({ ...prev, username: text }))}
          editable={editMode}
          placeholder="Введите имя пользователя"
          placeholderTextColor={theme.textSecondary}
        />
      </View>

      <View style={[styles.formGroup, { borderBottomColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.text }]}>Электронная почта</Text>
        <TextInput
          style={[styles.input, styles.inputDisabled, { 
            backgroundColor: theme.inputBackground, 
            borderColor: theme.border,
            color: theme.textSecondary 
          }]}
          value={user.email}
          editable={false}
          placeholder="Email"
          placeholderTextColor={theme.textSecondary}
        />
        <Text style={[styles.helperText, { color: theme.textSecondary }]}>
          Для изменения email перейдите в раздел "Безопасность"
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Дата регистрации</Text>
          <Text style={[styles.statValue, { color: theme.text }]}>
            {new Date(user.joinDate).toLocaleDateString('ru-RU')}
          </Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Активных полей</Text>
          <Text style={[styles.statValue, { color: theme.text }]}>
            {user.fieldsHistory.filter(f => f.status === 'active').length}
          </Text>
        </View>
      </View>

      {editMode && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            onPress={handleCancel}
            style={[styles.cancelButton, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}
          >
            <Text style={[styles.cancelButtonText, { color: theme.text }]}>Отмена</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            disabled={loading}
            style={[styles.saveButton, { backgroundColor: theme.success }, loading && styles.saveButtonDisabled]}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <Save size={16} color="white" />
                <Text style={styles.saveButtonText}>Сохранить</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  formGroup: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
inputDisabled: {
  opacity: 0.6,
},
  helperText: {
    fontSize: 12,
    marginTop: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderWidth: 1,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
  },
});