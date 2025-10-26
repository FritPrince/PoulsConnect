import api from './api';
import { ApiResponse, Traitement, TodayMedication } from './types';

export const traitementService = {
  getTraitements: async (activeOnly: boolean = false): Promise<ApiResponse<{
    data: Traitement[];
    today_medications: TodayMedication[];
  }>> => {
    try {
      const params = activeOnly ? { active: true } : {};
      const response = await api.get('/patient/traitements', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getTraitementById: async (id: number): Promise<ApiResponse<{
    data: Traitement;
    next_alert: {
      heure: string[];
      medicament: string;
      posologie: string;
    } | null;
  }>> => {
    try {
      const response = await api.get(`/patient/traitements/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};