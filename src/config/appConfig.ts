const apiUrl = import.meta.env.VITE_API_URL?.trim();

if (import.meta.env.PROD && !apiUrl) {
  throw new Error('Production configuration requires VITE_API_URL.');
}

export const appConfig = {
  apiBaseUrl: apiUrl || 'http://localhost:5001',
  apiUrlConfigured: Boolean(apiUrl),
} as const;