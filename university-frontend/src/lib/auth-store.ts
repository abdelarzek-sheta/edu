import { create } from 'zustand';
import Cookies from 'js-cookie';
import apiClient, { ApiResponse } from './api-client';
import { User } from '@/types';

interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  login: async (email, password) => {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', {
      email,
      password,
    });
    const { user, accessToken, refreshToken } = data.data;

    Cookies.set('access_token', accessToken, { expires: 1 / 96, sameSite: 'strict' }); // 15 min
    Cookies.set('refresh_token', refreshToken, { expires: 30, sameSite: 'strict' });   // 30 days

    set({ user, isAuthenticated: true, isLoading: false });
    return user;
  },

  register: async (payload) => {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>('/auth/register', payload);
    const { user, accessToken, refreshToken } = data.data;

    Cookies.set('access_token', accessToken, { expires: 1 / 96, sameSite: 'strict' });
    Cookies.set('refresh_token', refreshToken, { expires: 30, sameSite: 'strict' });

    set({ user, isAuthenticated: true, isLoading: false });
    return user;
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      /* ignore network errors on logout */
    }
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
    set({ user: null, isAuthenticated: false });
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },

  fetchMe: async () => {
    const token = Cookies.get('access_token');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false, user: null });
      return;
    }
    try {
      const { data } = await apiClient.get<ApiResponse<User>>('/auth/me');
      set({ user: data.data, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
