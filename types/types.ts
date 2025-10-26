export interface ApiResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  message?: string;
}

export interface Media {
  id: number;
  titre: string;
  type: string;
  url: string;
  extension: string;
  taille: number;
  description: string;
  date_publication: string;
  created_at: string;
}

export interface Professionnel {
  id: number;
  nom: string;
  email: string;
  specialite: string;
  hopital: {
    id: number;
    nom: string;
    adresse: string;
  };
  date_association: string;
}

export interface RendezVous {
  id: number;
  date_heure: string;
  statut: string;
  professionnel: {
    id: number;
    nom: string;
    specialite: string;
    hopital: {
      id: number;
      nom: string;
      adresse: string;
    };
  };
}

export interface Traitement {
  id: number;
  medicament: string;
  posologie: string;
  date_debut: string;
  date_fin: string;
  is_active: boolean;
  jours_restants: number;
  created_at: string;
}

export interface TodayMedication {
  medicament: string;
  posologie: string;
  heure_rappel: string[];
}