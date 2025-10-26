import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Image
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import api from '../../types/api';
import { MaterialIcons, FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../../components/ThemeContext';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Professionnel {
  id: number;
  nom: string;
  email: string;
  specialite: string;
  hopital: string | null;
  disponible: boolean;
  date_association: string;
}

const ProfessionnelsScreen = () => {
  const { token } = useAuth();
  const { theme } = useTheme();
  const [professionnels, setProfessionnels] = useState<Professionnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProfessionnels();
  }, []);

  const fetchProfessionnels = async () => {
    try {
      setLoading(true);
      const response = await api.get('/patient/professionnels');
      
      if (response.data.success) {
        setProfessionnels(response.data.data);
        setError(null);
      } else {
        setError(response.data.message || 'Erreur inconnue');
      }
    } catch (err) {
      console.error('Erreur:', err);
      setError('Impossible de charger les professionnels');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfessionnels();
  };

  const getSpecialtyIcon = (specialite: string) => {
    switch(specialite.toLowerCase()) {
      case 'médecin':
        return 'user-md';
      case 'infirmier':
        return 'user-nurse';
      case 'kinésithérapeute':
        return 'hands-helping';
      case 'pharmacien':
        return 'pills';
      default:
        return 'user-tie';
    }
  };

  const renderProfessionnelItem = ({ item }: { item: Professionnel }) => {
    const associationDate = format(parseISO(item.date_association), 'dd MMM yyyy', { locale: fr });
    
    return (
      <View style={[styles.proCard, { backgroundColor: theme.cardBackground }]}>
        <View style={styles.proHeader}>
          <View style={[styles.proAvatar, { backgroundColor: theme.primaryLight }]}>
            <FontAwesome5 
              name={getSpecialtyIcon(item.specialite)} 
              size={24} 
              color={theme.primaryColor} 
            />
          </View>
          
          <View style={styles.proInfo}>
            <Text style={[styles.proName, { color: theme.textColor }]}>
              {item.nom}
            </Text>
            <Text style={[styles.proSpecialty, { color: theme.primaryColor }]}>
              {item.specialite}
            </Text>
          </View>
          
          <View style={[
            styles.proStatus, 
            { 
              backgroundColor: item.disponible ? theme.successLight : theme.secondaryLight,
              borderColor: item.disponible ? theme.successColor : theme.secondaryColor
            }
          ]}>
            <Text style={[
              styles.proStatusText, 
              { color: item.disponible ? theme.successColor : theme.secondaryColor }
            ]}>
              {item.disponible ? 'Disponible' : 'Indisponible'}
            </Text>
          </View>
        </View>
        
        <View style={styles.proDetails}>
          <View style={styles.detailRow}>
            <MaterialIcons name="email" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {item.email}
            </Text>
          </View>
          
          {item.hopital && (
            <View style={styles.detailRow}>
              <FontAwesome name="hospital-o" size={16} color={theme.textSecondary} />
              <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                {item.hopital}
              </Text>
            </View>
          )}
          
          <View style={styles.detailRow}>
            <MaterialIcons name="date-range" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              Associé depuis {associationDate}
            </Text>
          </View>
        </View>
        
        <View style={styles.proActions}>
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.actionText, { color: theme.primaryColor }]}>
              Contacter
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.secondaryLight }]}>
            <Text style={[styles.actionText, { color: theme.secondaryColor }]}>
              Prendre RDV
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading && !professionnels.length) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundColor }]}>
        <ActivityIndicator size="large" color={theme.primaryColor} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.backgroundColor }]}>
        <MaterialIcons name="error-outline" size={50} color={theme.errorColor} />
        <Text style={[styles.errorText, { color: theme.errorColor }]}>{error}</Text>
        <TouchableOpacity 
          style={[styles.retryButton, { backgroundColor: theme.primaryColor }]}
          onPress={fetchProfessionnels}
        >
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundColor }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[theme.primaryColor]}
          tintColor={theme.primaryColor}
        />
      }
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.primaryColor }]}>
          Mes Professionnels
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {professionnels.length} professionnel{professionnels.length > 1 ? 's' : ''} suivis
        </Text>
      </View>
      
      {professionnels.length > 0 ? (
        <FlatList
          scrollEnabled={false}
          data={professionnels}
          renderItem={renderProfessionnelItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <FontAwesome5 name="user-md" size={40} color={theme.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Aucun professionnel associé
          </Text>
          <Text style={[styles.emptyHint, { color: theme.textSecondary }]}>
            Votre liste de professionnels apparaîtra ici
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  listContainer: {
    paddingBottom: 16,
  },
  proCard: {
    borderRadius: 5,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  proHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  proAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  proInfo: {
    flex: 1,
  },
  proName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  proSpecialty: {
    fontSize: 14,
    fontWeight: '500',
  },
  proStatus: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  proStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  proDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
  },
  proActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  emptyHint: {
    marginTop: 4,
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default ProfessionnelsScreen;