import { useState, useCallback } from 'react';
import { UserProfile, FieldHistory, ProfileUpdateData, SecurityUpdateData } from '../types/profile';
import { Alert } from 'react-native';

export const useProfile = () => {
  // Мок данные пользователя
  const [user, setUser] = useState<UserProfile>({
    id: '1',
    username: 'Фермер Иван',
    email: 'ivan@example.com',
    joinDate: new Date('2024-01-15').toISOString(),
    avatar: undefined,
    fieldsHistory: [
      {
        id: 'field-1',
        name: 'Поле №1',
        crop: 'Пшеница',
        area: 25.5,
        region: 'Московская обл.',
        status: 'active',
        created: new Date('2024-03-10').toISOString()
      },
      {
        id: 'field-2',
        name: 'Поле №2',
        crop: 'Ячмень',
        area: 18.3,
        region: 'Тверская обл.',
        status: 'active',
        created: new Date('2024-02-20').toISOString()
      },
      {
        id: 'field-3',
        name: 'Поле №3',
        crop: 'Кукуруза',
        area: 32.0,
        region: 'Липецкая обл.',
        status: 'archived',
        created: new Date('2023-11-05').toISOString()
      }
    ]
  });

  const updateProfile = useCallback(async (data: ProfileUpdateData) => {
    try {
      setUser(prev => ({
        ...prev,
        username: data.username || prev.username,
        avatar: data.avatar || prev.avatar
      }));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Ошибка при обновлении профиля'
      };
    }
  }, []);

  const updateSecurity = useCallback(async (data: SecurityUpdateData) => {
    try {
      // Здесь была бы логика обновления пароля/email на сервере
      if (data.newPassword && data.currentPassword) {
        // Проверка текущего пароля и установка нового
        console.log('Пароль изменен');
      }
      if (data.newEmail && data.currentEmailPassword) {
        // Проверка пароля и смена email
        setUser(prev => ({
          ...prev,
          email: data.newEmail!
        }));
      }
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Ошибка при обновлении безопасности'
      };
    }
  }, []);

  const deleteField = useCallback(async (fieldId: string) => {
    try {
      setUser(prev => ({
        ...prev,
        fieldsHistory: prev.fieldsHistory.filter(f => f.id !== fieldId)
      }));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Ошибка при удалении поля'
      };
    }
  }, []);

  return {
    user,
    fields: user.fieldsHistory,
    updateProfile,
    updateSecurity,
    deleteField
  };
};
