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
}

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

const accounts = new Map<string, MockAccount>([[demoEmail, demoAccount]]);
const tokens = new Map<string, string>([['mock-token-demo-admin', demoEmail]]);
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

const readToken = (authorization?: string): string | undefined =>
  authorization?.replace(/^Bearer\s+/i, '');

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