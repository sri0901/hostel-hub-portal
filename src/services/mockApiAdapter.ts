import {
  AxiosAdapter,
  AxiosError,
  AxiosHeaders,
  AxiosResponse,
} from 'axios';
import { Invitation, User } from '@/types';

interface MockAccount {
  user: User;
  password?: string;
  passwordHash?: string;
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
      { id: 'resident-1001', userId: 'user-1001', fullName: 'Ananya Rao', email: 'resident@hostelhub.com', phone: '+91 98765 43210', roomId: 'room-101', checkInDate: daysFromToday(-42), emergencyContact: '+91 98765 40001', idProof: 'ID-1001', status: 'active', createdAt, updatedAt },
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
let invitationRecords: Invitation[] | undefined;

const getInvitations = (): Invitation[] => {
  if (invitationRecords) {
    return invitationRecords;
  }

  try {
    const stored = localStorage.getItem('hostelHubMockInvitations');
    const parsed: unknown = stored ? JSON.parse(stored) : undefined;
    invitationRecords = Array.isArray(parsed) ? parsed as Invitation[] : [];
  } catch {
    localStorage.removeItem('hostelHubMockInvitations');
    invitationRecords = [];
  }

  return invitationRecords;
};

const persistInvitations = (): void => {
  try {
    localStorage.setItem('hostelHubMockInvitations', JSON.stringify(getInvitations()));
  } catch {
    // Keep mock invitations usable if browser storage is unavailable or full.
  }
};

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
      const demoResident = database.residents.find((resident) => resident.id === 'resident-1001');
      if (demoResident?.email === 'resident@hostelhub.local') {
        demoResident.email = 'resident@hostelhub.com';
        localStorage.setItem('hostelHubMockData', JSON.stringify(database));
      }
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

const demoEmail = 'admin@hostelhub.com';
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
  password: 'Admin123!',
};

