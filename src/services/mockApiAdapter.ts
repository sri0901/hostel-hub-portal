import {
  AxiosAdapter,
  AxiosError,
  AxiosHeaders,
  AxiosResponse,
} from 'axios';
import { User } from '@/types';

interface MockAccount {
  user: User;
  password: string;
}

interface AuthPayload {
  email?: string;
  password?: string;
  fullName?: string;
  phone?: string;
  [key: string]: unknown;
}

type MockRecord = Record<string, unknown> & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

type MockDatabase = Record<string, MockRecord[]>;

const resourceNames = [
  'rooms',
  'residents',
  'bookings',
  'invoices',
  'payments',
  'documents',
] as const;

type ResourceName = (typeof resourceNames)[number];

const daysFromToday = (offset: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

const createInitialDatabase = (): MockDatabase => {
  const createdAt = new Date().toISOString();
  const updatedAt = createdAt;

  return {
    rooms: [
      { id: 'room-101', roomNumber: '101', floor: 1, capacity: 2, occupancy: 2, roomType: 'double', rentAmount: 12500, status: 'occupied', amenities: ['Wi-Fi', 'Attached bath'], createdAt, updatedAt },
      { id: 'room-102', roomNumber: '102', floor: 1, capacity: 4, occupancy: 3, roomType: 'quad', rentAmount: 8500, status: 'occupied', amenities: ['Wi-Fi'], createdAt, updatedAt },
      { id: 'room-201', roomNumber: '201', floor: 2, capacity: 2, occupancy: 0, roomType: 'double', rentAmount: 13000, status: 'available', amenities: ['Wi-Fi', 'Balcony'], createdAt, updatedAt },
      { id: 'room-202', roomNumber: '202', floor: 2, capacity: 3, occupancy: 0, roomType: 'triple', rentAmount: 10000, status: 'maintenance', amenities: ['Wi-Fi'], createdAt, updatedAt },
    ],
    residents: [
      { id: 'resident-1001', userId: 'user-1001', fullName: 'Ananya Rao', email: 'ananya@example.com', phone: '+91 98765 43210', roomId: 'room-101', checkInDate: daysFromToday(-42), emergencyContact: '+91 98765 40001', idProof: 'ID-1001', status: 'active', createdAt, updatedAt },
      { id: 'resident-1002', userId: 'user-1002', fullName: 'Kiran Mehta', email: 'kiran@example.com', phone: '+91 98765 43211', roomId: 'room-101', checkInDate: daysFromToday(-30), emergencyContact: '+91 98765 40002', idProof: 'ID-1002', status: 'active', createdAt, updatedAt },
      { id: 'resident-1003', userId: 'user-1003', fullName: 'Sana Iyer', email: 'sana@example.com', phone: '+91 98765 43212', roomId: 'room-102', checkInDate: daysFromToday(-20), emergencyContact: '+91 98765 40003', idProof: 'ID-1003', status: 'active', createdAt, updatedAt },
      { id: 'resident-1004', userId: 'user-1004', fullName: 'Dev Shah', email: 'dev@example.com', phone: '+91 98765 43213', roomId: 'room-102', checkInDate: daysFromToday(-8), checkOutDate: daysFromToday(3), emergencyContact: '+91 98765 40004', idProof: 'ID-1004', status: 'checkout-pending', createdAt, updatedAt },
      { id: 'resident-1005', userId: 'user-1005', fullName: 'Rohan Das', email: 'rohan@example.com', phone: '+91 98765 43214', roomId: 'room-102', checkInDate: daysFromToday(-5), emergencyContact: '+91 98765 40005', idProof: 'ID-1005', status: 'active', createdAt, updatedAt },
    ],
    bookings: [
      { id: 'booking-2001', residentId: 'resident-1001', roomId: 'room-101', checkInDate: daysFromToday(-42), checkOutDate: daysFromToday(48), totalAmount: 37500, advancePaid: 12500, status: 'confirmed', createdAt, updatedAt },
      { id: 'booking-2002', residentId: 'resident-1003', roomId: 'room-102', checkInDate: daysFromToday(-20), checkOutDate: daysFromToday(10), totalAmount: 25500, advancePaid: 8500, status: 'confirmed', createdAt, updatedAt },
      { id: 'booking-2003', residentId: 'resident-1004', roomId: 'room-201', checkInDate: daysFromToday(5), checkOutDate: daysFromToday(35), totalAmount: 39000, advancePaid: 5000, status: 'pending', createdAt, updatedAt },
    ],
    invoices: [
      { id: 'invoice-3001', residentId: 'resident-1001', roomId: 'room-101', amount: 12500, dueDate: daysFromToday(-5), paidDate: daysFromToday(-3), status: 'paid', description: 'Monthly rent', createdAt, updatedAt },
      { id: 'invoice-3002', residentId: 'resident-1003', roomId: 'room-102', amount: 8500, dueDate: daysFromToday(-2), status: 'partially-paid', description: 'Monthly rent', createdAt, updatedAt },
      { id: 'invoice-3003', residentId: 'resident-1004', roomId: 'room-102', amount: 8500, dueDate: daysFromToday(5), status: 'pending', description: 'Monthly rent', createdAt, updatedAt },
    ],
    payments: [
      { id: 'payment-4001', invoiceId: 'invoice-3001', residentId: 'resident-1001', amount: 12500, paymentMethod: 'upi', transactionId: 'MOCK-TXN-4001', status: 'completed', paidDate: daysFromToday(-3), createdAt, updatedAt },
      { id: 'payment-4002', invoiceId: 'invoice-3002', residentId: 'resident-1003', amount: 2000, paymentMethod: 'cash', transactionId: 'MOCK-TXN-4002', status: 'completed', paidDate: daysFromToday(-1), createdAt, updatedAt },
    ],
    documents: [
      { id: 'document-5001', name: 'Resident agreement', category: 'Agreement', residentId: 'resident-1001', fileName: 'agreement-ananya.pdf', mimeType: 'application/pdf', uploadedAt: daysFromToday(-40), createdAt, updatedAt },
      { id: 'document-5002', name: 'Identity proof', category: 'Identity', residentId: 'resident-1003', fileName: 'identity-sana.pdf', mimeType: 'application/pdf', uploadedAt: daysFromToday(-19), createdAt, updatedAt },
    ],
  };
};

let database: MockDatabase | undefined;
let nextRecordId = 1;

const getDatabase = (): MockDatabase => {
  if (database) {
    return database;
  }

  try {
    const stored = localStorage.getItem('hostelHubMockData');
    const parsed: unknown = stored ? JSON.parse(stored) : undefined;
    if (
      parsed &&
      typeof parsed === 'object' &&
      resourceNames.every((name) => Array.isArray((parsed as MockDatabase)[name]))
    ) {
      database = parsed as MockDatabase;
      return database;
    }
  } catch {
    localStorage.removeItem('hostelHubMockData');
  }

  database = createInitialDatabase();
  return database;
};

const persistDatabase = (data: MockDatabase): void => {
  try {
    localStorage.setItem('hostelHubMockData', JSON.stringify(data));
  } catch {
    // Keep mock requests usable if browser storage is unavailable or full.
  }
};

const isResourceName = (value: string): value is ResourceName =>
  resourceNames.some((name) => name === value);

const demoEmail = 'admin@hostelhub.local';
const demoAccount: MockAccount = {
  user: {
    id: 'demo-admin',
    email: demoEmail,
    fullName: 'Hostel Hub Admin',
    phone: '+91 98765 43210',
    role: 'admin',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  password: 'Password123!',
};

const residentEmail = 'resident@hostelhub.local';
const residentDemoAccount: MockAccount = {
  user: {
    id: 'demo-resident',
    email: residentEmail,
    fullName: 'Hostel Hub Resident',
    phone: '+91 98765 43215',
    role: 'resident',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  password: 'Resident123!',
};

const accounts = new Map<string, MockAccount>([
  [demoEmail, demoAccount],
  [residentEmail, residentDemoAccount],
]);
const tokens = new Map<string, string>([
  ['mock-token-demo-admin', demoEmail],
  ['mock-token-demo-resident', residentEmail],
]);
let nextId = 1;

const readPayload = (data: unknown): AuthPayload => {
  if (typeof data !== 'string') {
    return (data ?? {}) as AuthPayload;
  }

  try {
    return JSON.parse(data) as AuthPayload;
  } catch {
    return {};
  }
};

const readToken = (authorization: unknown): string | undefined =>
  typeof authorization === 'string'
    ? authorization.replace(/^Bearer\s+/i, '')
    : undefined;

const createToken = (email: string): string => `mock-token-${email}-${nextId++}`;

const createResponse = (
  config: Parameters<AxiosAdapter>[0],
  status: number,
  data: unknown
): AxiosResponse => ({
  config,
  data,
  headers: new AxiosHeaders(),
  status,
  statusText: status >= 400 ? 'Error' : 'OK',
});

export const mockApiAdapter: AxiosAdapter = async (config) => {
  const url = new URL(config.url ?? '/', config.baseURL);
  const pathSegments = url.pathname.split('/').filter(Boolean);
  const method = (config.method ?? 'get').toLowerCase();
  const payload = readPayload(config.data);
  let status = 200;
  let data: unknown = {};
  let errorMessage = '';

  if (method === 'post' && url.pathname === '/api/auth/login') {
    const email = payload.email?.trim().toLowerCase() ?? '';
    const account = accounts.get(email);

    if (!account || account.password !== payload.password) {
      status = 400;
      errorMessage = 'Invalid email or password';
      data = { message: errorMessage };
    } else {
      const token = createToken(email);
      tokens.set(token, email);
      data = { token, user: account.user };
    }
  } else if (method === 'post' && url.pathname === '/api/auth/register') {
    const email = payload.email?.trim().toLowerCase() ?? '';

    if (!email || !payload.password || !payload.fullName || !payload.phone) {
      status = 400;
      errorMessage = 'All registration fields are required';
      data = { message: errorMessage };
    } else if (accounts.has(email)) {
      status = 409;
      errorMessage = 'An account with this email already exists';
      data = { message: errorMessage };
    } else {
      const now = new Date().toISOString();
      const user: User = {
        id: `mock-user-${nextId++}`,
        email,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        role: 'manager',
        createdAt: now,
        updatedAt: now,
      };
      accounts.set(email, { user, password: payload.password });
      const token = createToken(email);
      tokens.set(token, email);
      data = { token, user };
    }
  } else if (method === 'post' && url.pathname === '/api/auth/logout') {
    const token = readToken(config.headers.get('Authorization'));
    if (token) {
      tokens.delete(token);
    }
    data = { message: 'Logged out' };
  } else if (method === 'get' && url.pathname === '/api/auth/me') {
    const token = readToken(config.headers.get('Authorization'));
    const email = token ? tokens.get(token) : undefined;
    const account = email ? accounts.get(email) : undefined;

    if (!account) {
      status = 401;
      errorMessage = 'Session is invalid or expired';
      data = { message: errorMessage };
    } else {
      data = account.user;
    }
  } else if (method === 'post' && url.pathname === '/api/auth/refresh') {
    const token = readToken(config.headers.get('Authorization'));
    const email = token ? tokens.get(token) : undefined;

    if (!email) {
      status = 401;
      errorMessage = 'Session is invalid or expired';
      data = { message: errorMessage };
    } else {
      tokens.delete(token!);
      const refreshedToken = createToken(email);
      tokens.set(refreshedToken, email);
      data = { token: refreshedToken };
    }
  } else if (
    pathSegments[0] === 'api' &&
    pathSegments[1] &&
    isResourceName(pathSegments[1])
  ) {
    const resource = pathSegments[1];
    const recordId = pathSegments[2];
    const records = getDatabase()[resource];
    const recordIndex = recordId
      ? records.findIndex((record) => record.id === recordId)
      : -1;

    if (method === 'get' && recordId) {
      if (recordIndex < 0) {
        status = 404;
        errorMessage = 'Record not found';
        data = { message: errorMessage };
      } else {
        data = records[recordIndex];
      }
    } else if (method === 'get') {
      data = records;
    } else if (method === 'post' && !recordId) {
      const capacity = Number(payload.capacity);
      const occupancy = Number(payload.occupancy ?? 0);
      const amount = Number(payload.amount);

      if (
        resource === 'rooms' &&
        (!Number.isInteger(capacity) || capacity < 1 || occupancy < 0 || occupancy > capacity)
      ) {
        status = 400;
        errorMessage = 'Room capacity and occupancy are invalid';
      } else if (resource === 'bookings') {
        const room = recordsFor('rooms').find((record) => record.id === payload.roomId);
        if (!room || room.status === 'maintenance' || Number(room.occupancy) >= Number(room.capacity)) {
          status = 400;
          errorMessage = 'The selected room has no available beds';
        }
      } else if (resource === 'residents') {
        const room = recordsFor('rooms').find((record) => record.id === payload.roomId);
        if (!room || room.status === 'maintenance' || Number(room.occupancy) >= Number(room.capacity)) {
          status = 400;
          errorMessage = 'The selected room has no available beds';
        }
      } else if (resource === 'payments' && (!Number.isFinite(amount) || amount <= 0)) {
        status = 400;
        errorMessage = 'Payment amount must be greater than zero';
      } else if (resource === 'payments' && !recordsFor('invoices').some((record) => record.id === payload.invoiceId)) {
        status = 400;
        errorMessage = 'Choose an existing invoice';
      }

      if (status < 400) {
        const now = new Date().toISOString();
        const extraValues = resource === 'residents' && !payload.userId
          ? { userId: `mock-user-${nextRecordId}` }
          : {};
        const record = {
          ...payload,
          ...extraValues,
          id: `${resource}-${Date.now()}-${nextRecordId++}`,
          createdAt: now,
          updatedAt: now,
        } as MockRecord;
        records.push(record);

        if (resource === 'payments') {
          updateInvoiceForPayment(record);
        }
        if (resource === 'residents') {
          recalculateRoomOccupancy(String(record.roomId));
        }

        persistDatabase(getDatabase());
        data = record;
      } else {
        data = { message: errorMessage };
      }
    } else if ((method === 'put' || method === 'patch') && recordId) {
      if (recordIndex < 0) {
        status = 404;
        errorMessage = 'Record not found';
        data = { message: errorMessage };
      } else if (
        resource === 'rooms' &&
        (!Number.isInteger(Number(payload.capacity ?? records[recordIndex].capacity)) ||
          Number(payload.capacity ?? records[recordIndex].capacity) < 1 ||
          Number(payload.occupancy ?? records[recordIndex].occupancy) > Number(payload.capacity ?? records[recordIndex].capacity))
      ) {
        status = 400;
        errorMessage = 'Room capacity and occupancy are invalid';
        data = { message: errorMessage };
      } else {
        const previousRoomId = resource === 'residents' ? String(records[recordIndex].roomId) : '';
        const updatedRecord = {
          ...records[recordIndex],
          ...payload,
          id: recordId,
          updatedAt: new Date().toISOString(),
        } as MockRecord;
        records[recordIndex] = updatedRecord;
        if (resource === 'residents') {
          recalculateRoomOccupancy(previousRoomId);
          recalculateRoomOccupancy(String(updatedRecord.roomId));
        }
        if (resource === 'payments') {
          updateInvoiceForPayment(updatedRecord);
        }
        persistDatabase(getDatabase());
        data = updatedRecord;
      }
    } else if (method === 'delete' && recordId) {
      if (recordIndex < 0) {
        status = 404;
        errorMessage = 'Record not found';
        data = { message: errorMessage };
      } else {
        const [deletedRecord] = records.splice(recordIndex, 1);
        if (resource === 'residents') {
          recalculateRoomOccupancy(String(deletedRecord.roomId));
        }
        if (resource === 'payments') {
          updateInvoiceForPayment(deletedRecord);
        }
        persistDatabase(getDatabase());
        data = deletedRecord;
      }
    } else {
      status = 405;
      errorMessage = 'Method is not supported for this mock endpoint';
      data = { message: errorMessage };
    }
  } else {
    status = 404;
    errorMessage = `No mock response configured for ${method.toUpperCase()} ${url.pathname}`;
    data = { message: errorMessage };
  }

  const response = createResponse(config, status, data);
  if (status >= 400) {
    throw new AxiosError(
      errorMessage,
      AxiosError.ERR_BAD_REQUEST,
      config,
      undefined,
      response
    );
  }

  return response;
};

const recordsFor = (resource: ResourceName): MockRecord[] => getDatabase()[resource];

const updateInvoiceForPayment = (payment: MockRecord): void => {
  const database = getDatabase();
  const invoice = database.invoices.find((record) => record.id === payment.invoiceId);
  if (!invoice) {
    return;
  }

  const paid = database.payments
    .filter((record) => record.invoiceId === invoice.id && record.status === 'completed')
    .reduce((total, record) => total + Number(record.amount || 0), 0);
  const amountDue = Number(invoice.amount || 0);
  invoice.status = paid >= amountDue && amountDue > 0
    ? 'paid'
    : paid > 0
      ? 'partially-paid'
      : String(invoice.dueDate) < new Date().toISOString().slice(0, 10)
        ? 'overdue'
        : 'pending';
  invoice.paidDate = paid >= amountDue ? payment.paidDate : undefined;
  invoice.updatedAt = new Date().toISOString();
};

const recalculateRoomOccupancy = (roomId: string): void => {
  const database = getDatabase();
  const room = database.rooms.find((record) => record.id === roomId);
  if (!room || room.status === 'maintenance') {
    return;
  }

  const occupancy = database.residents.filter((resident) =>
    resident.roomId === roomId && ['active', 'checkout-pending'].includes(String(resident.status))
  ).length;
  room.occupancy = occupancy;
  room.status = occupancy === 0 ? 'available' : 'occupied';
  room.updatedAt = new Date().toISOString();
};