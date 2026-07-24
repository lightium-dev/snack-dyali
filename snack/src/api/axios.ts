import Constants from 'expo-constants';
import axios from 'axios';

function getApiBaseUrl(): string {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  const candidates: string[] = [];

  if (explicit) {
    candidates.push(explicit);
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) {
      candidates.push(`http://${host}:3000`);
    }
  }

  candidates.push('http://192.168.1.39:3000');
  candidates.push('http://10.0.2.2:3000');
  candidates.push('http://127.0.0.1:3000');
  candidates.push('http://localhost:3000');

  const unique = Array.from(new Set(candidates.filter(Boolean)));
  return unique[0] ?? 'http://192.168.1.39:3000';
}

export const BASE_URL = getApiBaseUrl();

export const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 15000,
});