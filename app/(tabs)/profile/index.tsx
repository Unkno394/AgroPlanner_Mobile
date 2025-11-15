// app/(tabs)/profile/index.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert
} from 'react-native';
import { LogOut, ArrowLeft, Sun, Moon, Edit3 } from 'lucide-react-native';
import { useTheme } from '../../../constants/ThemeContext';
import { useProfile } from '../../../hooks/useProfile';
import { ProfileInfoTab } from '../../../components/profile/ProfileInfoTab';
import { SecurityTab } from '../../../components/profile/SecurityTab';
import { FieldsHistoryTab } from '../../../components/profile/FieldsHistoryTab';
import { useRouter } from 'expo-router';



type TabType = 'info' | 'security' | 'fields';

export default function ProfileScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('info');
  const { theme, themeType, setThemeType } = useTheme();
  const [editMode, setEditMode] = useState(false);
  const router = useRouter();
  const {
    user,
    fields,
    updateProfile,
    updateSecurity,
    deleteField,
  } = useProfile();



  const handleBack = () => {
    router.back();
  };

  const handleToggleTheme = () => {
    setThemeType(themeType === 'dark' ? 'light' : 'dark');
  } 

  const handleToggleEdit = () => {
    setEditMode(!editMode);
  };

  const handleLogout = () => {
    Alert.alert(
      'Выход',
      'Вы уверены, что хотите выйти?',
      [
        {
          text: 'Отмена',
          style: 'cancel'
        },
        {
          text: 'Выход',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Вы вышли из аккаунта');
          }
        }
      ]
    );
  };

  const handleDeleteField = async (fieldId: string) => {
    const result = await deleteField(fieldId);
    if (result.success) {
      Alert.alert('Успешно', 'Поле удалено');
    } else {
      Alert.alert('Ошибка', result.error || 'Не удалось удалить поле');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}> 
          <TouchableOpacity onPress={handleBack} style={styles.backButton}> 
            <ArrowLeft size={24} color={theme.text} /> 
          </TouchableOpacity> 
          <Text style={[styles.headerTitle, { color: theme.text }]}>Профиль</Text> 
          <TouchableOpacity onPress={handleToggleTheme} style={styles.themeToggleButton}>
            {themeType === 'dark' ? (
              <Sun size={22} color={theme.text} />
            ) : (
              <Moon size={22} color={theme.text} />
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.tabNavigation, { backgroundColor: theme.background }]}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'info' && styles.tabActive]}
            onPress={() => setActiveTab('info')}
          >
            <Text style={[
              styles.tabText,
              { color: theme.textSecondary },
              activeTab === 'info' && [styles.tabTextActive, { color: theme.text }]
            ]}>
              Профиль
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'security' && styles.tabActive]}
            onPress={() => setActiveTab('security')}
          >
            <Text style={[
              styles.tabText,
              { color: theme.textSecondary },
              activeTab === 'security' && [styles.tabTextActive, { color: theme.text }]
            ]}>
              Безопасность
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'fields' && styles.tabActive]}
            onPress={() => setActiveTab('fields')}
          >
            <Text style={[
              styles.tabText,
              { color: theme.textSecondary },
              activeTab === 'fields' && [styles.tabTextActive, { color: theme.text }]
            ]}>
              Поля ({fields.length})
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.tabIndicatorContainer, { backgroundColor: theme.border }]}>
          <View
            style={[
              styles.tabIndicator,
              { backgroundColor: theme.success },
              {
                left: activeTab === 'info' ? '0%' : activeTab === 'security' ? '33.33%' : '66.66%',
              }
            ]}
          />
        </View>

        <ScrollView
          style={[styles.content, { backgroundColor: theme.background }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={activeTab !== 'fields'}
        >
          {activeTab === 'info' && (
            <>
              <ProfileInfoTab
                user={user}
                onUpdate={updateProfile}
                theme={theme}
              />
              
              {!editMode && (
                <TouchableOpacity
                  onPress={handleToggleEdit}
                  style={[styles.editButton, { backgroundColor: theme.info }]}
                >
                  <Edit3 size={16} color="white" />
                  <Text style={styles.editButtonText}>Редактировать профиль</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={handleLogout}
                style={[styles.logoutButton, { backgroundColor: theme.error }]}
              >
                <LogOut size={20} color="white" />
                <Text style={[styles.logoutButtonText, { color: 'white' }]}> 
                  Выйти из системы
                </Text>
              </TouchableOpacity>
            </>
          )}

          {activeTab === 'security' && (
            <SecurityTab
              onUpdate={updateSecurity}
              theme={theme}
            />
          )}

          {activeTab === 'fields' && (
            <FieldsHistoryTab
              fields={fields}
              onFieldDelete={handleDeleteField}
              theme={theme}
            />
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 22,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerPlaceholder: {
    width: 40,
  },
  tabNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    paddingTop: 12,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },

  tabTextActive: {
    fontWeight: '600',
  },
  tabIndicatorContainer: {
    height: 2,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    height: 2,
    width: '33.33%',
    bottom: 0,
  },

  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  editButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  themeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  themeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
logoutButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  paddingVertical: 12,
  paddingHorizontal: 16,
  borderRadius: 8,
  marginHorizontal: 16,
  marginVertical: 8,
  marginBottom: 20,
},
logoutButtonText: {
  fontSize: 14,
  fontWeight: '600',
},
tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    flex: 1,
    marginHorizontal: 4,
    gap: 6, // Добавляем отступ между иконкой и текстом
  },
  activeTab: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '500',
    // Убираем marginTop, так как теперь используем flexDirection: 'row'
  },
  content: {
    flex: 1,
    paddingHorizontal: 5,
  },
  themeToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
});