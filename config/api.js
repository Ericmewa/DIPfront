import { Platform } from 'react-native';

const DEFAULT_PORT = '5002';
const DEFAULT_LAN_HOST = '192.168.0.12';

function getCandidateBaseUrls() {
  if (process.env.EXPO_PUBLIC_API_BASE_URL) {
    return [process.env.EXPO_PUBLIC_API_BASE_URL];
  }

  if (Platform.OS === 'web') {
    return [`http://localhost:${DEFAULT_PORT}`];
  }

  if (Platform.OS === 'android') {
    return [
      `http://10.0.2.2:${DEFAULT_PORT}`,
      `http://${DEFAULT_LAN_HOST}:${DEFAULT_PORT}`,
    ];
  }

  return [
    `http://${DEFAULT_LAN_HOST}:${DEFAULT_PORT}`,
    `http://localhost:${DEFAULT_PORT}`,
  ];
}

export const API_BASE_URLS = getCandidateBaseUrls();
export const API_BASE_URL = API_BASE_URLS[0];

export function buildApiUrl(baseUrl, path) {
  return `${baseUrl}${path}`;
}

export async function apiFetch(path, options) {
  let lastError;

  for (const baseUrl of API_BASE_URLS) {
    const requestUrl = buildApiUrl(baseUrl, path);

    try {
      return await fetch(requestUrl, options);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('No reachable API base URL found');
}

export async function authorizedApiFetch(path, token, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
    Authorization: `Bearer ${token}`,
  };

  return apiFetch(path, {
    ...options,
    headers,
  });
}