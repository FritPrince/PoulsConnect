import api from '../types/api';
import { ApiResponse, RendezVous } from '../types/types';

export const rendezVousService = {
  getRendezVous: async (params?: {
    statut?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<ApiResponse<RendezVous[]>> => {
    try {
      const response = await api.get('/patient/rendez-vous', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getRendezVousById: async (id: number): Promise<ApiResponse<RendezVous>> => {
    try {
      const response = await api.get(`/patient/rendez-vous/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};