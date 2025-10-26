import { AxiosError } from 'axios';

export const handleApiError = (error: AxiosError): string => {
  if (error.response) {
    // Erreur du serveur
    const data = error.response.data as any;
    if (data?.message) {
      return data.message;
    }
    return `Erreur serveur: ${error.response.status}`;
  } else if (error.request) {
    // Pas de réponse du serveur
    return 'Pas de réponse du serveur. Vérifiez votre connexion.';
  } else {
    // Erreur de configuration
    return 'Erreur de configuration de la requête';
  }
};