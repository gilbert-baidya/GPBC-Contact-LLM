const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || '';

export type UserRole = 'admin' | 'pastor' | 'member';

export interface User {
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthResult {
  success: boolean;
  token?: string;
  user?: User;
  error?: string;
}

function getAuthEndpoint(action: string): string {
  if (!GOOGLE_SCRIPT_URL) {
    throw new Error('Authentication backend is not configured.');
  }

  return `${GOOGLE_SCRIPT_URL}?action=${action}`;
}

async function postForm(action: string, body: Record<string, string>): Promise<AuthResult> {
  const response = await fetch(getAuthEndpoint(action), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(body),
  });

  if (!response.ok) {
    throw new Error('Authentication backend request failed.');
  }

  return response.json();
}

export function loginWithPassword(email: string, password: string): Promise<AuthResult> {
  return postForm('login', { email, password });
}

export function registerWithPassword(email: string, password: string, name: string): Promise<AuthResult> {
  return postForm('register', {
    email,
    password,
    name,
    role: 'member',
  });
}

export function loginWithGoogleCredential(credential: string): Promise<AuthResult> {
  return postForm('googleLogin', { credential });
}