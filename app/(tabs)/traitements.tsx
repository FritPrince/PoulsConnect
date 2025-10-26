import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity,
  ScrollView,
  RefreshControl 
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import api from '../../types/api';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../../components/ThemeContext';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import MediaCarousel from '../MediaCarousel'; // Chemin relatif correct

interface Traitement {
  id: number;
  medicament: string;
  posologie: string;
  date_debut: string;
  date_fin: string;
  is_active: boolean;
  jours_restants: number;
}

interface TodayMedication {
  medicament: string;
  posologie: string;
  heure_rappel: string[];
}

const TraitementsScreen = () => {
  const { token } = useAuth();
  const { theme } = useTheme();
  const [traitements, setTraitements] = useState<Traitement[]>([]);
  const [todayMedications, setTodayMedications] = useState<TodayMedication[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<boolean | null>(null);

  useEffect(() => {
    fetchTraitements();
  }, [activeFilter]);

  const fetchTraitements = async () => {
    try {
      setLoading(true);
      const params = activeFilter !== null ? { active: activeFilter } : {};
      const response = await api.get('/patient/traitements', { params });
      
      setTraitements(response.data.data);
      setTodayMedications(response.data.today_medications);
      setError(null);
    } catch (err) {
      console.error('Erreur:', err);
      setError('Impossible de charger les traitements');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTraitements();
  };

  const renderMedicationCard = ({ item }: { item: TodayMedication }) => (
    <View style={[styles.medicationCard, { backgroundColor: theme.cardBackground }]}>
      <View style={styles.medicationHeader}>
        <FontAwesome5 name="pills" size={20} color={theme.primaryColor} />
        <Text style={[styles.medicationName, { color: theme.primaryColor }]}>
          {item.medicament}
        </Text>
      </View>
      <Text style={[styles.medicationDosage, { color: theme.textSecondary }]}>
        {item.posologie}
      </Text>
      
      <View style={styles.reminderSection}>
        <Text style={[styles.reminderTitle, { color: theme.textColor }]}>
          Rappels aujourd'hui
        </Text>
        <View style={styles.reminderTimes}>
          {item.heure_rappel.map((time, index) => (
            <View key={index} style={[styles.reminderBadge, { backgroundColor: theme.primaryLight }]}>
              <MaterialIcons name="notifications" size={16} color={theme.primaryColor} />
              <Text style={[styles.reminderTime, { color: theme.primaryColor }]}>
                {time}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  const renderTreatmentItem = ({ item }: { item: Traitement }) => {
    const startDate = format(parseISO(item.date_debut), 'dd MMM yyyy', { locale: fr });
    const endDate = format(parseISO(item.date_fin), 'dd MMM yyyy', { locale: fr });
    
    return (
      <View style={[styles.treatmentCard, { backgroundColor: theme.cardBackground }]}>
        <View style={styles.treatmentHeader}>
          <Text style={[styles.treatmentName, { color: theme.textColor }]}>
            {item.medicament}
          </Text>
          <View style={[
            styles.statusBadge, 
            { 
              backgroundColor: item.is_active ? theme.successLight : theme.secondaryLight,
              borderColor: item.is_active ? theme.successColor : theme.secondaryColor
            }
          ]}>
            <Text style={[
              styles.statusText, 
              { color: item.is_active ? theme.successColor : theme.secondaryColor }
            ]}>
              {item.is_active ? 'Actif' : 'Terminé'}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.treatmentDosage, { color: theme.textSecondary }]}>
          {item.posologie}
        </Text>
        
        <View style={styles.treatmentDates}>
          <View style={styles.dateRow}>
            <MaterialIcons name="play-circle-outline" size={18} color={theme.textColor} />
            <Text style={[styles.dateText, { color: theme.textColor }]}>
              Début: {startDate}
            </Text>
          </View>
          
          <View style={styles.dateRow}>
            <MaterialIcons name="stop-circle-outline" size={18} color={theme.textColor} />
            <Text style={[styles.dateText, { color: theme.textColor }]}>
              Fin: {endDate}
            </Text>
          </View>
        </View>
        
        {item.is_active && (
          <View style={styles.daysLeftContainer}>
            <Text style={[styles.daysLeftText, { color: theme.primaryColor }]}>
              {item.jours_restants} jours restants
            </Text>
            <View style={[styles.progressBar, { backgroundColor: theme.primaryLight }]}>
              <View style={[
                styles.progressFill, 
                { 
                  width: `${Math.min(100, 100 - (item.jours_restants / 30) * 100)}%`,
                  backgroundColor: theme.primaryColor
                }
              ]} />
            </View>
          </View>
        )}
      </View>
    );
  };

  const FilterButton = ({ label, active, onPress }: { label: string, active: boolean, onPress: () => void }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        active && { backgroundColor: theme.primaryColor }
      ]}
      onPress={onPress}
    >
      <Text style={[
        styles.filterButtonText,
        active && { color: 'white' }
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  if (loading && !traitements.length) {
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
          onPress={fetchTraitements}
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
      {/* Today's Medications Section */}
      {todayMedications.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>
              À prendre aujourd'hui
            </Text>
            <View style={[styles.sectionIcon, { backgroundColor: theme.primaryLight }]}>
              <FontAwesome5 name="calendar-day" size={16} color={theme.primaryColor} />
            </View>
          </View>
          <FlatList
            horizontal
            data={todayMedications}
            renderItem={renderMedicationCard}
            keyExtractor={(_, index) => index.toString()}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.medicationList}
          />
        </View>
      )}

       <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>
        Mes Documents Médicaux
      </Text>
      <MediaCarousel />
    </View>
      
      {/* Filters */}
      <View style={styles.filterContainer}>
        <FilterButton 
          label="Tous" 
          active={activeFilter === null} 
          onPress={() => setActiveFilter(null)} 
        />
        <FilterButton 
          label="Actifs" 
          active={activeFilter === true} 
          onPress={() => setActiveFilter(true)} 
        />
        <FilterButton 
          label="Terminés" 
          active={activeFilter === false} 
          onPress={() => setActiveFilter(false)} 
        />
      </View>
      
      {/* Treatments List */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>
            Mes traitements
          </Text>
          <Text style={[styles.sectionCount, { color: theme.textSecondary }]}>
            {traitements.length} {traitements.length > 1 ? 'traitements' : 'traitement'}
          </Text>
        </View>
        
        {traitements.length > 0 ? (
          <FlatList
            scrollEnabled={false}
            data={traitements}
            renderItem={renderTreatmentItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.treatmentList}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="medication" size={40} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Aucun traitement trouvé
            </Text>
          </View>
        )}
      </View>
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
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  sectionCount: {
    fontSize: 14,
  },
  sectionIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  medicationList: {
    paddingBottom: 8,
  },
  medicationCard: {
    width: 220,
    borderRadius: 5,
    padding: 16,
    marginRight: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medicationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  medicationDosage: {
    fontSize: 14,
    marginBottom: 12,
  },
  reminderSection: {
    marginTop: 8,
  },
  reminderTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
  },
  reminderTimes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  reminderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  reminderTime: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  treatmentList: {
    paddingBottom: 16,
  },
  treatmentCard: {
    borderRadius: 5,
    padding: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 1,
  },
  treatmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  treatmentName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  treatmentDosage: {
    fontSize: 14,
    marginBottom: 12,
  },
  treatmentDates: {
    marginVertical: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dateText: {
    marginLeft: 8,
    fontSize: 14,
  },
  daysLeftContainer: {
    marginTop: 12,
  },
  daysLeftText: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 4,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
  },
});

export default TraitementsScreen;