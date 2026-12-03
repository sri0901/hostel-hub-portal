import { appConfig } from '@/config/appConfig';

const mockApiEnabled = import.meta.env.VITE_USE_MOCK_API === 'true';

if (import.meta.env.PROD && mockApiEnabled) {
  throw new Error('Production configuration must not enable VITE_USE_MOCK_API.');
}

export const mockConfig = {
  enabled: mockApiEnabled || (import.meta.env.DEV && !appConfig.apiUrlConfigured),
} as const;