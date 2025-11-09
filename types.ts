export interface LicenseInfo {
  license_key: string;
  salon_name: string;
  salon_logo: string;
  owner_email: string;
  valid_till: string;
  status: 'active' | 'expired' | 'inactive';
  review_link?: string;
  salon_phone?: string;
  salon_address?: string;
  tax_rate?: number;
  currency_symbol?: string;
}

export enum UserRole {
  Admin = 'Admin',
  Staff = 'Staff',
  SuperAdmin = 'SuperAdmin',
}

export interface User {
  id: number;
  name: string;
  role: UserRole;
  staffId?: number;
  username?: string;
  password?: string;
}

export interface Service {
  id: number;
  salonId: string;
  name: string;
  price: number;
  duration: number; // in minutes
  category: string;
}

export interface StaffMember {
  id: number;
  salonId: string;
  name: string;
  email: string;
  phone: string;
}

export enum AppointmentStatus {
  Booked = 'Booked',
  Completed = 'Completed',
  Cancelled = 'Cancelled'
}

export interface Appointment {
  id: number;
  salonId: string;
  customerId: number;
  serviceId: number;
  staffId: number;
  dateTime: Date;
  status: AppointmentStatus;
  notes?: string;
}

export interface Customer {
  id: number;
  salonId: string;
  name: string;
  phone: string;
  email: string;
  lastVisit: Date;
  notes?: string;
  nextRecommendedVisit?: Date;
}

export interface Transaction {
  id: number;
  salonId: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  date: Date;
}

export interface Product {
  id: number;
  salonId: string;
  name: string;
  brand: string;
  category: string;
  supplier: string;
  stock_level: number;
  reorder_level: number;
  price: number;
}
