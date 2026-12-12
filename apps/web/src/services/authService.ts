import type { User } from '../types/api';
import { apiRequest } from './apiClient';

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/auth/register', {
    method: 'POST',
    body: input,
  });
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: User }> {
  return apiRequest<{ token: string; user: User }>('/auth/login', {
    method: 'POST',
    body: input,
  });
}