const managerEmail = 'manager@hostelhub.com';
const managerDemoAccount: MockAccount = {
  user: {
    id: 'demo-manager',
    email: managerEmail,
    fullName: 'Hostel Hub Manager',
    phone: '+91 98765 43216',
    role: 'manager',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  password: 'Manager123!',
};

const residentEmail = 'resident@hostelhub.com';
const residentDemoAccount: MockAccount = {
  user: {
    id: 'user-1001',
    email: residentEmail,
    fullName: 'Ananya Rao',
    phone: '+91 98765 43210',
    role: 'resident',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  password: 'Resident123!',
};

const accounts = new Map<string, MockAccount>([
  [demoEmail, demoAccount],
  [managerEmail, managerDemoAccount],
  [residentEmail, residentDemoAccount],
]);
const tokens = new Map<string, string>();
let nextId = 1;

const hashPassword = async (password: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const persistRegisteredAccounts = (): void => {
  try {
    const registeredAccounts = [...accounts.entries()].filter(([, account]) => account.passwordHash);
    localStorage.setItem('hostelHubMockAccounts', JSON.stringify(registeredAccounts));
  } catch {
    // Keep mock account creation usable if browser storage is unavailable or full.
  }
};

const persistTokens = (): void => {
  try {
    localStorage.setItem('hostelHubMockTokens', JSON.stringify([...tokens.entries()]));
  } catch {
    // Keep the mock session active in memory if browser storage is unavailable.
  }
};

try {
  const storedAccounts = localStorage.getItem('hostelHubMockAccounts');
  const parsedAccounts: unknown = storedAccounts ? JSON.parse(storedAccounts) : [];
  if (Array.isArray(parsedAccounts)) {
    for (const entry of parsedAccounts) {
      const storedAccount = Array.isArray(entry) ? entry[1] as Partial<MockAccount> : undefined;
      if (
        Array.isArray(entry) &&
        typeof entry[0] === 'string' &&
        storedAccount?.user &&
        typeof storedAccount.passwordHash === 'string'
      ) {
        accounts.set(entry[0], storedAccount as MockAccount);
      }
    }
  }

  const storedTokens = localStorage.getItem('hostelHubMockTokens');
  const parsedTokens: unknown = storedTokens ? JSON.parse(storedTokens) : [];
  if (Array.isArray(parsedTokens)) {
    for (const entry of parsedTokens) {
      if (Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'string') {
        tokens.set(entry[0], entry[1]);
      }
    }
  }
} catch {
  localStorage.removeItem('hostelHubMockAccounts');
  localStorage.removeItem('hostelHubMockTokens');
}

const getAccountForRequest = (config: Parameters<AxiosAdapter>[0]): MockAccount | undefined => {
  const token = readToken(config.headers.get('Authorization'));
  const email = token ? tokens.get(token) : undefined;
  return email ? accounts.get(email) : undefined;
};

const isInvitationUsable = (invitation: Invitation): boolean =>
  !invitation.usedAt &&
  !invitation.revokedAt &&
  new Date(invitation.expiresAt).getTime() > Date.now();

const createInvitationToken = (): string => crypto.randomUUID().replace(/-/g, '');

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
    const passwordMatches = account && (
      account.password === payload.password ||
      (account.passwordHash &&
        typeof payload.password === 'string' &&
        await hashPassword(payload.password) === account.passwordHash)
    );

    if (!account || !passwordMatches) {
      status = 400;
      errorMessage = 'Invalid email or password';
      data = { message: errorMessage };
    } else {
      const token = createToken(email);
      tokens.set(token, email);
      persistTokens();
      data = { token, user: account.user };
    }
  } else if (method === 'post' && url.pathname === '/api/auth/register') {
    const email = payload.email?.trim().toLowerCase() ?? '';
    const invitationToken = typeof payload.invitationToken === 'string'
      ? payload.invitationToken
      : '';
    const invitation = getInvitations().find((item) => item.token === invitationToken);

    if (!email || !payload.password || !invitationToken) {
      status = 400;
      errorMessage = 'An invitation, email, and password are required';
      data = { message: errorMessage };
    } else if (accounts.has(email)) {
      status = 409;
      errorMessage = 'An account with this email already exists';
      data = { message: errorMessage };
    } else if (!invitation || !isInvitationUsable(invitation) || invitation.email !== email) {
      status = 400;
      errorMessage = 'This invitation is invalid, expired, used, or belongs to another email';
      data = { message: errorMessage };
    } else {
      const resident = invitation.role === 'resident' && invitation.residentId
        ? recordsFor('residents').find((record) => record.id === invitation.residentId)
        : undefined;
      const fullName = invitation.role === 'resident'
        ? String(resident?.fullName ?? '')
        : typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
      const phone = invitation.role === 'resident'
        ? String(resident?.phone ?? '')
        : typeof payload.phone === 'string' ? payload.phone.trim() : '';

      if (invitation.role === 'resident' && (!resident || resident.email !== email)) {
        status = 400;
        errorMessage = 'The resident record linked to this invitation is no longer available';
        data = { message: errorMessage };
      } else if (!fullName || !phone) {
        status = 400;
        errorMessage = 'Full name and phone number are required';
        data = { message: errorMessage };
      } else {
        const now = new Date().toISOString();
        const user: User = {
          id: `mock-user-${nextId++}`,
          email,
          fullName,
          phone,
          role: invitation.role,
          createdAt: now,
          updatedAt: now,
        };
        accounts.set(email, { user, passwordHash: await hashPassword(payload.password) });
        persistRegisteredAccounts();
        if (resident) {
          resident.userId = user.id;
          resident.updatedAt = now;
          persistDatabase(getDatabase());
        }
        invitation.usedAt = now;
        persistInvitations();
        const token = createToken(email);
        tokens.set(token, email);
        persistTokens();
        data = { token, user };
      }
    }
  } else if (method === 'post' && url.pathname === '/api/auth/logout') {
    const token = readToken(config.headers.get('Authorization'));
    if (token) {
      tokens.delete(token);
      persistTokens();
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
      persistTokens();
      data = { token: refreshedToken };
    }
  } else if (pathSegments[0] === 'api' && pathSegments[1] === 'invitations') {
    const invitationId = pathSegments[2];
    const actor = getAccountForRequest(config);
    const allInvitations = getInvitations();

    if (method === 'get' && invitationId) {
      const invitation = allInvitations.find((item) => item.token === invitationId);
      if (!invitation || !isInvitationUsable(invitation)) {
        status = 404;
        errorMessage = 'Invitation is invalid or expired';
        data = { message: errorMessage };
      } else {
        data = {
          id: invitation.id,
          token: invitation.token,
          email: invitation.email,
          role: invitation.role,
          residentId: invitation.residentId,
          fullName: invitation.fullName,
          phone: invitation.phone,
          createdAt: invitation.createdAt,
          expiresAt: invitation.expiresAt,
        };
      }
    } else if (!actor) {
      status = 401;
      errorMessage = 'Sign in is required';
      data = { message: errorMessage };
    } else if (method === 'get') {
      if (actor.user.role === 'admin') {
        data = allInvitations;
      } else if (actor.user.role === 'manager') {
        data = allInvitations.filter((item) => item.createdBy === actor.user.email && item.role === 'resident');
      } else {
        status = 403;
        errorMessage = 'Only hostel staff can view invitations';
        data = { message: errorMessage };
      }
    } else if (method === 'post' && !invitationId) {
      const email = payload.email?.trim().toLowerCase() ?? '';
      const role = payload.role;
      const residentId = typeof payload.residentId === 'string' ? payload.residentId : undefined;
      const managerInvite = actor.user.role === 'admin' && role === 'manager' && !residentId;
      const residentInvite =
        ['admin', 'manager'].includes(actor.user.role) &&
        role === 'resident' &&
        Boolean(residentId);
      const resident = residentInvite
        ? recordsFor('residents').find((item) => item.id === residentId && item.email === email)
        : undefined;

      if (!managerInvite && !residentInvite) {
        status = 403;
        errorMessage = 'Admins may invite staff or residents; managers may invite linked residents';
      } else if (!email || accounts.has(email)) {
        status = 409;
        errorMessage = 'A valid email without an account is required';
      } else if (residentInvite && !resident) {
        status = 400;
        errorMessage = 'Choose a resident record whose email matches this invitation';
      }

      if (status >= 400) {
        data = { message: errorMessage };
      } else {
        const now = new Date();
        for (const existing of allInvitations) {
          if (existing.email === email && isInvitationUsable(existing)) {
            existing.revokedAt = now.toISOString();
          }
        }
        const invitation: Invitation = {
          id: `invitation-${nextId++}`,
          token: createInvitationToken(),
          email,
          role: role as 'manager' | 'resident',
          residentId,
          fullName: resident ? String(resident.fullName) : undefined,
          phone: resident ? String(resident.phone) : undefined,
          createdBy: actor.user.email,
          createdAt: now.toISOString(),
          expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        };
        allInvitations.push(invitation);
        persistInvitations();
        data = invitation;
      }
    } else if (method === 'delete' && invitationId) {
      const invitation = allInvitations.find((item) => item.id === invitationId);
      const canRevoke = actor.user.role === 'admin'
        ? Boolean(invitation)
        : actor.user.role === 'manager' &&
          invitation?.role === 'resident' &&
          invitation.createdBy === actor.user.email;

      if (!invitation || !canRevoke) {
        status = invitation ? 403 : 404;
        errorMessage = invitation ? 'You cannot revoke this invitation' : 'Invitation not found';
        data = { message: errorMessage };
      } else if (!isInvitationUsable(invitation)) {
        status = 409;
        errorMessage = 'Only active invitations can be revoked';
        data = { message: errorMessage };
      } else {
        invitation.revokedAt = new Date().toISOString();
        persistInvitations();
        data = invitation;
      }
    } else {
      status = 405;
      errorMessage = 'Method is not supported for this invitation endpoint';
      data = { message: errorMessage };
    }
  } else if (pathSegments[0] === 'api' && pathSegments[1] === 'resident') {
    const actor = getAccountForRequest(config);
    const database = getDatabase();
    const resident = actor?.user.role === 'resident'
      ? database.residents.find((record) =>
          record.userId === actor.user.id || record.email === actor.user.email
        )
      : undefined;

    if (!actor) {
      status = 401;
      errorMessage = 'Sign in is required';
      data = { message: errorMessage };
    } else if (actor.user.role !== 'resident' || !resident) {
      status = 403;
      errorMessage = 'This action is available to linked resident accounts only';
      data = { message: errorMessage };
    } else if (method === 'post' && pathSegments[2] === 'checkout-request') {
      const requestedDate = typeof payload.requestedDate === 'string'
        ? payload.requestedDate
        : new Date().toISOString().slice(0, 10);
      const today = new Date().toISOString().slice(0, 10);

      if (resident.status !== 'active') {
        status = 409;
        errorMessage = 'Only active stays can request checkout';
      } else if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate) || requestedDate < today) {
        status = 400;
        errorMessage = 'Choose a valid checkout date that is not in the past';
      } else {
        resident.status = 'checkout-pending';
        resident.checkOutDate = requestedDate;
        resident.updatedAt = new Date().toISOString();
        persistDatabase(database);
        data = { resident, message: 'Checkout request sent to hostel staff' };
      }

      if (status >= 400) data = { message: errorMessage };
    } else if (method === 'post' && pathSegments[2] === 'payment-intents') {
      const invoiceId = typeof payload.invoiceId === 'string' ? payload.invoiceId : '';
      const paymentMethod = payload.paymentMethod;
      const invoice = database.invoices.find((record) =>
        record.id === invoiceId && record.residentId === resident.id
      );
      const duplicateIntent = database.payments.some((record) =>
        record.invoiceId === invoiceId &&
        record.residentId === resident.id &&
        record.status === 'pending'
      );
      const allowedMethods = ['cash', 'card', 'upi', 'bank-transfer'];

      if (!invoice) {
        status = 404;
        errorMessage = 'Invoice not found for this resident';
      } else if (duplicateIntent) {
        status = 409;
        errorMessage = 'A payment for this invoice is already awaiting review';
      } else if (!allowedMethods.includes(String(paymentMethod))) {
        status = 400;
        errorMessage = 'Choose a supported payment method';
      } else {
        const paid = database.payments
          .filter((record) => record.invoiceId === invoice.id && record.status === 'completed')
          .reduce((sum, record) => sum + Number(record.amount || 0), 0);
        const balance = Math.max(Number(invoice.amount || 0) - paid, 0);

        if (balance <= 0) {
          status = 409;
          errorMessage = 'This invoice has no remaining balance';
        } else {
          const now = new Date().toISOString();
          const payment: MockRecord = {
            id: `payment-${Date.now()}-${nextRecordId++}`,
            invoiceId: invoice.id,
            residentId: resident.id,
            amount: balance,
            paymentMethod,
            transactionId: `MOCK-INTENT-${Date.now()}`,
            status: 'pending',
            paidDate: now.slice(0, 10),
            createdAt: now,
            updatedAt: now,
          };
          database.payments.push(payment);
          persistDatabase(database);
          data = { payment, message: 'Payment intent sent to hostel staff for review' };
        }
      }

      if (status >= 400) data = { message: errorMessage };
    } else {
      status = 405;
      errorMessage = 'Method is not supported for this resident endpoint';
      data = { message: errorMessage };
    }
  } else if (
    pathSegments[0] === 'api' &&
    pathSegments[1] &&
    isResourceName(pathSegments[1])
  ) {
    const resource = pathSegments[1];
    const recordId = pathSegments[2];
    const actor = getAccountForRequest(config);
    const database = getDatabase();
    const baseRecords = database[resource];
    const ownResident = actor?.user.role === 'resident'
      ? database.residents.find((record) =>
          record.userId === actor.user.id || record.email === actor.user.email
        )
      : undefined;
    const residentRoomIds = ownResident ? [String(ownResident.roomId)] : [];
    const records = actor?.user.role !== 'resident'
      ? baseRecords
      : resource === 'residents'
        ? ownResident ? [ownResident] : []
        : resource === 'rooms'
          ? baseRecords.filter((record) => residentRoomIds.includes(record.id))
          : baseRecords.filter((record) => record.residentId === ownResident?.id);
    const recordIndex = recordId
      ? records.findIndex((record) => record.id === recordId)
      : -1;

    if (!actor) {
      status = 401;
      errorMessage = 'Sign in is required';
      data = { message: errorMessage };
    } else if (actor.user.role === 'resident' && method !== 'get') {
      status = 403;
      errorMessage = 'Resident accounts have read-only access';
      data = { message: errorMessage };
    } else if (method === 'get' && recordId) {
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