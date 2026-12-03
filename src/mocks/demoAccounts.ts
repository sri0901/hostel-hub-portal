import { User } from '@/types';

export interface MockAccount {
  user: User;
  password?: string;
  passwordHash?: string;
}

interface DemoAccount extends MockAccount {
  label: string;
}

export const demoAccounts: DemoAccount[] = [
  {
    label: 'Admin',
    user: {
      id: 'demo-admin',
      email: 'admin@hostelhub.com',
      fullName: 'Hostel Hub Admin',
      phone: '+91 98765 43210',
      role: 'admin',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    password: 'Admin123!',
  },
  {
    label: 'Manager',
    user: {
      id: 'demo-manager',
      email: 'manager@hostelhub.com',
      fullName: 'Hostel Hub Manager',
      phone: '+91 98765 43216',
      role: 'manager',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    password: 'Manager123!',
  },
  {
    label: 'Resident',
    user: {
      id: 'user-1001',
      email: 'resident@hostelhub.com',
      fullName: 'Ananya Rao',
      phone: '+91 98765 43210',
      role: 'resident',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    password: 'Resident123!',
  },
];