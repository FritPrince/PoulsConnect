import api from './api';

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    // autres champs utilisateur
  };
}

export const authService = {
  async login(credentials: { email: string; password: string }): Promise<LoginResponse> {
    const response = await api.post('/login', credentials);
    return response.data; // { access_token, user }
  },

  async logout(): Promise<void> {
    await api.post('/logout');
  },

  async getCurrentUser(): Promise<LoginResponse['user'] | null> {
    const response = await api.get('/user');
    return response.data?.user || null;
  }
};