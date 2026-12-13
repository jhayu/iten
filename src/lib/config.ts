const BASE_URL = 'https://144.31.192.138';

export const API_URL = `${BASE_URL}/api/v1`;

export const CAPTCHA_TTL_MS = 10_000; 

export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'X-Spaceten-Request': '1',
  'Origin': BASE_URL,
  'Referer': BASE_URL
} as const;

// auth
export const REGISTER_URL = `${API_URL}/auth/register`;
export const LOGIN_URL = `${API_URL}/auth/login`;
export const LOGOUT_URL = `${API_URL}/auth/logout`;


