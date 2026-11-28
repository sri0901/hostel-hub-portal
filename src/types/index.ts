export type UserRole = 'admin' | 'manager' | 'resident';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Invitation {
  id: string;
  token: string;
  email: string;
  role: 'manager' | 'resident';
  residentId?: string;
  fullName?: string;
  phone?: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  usedAt?: string;
  revokedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  capacity: number;
  occupancy: number;
  roomType: 'single' | 'double' | 'triple' | 'quad';
  rentAmount: number;
  status: 'available' | 'occupied' | 'maintenance';
  amenities: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Resident {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  roomId: string;
  checkInDate: string;
  checkOutDate?: string;
  emergencyContact: string;
  idProof: string;
  status: 'active' | 'inactive' | 'checkout-pending';
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  residentId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  advancePaid: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  residentId: string;
  roomId: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'pending' | 'partially-paid' | 'paid' | 'overdue';
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  residentId: string;
  amount: number;
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank-transfer';
  transactionId: string;
  status: 'completed' | 'failed' | 'pending';
  paidDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface HostelDocument {
  id: string;
  name: string;
  category: string;
  residentId: string;
  fileName: string;
  mimeType: string;
  dataUrl?: string;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
