import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  Linking,
  Image,
  Dimensions,
  Animated,
  FlatList,
  TouchableOpacity
} from 'react-native';
import { Link } from 'expo-router';
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
  FontAwesome,
  MaterialIcons
} from '@expo/vector-icons';
import { useTheme } from '../../components/ThemeContext';
import StatusCard from '../../components/StatusCard';
import AlertCard from '../../components/AlertCard';
import ProfessionalCard from '../../components/ProfessionalCard';
import AppointmentCard from '../../components/AppointmentCard';
import { ImageBackground } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'react-native';
import { useAuth } from '@/hooks/useAuth';

const { width: screenWidth } = Dimensions.get('window');

// Données simulées améliorées
const mockData = {
  heartRate: 72,
  oxygen: 98,
  movement: 'Normal',
  position: 'Debout',
  battery: 85,
  lastAlert: 'Aucune alerte récente',
  alerts: [
    {
      id: 1,
      type: 'critical',
      message: 'Pouls élevé: 128 bpm',
      time: '10:45',
      read: false,
      threshold: 120,
      currentValue: 128
    },
    {
      id: 2,
      type: 'warning',
      message: 'Position de labour détectée',
      time: '09:30',
      read: true,
      threshold: null,
      currentValue: null
    },
  ],
  professionals: [
    {
      id: 1,
      name: 'Dr. Sophie Martin',
      specialty: 'Cardiologue',
      phone: '+33123456789',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
    },
    {
      id: 2,
      name: 'Dr. Jean Dupont',
      specialty: 'Pneumologue',
      phone: '+33987654321',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
      id: 3,
      name: 'Dr. Marie Leroy',
      specialty: 'Gériatre',
      phone: '+33112233445',
      avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
    }
  ],
  appointments: [
    {
      id: 1,
      date: '15/06/2023',
      time: '14:30',
      professional: 'Dr. Sophie Martin',
      location: 'Cabinet Médical Principal'
    }
  ],
  recommendations: [
    {
      id: 1,
      title: 'Exercices respiratoires',
      type: 'video',
      duration: '5 min',
      category: 'Respiration'
    },
    {
      id: 2,
      title: 'Marche quotidienne',
      type: 'article',
      duration: '10 min',
      category: 'Activité physique'
    },
    {
      id: 3,
      title: 'Méditation guidée',
      type: 'audio',
      duration: '15 min',
      category: 'Relaxation'
    },
    {
      id: 4,
      title: 'Alimentation équilibrée',
      type: 'article',
      duration: '8 min',
      category: 'Nutrition'
    }
  ],
  healthTips: [
    {
      id: 1,
      title: 'Maintenir une bonne hydratation',
      description: 'Boire au moins 1,5L d\'eau par jour',
      icon: 'water'
    },
    {
      id: 2,
      title: 'Respecter son sommeil',
      description: '7 à 8 heures de sommeil recommandées',
      icon: 'sleep'
    },
    {
      id: 3,
      title: 'Activité physique régulière',
      description: '30 minutes de marche par jour',
      icon: 'walk'
    }
  ]
};



export default function HomeScreen() {
  const { theme } = useTheme();
  const [data, setData] = useState({
    heartRate: -999,
    oxygen: -999,
    movement: 'Inconnu',
    position: 'Inconnu',
    battery: 0,
    sensorState: 'OFF',
    mpuState: 'OFF',
    lastAlert: 'Aucune alerte récente',
    alerts: [],
    professionals: mockData.professionals,
    appointments: []
  });
  const [isConnected, setIsConnected] = useState(false);
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const carouselRef = useRef(null);
  const { logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        { 
          text: 'Se déconnecter', 
          onPress: async () => {
            await logout();
            // Redirection gérée par votre RootLayout automatiquement
             if (success) {
              router.replace('/login'); // Redirection vers l'écran de login
            }
          }
        }
      ]
    );
  };
  // Correction :
