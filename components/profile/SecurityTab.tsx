// components/profile/SecurityTab.tsx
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
import { SecurityUpdateData } from '../../types/profile';

interface SecurityTabProps {
  onUpdate: (data: SecurityUpdateData) => Promise<{ success: boolean; error?: string }>;
  theme: any;
}

export const SecurityTab: React.FC<SecurityTabProps> = ({ onUpdate, theme }) => {
  const [activeSection, setActiveSection] = useState<'password' | 'email'>('password');
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    newEmail: '',
    currentEmailPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (activeSection === 'password') {
      if (!formData.currentPassword.trim()) {
        Alert.alert('Ошибка', 'Введите текущий пароль');
        return;
      }
      if (formData.newPassword.length < 6) {
        Alert.alert('Ошибка', 'Новый пароль должен содержать минимум 6 символов');
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        Alert.alert('Ошибка', 'Новые пароли не совпадают');
        return;
      }
    } else {
      if (!formData.newEmail.includes('@')) {
        Alert.alert('Ошибка', 'Введите корректный email адрес');
        return;
      }
      if (!formData.currentEmailPassword.trim()) {
        Alert.alert('Ошибка', 'Введите текущий пароль для подтверждения');
        return;
      }
    }

    setLoading(true);
    const result = await onUpdate(formData);
    setLoading(false);
    
    if (result.success) {
      Alert.alert(
        'Успех',
        activeSection === 'password' ? 'Пароль успешно обновлен' : 'Email успешно обновлен'
      );
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        newEmail: '',
        currentEmailPassword: ''
      });
    } else {
      Alert.alert('Ошибка', result.error || 'Неизвестная ошибка');
    }
  };

  const isFormValid = activeSection === 'password'
    ? formData.currentPassword.trim() && formData.newPassword && formData.confirmPassword
    : formData.newEmail.includes('@') && formData.currentEmailPassword.trim();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.section, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>Безопасность</Text>
        
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            onPress={() => setActiveSection('password')}
            style={[
              styles.tab,
              { backgroundColor: theme.inputBackground },
              activeSection === 'password' && [styles.tabActive, { backgroundColor: theme.success }]
            ]}
          >
            <Text style={[
              styles.tabText,
              { color: theme.textSecondary },
              activeSection === 'password' && [styles.tabTextActive, { color: theme.text }]
            ]}>
              Смена пароля
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setActiveSection('email')}
            style={[
              styles.tab,
              { backgroundColor: theme.inputBackground },
              activeSection === 'email' && [styles.tabActive, { backgroundColor: theme.success }]
            ]}
          >
            <Text style={[
              styles.tabText,
              { color: theme.textSecondary },
              activeSection === 'email' && [styles.tabTextActive, { color: theme.text }]
            ]}>
              Смена email
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.formContainer}>
        {activeSection === 'password' ? (
          <>
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Текущий пароль</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border,
                  color: theme.text 
                }]}
                value={formData.currentPassword}
                onChangeText={(text) => setFormData(prev => ({ ...prev, currentPassword: text }))}
                secureTextEntry
                placeholder="Введите текущий пароль"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Новый пароль</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border,
                  color: theme.text 
                }]}
                value={formData.newPassword}
                onChangeText={(text) => setFormData(prev => ({ ...prev, newPassword: text }))}
                secureTextEntry
                placeholder="Введите новый пароль"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Подтвердите новый пароль</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border,
                  color: theme.text 
                }]}
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData(prev => ({ ...prev, confirmPassword: text }))}
                secureTextEntry
                placeholder="Повторите новый пароль"
                placeholderTextColor={theme.textSecondary}
              />
            </View>
          </>
        ) : (
          <>
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Новый email адрес</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border,
                  color: theme.text 
                }]}
                value={formData.newEmail}
                onChangeText={(text) => setFormData(prev => ({ ...prev, newEmail: text }))}
                keyboardType="email-address"
                placeholder="Введите новый email"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Текущий пароль для подтверждения</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.inputBackground, 
                  borderColor: theme.border,
                  color: theme.text 
                }]}
                value={formData.currentEmailPassword}
                onChangeText={(text) => setFormData(prev => ({ ...prev, currentEmailPassword: text }))}
                secureTextEntry
                placeholder="Введите текущий пароль"
                placeholderTextColor={theme.textSecondary}
              />
            </View>
          </>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading || !isFormValid}
          style={[
            styles.submitButton, 
            { backgroundColor: theme.success },
            (!isFormValid || loading) && styles.submitButtonDisabled
          ]}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <>
              <Save size={16} color="white" />
              <Text style={styles.submitButtonText}>
                {activeSection === 'password' ? 'Обновить пароль' : 'Сменить email'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {},
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tabTextActive: {
    color: 'white',
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  formGroup: {
    marginBottom: 16,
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
  buttonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  submitButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});