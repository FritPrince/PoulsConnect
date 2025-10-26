import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useTheme } from '../../components/ThemeContext';
import { RendezVous } from '../../types/types';
import { rendezVousService } from '../../services/rendezVousService';

const RendezVousScreen = () => {
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme } = useTheme();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await rendezVousService.getRendezVous();
      if (response.success) {
        setRendezVous(response.data);
      } else {
        setError(response.message || 'Erreur lors du chargement des rendez-vous');
      }
    } catch (err) {
      setError('Une erreur est survenue');
      console.error('Fetch rendez-vous error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    };
    return date.toLocaleDateString('fr-FR', options);
  };

  const renderItem = ({ item }: { item: RendezVous }) => (
    <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
      <Text style={[styles.date, { color: theme.primaryColor }]}>
        {formatDate(item.date_heure)}
      </Text>
      <Text style={[styles.statut, { 
        color: item.statut === 'confirme' ? 'green' : item.statut === 'annule' ? 'red' : theme.textColor 
      }]}>
        Statut: {item.statut}
      </Text>
      
      <View style={styles.professionalInfo}>
        <Text style={[styles.label, { color: theme.textColor }]}>Professionnel:</Text>
        <Text style={[styles.text, { color: theme.textColor }]}>{item.professionnel.nom}</Text>
        <Text style={[styles.text, { color: theme.textColor }]}>{item.professionnel.specialite}</Text>
      </View>
      
      <View style={styles.hospitalInfo}>
        <Text style={[styles.label, { color: theme.textColor }]}>Hôpital:</Text>
        <Text style={[styles.text, { color: theme.textColor }]}>{item.professionnel.hopital.nom}</Text>
        <Text style={[styles.text, { color: theme.textColor }]}>{item.professionnel.hopital.adresse}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <ActivityIndicator size="large" color={theme.primaryColor} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <Text style={[styles.errorText, { color: theme.errorColor }]}>{error}</Text>
        <Pressable
          style={[styles.retryButton, { backgroundColor: theme.primaryColor }]}
          onPress={fetchData} // Utilisez directement fetchData ici
        >
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <FlatList
        data={rendezVous}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: theme.textColor }]}>
            Aucun rendez-vous prévu
          </Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    borderRadius: 5,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  date: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statut: {
    fontSize: 16,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  professionalInfo: {
    marginBottom: 12,
  },
  hospitalInfo: {
    marginBottom: 8,
  },
  label: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  text: {
    fontSize: 14,
    marginBottom: 4,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  errorText: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 16,
  },
  retryButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default RendezVousScreen;