const emergencyPhone = data.professionals?.length > 0 
  ? data.professionals[0].phone 
  : '112'; // Numéro d'urgence par défaut

  const checkThresholds = (newData) => {
    const newAlerts = data.alerts ? [...data.alerts] : [];

    if (newData.heartRate > 120) {
      newAlerts.unshift({
        id: Date.now(),
        type: 'critical',
        message: `Pouls critique: ${newData.heartRate} bpm`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
        threshold: 120,
        currentValue: newData.heartRate
      });

      if (newData.heartRate > 140) {
        Alert.alert(
          'Alerte Critique',
          `Pouls dangereusement élevé (${newData.heartRate} bpm). Appel d'urgence en cours...`,
          [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Appeler le médecin',
              onPress: () => Linking.openURL(`tel:${emergencyPhone}`)
            }
          ]
        );
      }
    }

    if (newData.oxygen < 90) {
      newAlerts.unshift({
        id: Date.now(),
        type: 'critical',
        message: `Oxygénation faible: ${newData.oxygen}%`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
        threshold: 90,
        currentValue: newData.oxygen
      });
    }

    return newAlerts.slice(0, 5);
  };

   const fetchData = async () => {
    try {
      // Vérifier l'état du capteur
      const sensorRes = await fetch('http://192.168.10.4/SENSOR-STATE');
      const sensorState = await sensorRes.text();
      
      // Vérifier l'état du MPU
      const mpuRes = await fetch('http://192.168.10.4/MPU-STATE');
      const mpuState = await mpuRes.text();
      
      // Récupérer les données MAX-READ (SPO2 et rythme cardiaque)
      const maxRes = await fetch('http://192.168.10.4/MAX-READ');
      const maxData = await maxRes.json();
      
      // Récupérer les données MPU (accéléromètre)
      const mpuDataRes = await fetch('http://192.168.10.4/MPU-READ');
      const mpuData = await mpuDataRes.json();
      
      // Déterminer la position
      let position = 'Inconnu';
      if (mpuData.ACCEL_Z > 8) position = 'Debout';
      else if (mpuData.ACCEL_Z < 5) position = 'Penchée';
      
      const newData = {
        heartRate: maxData.VALID_HEART_RATE ? maxData.HEART_RATE : -999,
        oxygen: maxData.VALID_SPO2 ? maxData.SPO2 : -999,
        movement: mpuState === 'ON' ? 'Actif' : 'Inactif',
        position,
        battery: 85, // Valeur simulée
        sensorState,
        mpuState,
        professionals: data.professionals, // Conserve les professionnels existants
      appointments: data.appointments,
        lastAlert: data.lastAlert,
        alerts: checkThresholds({
          heartRate: maxData.VALID_HEART_RATE ? maxData.HEART_RATE : -999,
          oxygen: maxData.VALID_SPO2 ? maxData.SPO2 : -999
        }),
      };
      
      setData(newData);
      setIsConnected(true);
    } catch (error) {
      console.error('Erreur de connexion:', error);
      setIsConnected(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchData, 5000);
    fetchData();
    
    return () => clearInterval(interval);
  }, []);

  const renderCarouselItem = ({ item }) => {
    return (
      <View style={styles.carouselItem}>
        <View style={styles.carouselContent}>
          <MaterialCommunityIcons
            name={item.icon}
            size={48}
            color={theme.primaryColor}
            style={styles.carouselIcon}
          />
          <Text style={[styles.carouselTitle, { color: theme.textColor }]}>
            {item.title}
          </Text>
          <Text style={[styles.carouselDescription, { color: theme.textSecondary }]}>
            {item.description}
          </Text>
        </View>
      </View>
    );
  };

  const renderRecommendationItem = ({ item }) => {
    const getIcon = () => {
      switch (item.type) {
        case 'video': return <FontAwesome name="video-camera" size={20} color={theme.primaryColor} />;
        case 'article': return <MaterialIcons name="article" size={20} color={theme.primaryColor} />;
        case 'audio': return <FontAwesome name="headphones" size={20} color={theme.primaryColor} />;
        default: return <MaterialIcons name="info" size={20} color={theme.primaryColor} />;
      }
    };

    return (
      <View style={[styles.recommendationCard, { backgroundColor: theme.cardBackground }]}>
        <View style={styles.recommendationIcon}>
          {getIcon()}
        </View>
        <View style={styles.recommendationContent}>
          <Text style={[styles.recommendationTitle, { color: theme.textColor }]}>
            {item.title}
          </Text>
          <View style={styles.recommendationMeta}>
            <Text style={[styles.recommendationCategory, { color: theme.primaryColor }]}>
              {item.category}
            </Text>
            <Text style={[styles.recommendationDuration, { color: theme.textSecondary }]}>
              {item.duration}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.backgroundColor }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* En-tête amélioré */}
        <View style={styles.header}>
          <StatusBar hidden/>
          <View style={styles.headerContent}>
            <View style={[styles.logoContainer, { backgroundColor: theme.primaryLight }]}>
              <MaterialCommunityIcons
                name="heart-pulse"
                size={28}
                color={theme.primaryColor}
              />
            </View>
            <View>
              <Text style={[styles.appTitle, { color: theme.textColor }]}>
                PoulsConnect
              </Text>
              <Text style={[styles.appSubtitle, { color: theme.textSecondary }]}>
                Surveillance médicale
              </Text>
            </View>
          </View>
          <View style={[
            styles.connectionBadge,
            {
              backgroundColor: isConnected ? theme.success : theme.error,
              borderColor: isConnected ? theme.successDark : theme.errorDark
            }
          ]}>
            <Ionicons
              name={isConnected ? 'wifi' : 'wifi-sharp'}
              size={14}
              color="green"
            />
            <Text style={styles.connectionText}>
              {isConnected ? 'On' : 'Off'}
            </Text>
          </View>

           {isAuthenticated && (
              <TouchableOpacity 
                onPress={handleLogout}
                style={[
                  styles.logoutButton, 
                  { backgroundColor: theme.cardBackground }
                ]}
              >
                <MaterialIcons 
                  name="logout" 
                  size={20} 
                  color={theme.error} 
                />
              </TouchableOpacity>
            )}
        </View>

        <View style={styles.carouselItem}>
          <ImageBackground
            source={require('../../assets/health-background.jpg')} // Chemin vers votre image
            style={[styles.carouselBackground, { borderRadius: 70 }]}
            resizeMode="cover"
          >
            <BlurView
              intensity={80}
              tint={theme.dark ? 'dark' : 'light'}
              style={[styles.blurView, , { borderRadius: 70 }]}
            >
              {/* Carrousel de conseils santé */}
              <View style={styles.carouselContainer}>

                <FlatList
                  data={mockData.healthTips}
                  renderItem={renderCarouselItem}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.id.toString()}
                  onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                  )}
                  ref={carouselRef}
                />
                <View style={styles.carouselIndicators}>
                  {mockData.healthTips.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.carouselIndicator,
                        currentCarouselIndex === index && styles.carouselIndicatorActive,
                        currentCarouselIndex === index && { backgroundColor: theme.primaryColor }
                      ]}
                    />
                  ))}

                </View>


              </View>

            </BlurView>
          </ImageBackground>
        </View>


        {/* Grille des indicateurs de santé */}
        <View style={styles.metricsGrid}>
          <StatusCard
            icon="heart-outline" size={24} color="#FF5252"
            value={data.heartRate !== -999 ? `${data.heartRate} bpm` : '--'}
            label="Rythme cardiaque"
            variant={data.heartRate > 100 ? 'warning' : data.heartRate < 60 ? 'alert' : 'normal'}
          />
          <StatusCard
            icon="water" size={22} color="#2196F3"
            value={data.oxygen !== -999 ? `${data.oxygen}%` : '--'}
            label="Oxygénation"
            variant={data.oxygen < 92 ? 'alert' : 'normal'}
          />
          <StatusCard
            icon="walk" size={22} color="#4CAF50"
            value={data.movement}
            label="Activité"
          />
          <StatusCard
            icon="bed-outline" size={22} color="#FF9800"
            value={data.position}
            label="Position"
          />
        </View>

        {/* Batterie et état des capteurs */}
        <View style={[styles.deviceStatus, { backgroundColor: 'white' }]}>
          <Text style={[styles.deviceStatusTitle, { color: theme.textColor }]}>
            État du dispositif
          </Text>
          <View style={styles.deviceStatusRow}>
            <View style={styles.deviceStatusItem}>
              <Ionicons
                name={data.battery > 20 ? 'battery-half' : 'battery-dead'}
                size={20}
                color={data.battery > 20 ? '#8BC34A' : '#F44336'}
              />
              <Text style={[styles.deviceStatusText, { color: theme.textColor }]}>
                {data.battery}%
              </Text>
            </View>
            <View style={styles.deviceStatusItem}>
              <MaterialCommunityIcons
                name="heart-pulse"
                size={20}
                color={data.sensorState === 'ON' ? '#4CAF50' : '#F44336'}
              />
              <Text style={[styles.deviceStatusText, { color: theme.textColor }]}>
                Capteur {data.sensorState === 'ON' ? 'actif' : 'inactif'}
              </Text>
            </View>
            <View style={styles.deviceStatusItem}>
              <MaterialCommunityIcons
                name="axis-arrow"
                size={20}
                color={data.mpuState === 'ON' ? '#4CAF50' : '#F44336'}
              />
              <Text style={[styles.deviceStatusText, { color: theme.textColor }]}>
                MPU {data.mpuState === 'ON' ? 'active' : 'inactive'}
              </Text>
            </View>
          </View>
        </View>

        {/* Section Alertes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>
              Alertes Récentes
            </Text>
            <Link href="/alerts" style={styles.seeAllLink}>
              <Text style={{ color: theme.primaryColor }}>Voir tout</Text>
            </Link>
          </View>

          {data.alerts.length > 0 ? (
            data.alerts.slice(0, 2).map(alert => (
              <AlertCard
                key={alert.id}
                type={alert.type}
                title={alert.message}
                time={alert.time}
                read={alert.read}
                threshold={alert.threshold}
                currentValue={alert.currentValue}
                onPress={() => {
                  if (alert.type === 'critical') {
                    Alert.alert(
                      'Alerte Médicale',
                      `Valeur critique détectée: ${alert.currentValue} (seuil: ${alert.threshold})`,
                      [
                        { text: 'OK', style: 'default' },
                        {
                          text: 'Appeler un médecin',
                          onPress: () => Linking.openURL(`tel:${mockData.professionals[0].phone}`)
                        }
                      ]
                    );
                  }
                }}
              />
            ))
          ) : (
            <View style={[styles.emptyState, { backgroundColor: theme.cardBackground }]}>
              <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
              <Text style={[styles.emptyStateText, { color: theme.textColor }]}>
                Aucune alerte récente
              </Text>
            </View>
          )}
        </View>

        {/* Section Recommandations */}
        <View style={[styles.section, {backgroundColor: 'white'} ]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>
              Recommandations pour vous
            </Text>
            <Link href="/recommendations" style={styles.seeAllLink}>
              <Text style={{ color: theme.primaryColor }}>Voir tout</Text>
            </Link>
          </View>

          <FlatList
            data={mockData.recommendations}
            renderItem={renderRecommendationItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recommendationsList}
            keyExtractor={(item) => item.id.toString()}
          />
        </View>

        {/* Section Professionnels de Santé */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>
              Votre Équipe Médicale
            </Text>
            <Link href="/professionals" style={styles.seeAllLink}>
              <Text style={{ color: theme.primaryColor }}>Voir tout</Text>
            </Link>
          </View>

          <FlatList
            data={data.professionals || []}
            renderItem={({ item }) => (
              <ProfessionalCard
                key={item.id}
                name={item.name}
                specialty={item.specialty}
                avatar={item.avatar}
                onCall={() => Linking.openURL(`tel:${item.phone}`)}
              />
            )}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.professionalsList}
            keyExtractor={(item) => item.id.toString()}
          />
        </View>

        {/* Section Rendez-vous */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>
              Prochains Rendez-vous
            </Text>
            <Link href="/appointments" style={styles.seeAllLink}>
              <Text style={{ color: theme.primaryColor }}>Voir tout</Text>
            </Link>
          </View>

          {data.appointments.length > 0 ? (
            data.appointments.map(appointment => (
              <AppointmentCard
                key={appointment.id}
                date={appointment.date}
                time={appointment.time}
                professional={appointment.professional}
                location={appointment.location}
              />
            ))
          ) : (
            <View style={[styles.emptyState, { backgroundColor: theme.cardBackground }]}>
              <Ionicons name="calendar" size={32} color={theme.primaryColor} />
              <Text style={[styles.emptyStateText, { color: theme.textColor }]}>
                Aucun rendez-vous prévu
              </Text>
            </View>
          )}
        </View>

        {/* Bouton d'urgence flottant */}
        <Pressable
          style={({ pressed }) => [
            styles.emergencyButton,
            {
              backgroundColor: pressed ? theme.errorDark : theme.error,
              shadowColor: theme.error,
            }
          ]}
          onPress={() => Alert.alert(
            'Alerte Urgence',
            'Voulez-vous déclencher une alerte médicale urgente ?',
            [
              { text: 'Annuler', style: 'cancel' },
              {
                text: 'Appeler les secours',
                onPress: () => Linking.openURL('tel:15')
              },
              {
                text: 'Contacter mon médecin',
                onPress: () => Linking.openURL(`tel:${mockData.professionals[0].phone}`)
              }
            ]
          )}
        >
          <Ionicons name="alert-circle" size={28} color="white" />
          <Text style={styles.emergencyText}>URGENCE MÉDICALE</Text>
        </Pressable>
      </View>
    </ScrollView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  appSubtitle: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 2,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    color: 'green',
  },
  connectionText: {
    color: 'green',
    fontSize: 12,
    fontWeight: '600',
  },
  carouselBackground: {
    flex: 1,
  },
  blurView: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',

  },
  carouselContainer: {
    height: 160,
    marginBottom: 24,
    borderRadius: 50,
  },
  carouselItem: {
    width: screenWidth - 40,
    height: 200,
    borderRadius: 20,
    marginRight: 10,
    overflow: 'hidden',
  },
  carouselContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  carouselIcon: {
    marginBottom: 12,
  },
  carouselTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: 'white',
  },
  carouselDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  carouselIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  carouselIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
  },
  carouselIndicatorActive: {
    width: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  deviceStatus: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  deviceStatusTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  deviceStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  deviceStatusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deviceStatusText: {
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  seeAllLink: {
    paddingVertical: 4,
  },
  emptyState: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyStateText: {
    fontSize: 15,
    textAlign: 'center',
  },
  recommendationsList: {
    gap: 12,
    paddingRight: 20,
  },
  recommendationCard: {
    width: 160,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  recommendationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 111, 165, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  recommendationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recommendationCategory: {
    fontSize: 12,
    fontWeight: '500',
  },
  recommendationDuration: {
    fontSize: 12,
  },
  professionalsList: {
    gap: 12,
    paddingRight: 20,
  },
  emergencyButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  emergencyText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});