export type UserRole = 'employee' | 'manager' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  createdAt: any;
  updatedAt: any;
}

export interface LocationData {
  lat: number;
  lng: number;
  address?: string;
}

export interface AttendanceSession {
  id?: string;
  userId: string;
  clockIn: any;
  clockOut?: any;
  status: 'active' | 'completed' | 'auto-closed';
  locationIn?: LocationData;
  locationOut?: LocationData;
  note?: string;
}
