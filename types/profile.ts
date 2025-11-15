export interface FieldHistory {
  id: string;
  name: string;
  crop: string;
  area: number;
  region: string;
  status: 'active' | 'archived';
  created: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  joinDate: string;
  fieldsHistory: FieldHistory[];
}

export interface ProfileUpdateData {
  username?: string;
  avatar?: string;
}

export interface SecurityUpdateData {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
  newEmail?: string;
  currentEmailPassword?: string;
}
