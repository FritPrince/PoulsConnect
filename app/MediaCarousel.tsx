import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  Dimensions,
  Image,
  FlatList,
  TouchableOpacity,
  Animated
} from 'react-native';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../components/ThemeContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import api from '../types/api';

interface Media {
  id: number;
  titre: string;
  type: string;
  url: string;
  extension: string;
  taille: string;
  description: string;
  date_publication: string;
  created_at: string;
}

const MediaCarousel = () => {
  const { theme } = useTheme();
  const [medias, setMedias] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  
  const { width: screenWidth } = Dimensions.get('window');
  const ITEM_WIDTH = screenWidth * 0.8;
  const ITEM_MARGIN = 10;
  const ITEM_TOTAL_WIDTH = ITEM_WIDTH + ITEM_MARGIN * 2;

  useEffect(() => {
    fetchMedias();
  }, []);

  const fetchMedias = async () => {
    try {
      setLoading(true);
      const response = await api.get('/patient/medias');
      
      if (response.data.data) {
        setMedias(response.data.data);
        setError(null);
      } else {
        setError('Aucun média disponible');
      }
    } catch (err) {
      console.error('Erreur:', err);
      setError('Impossible de charger les médias');
    } finally {
      setLoading(false);
    }
  };

  const renderMediaItem = ({ item, index }: { item: Media, index: number }) => {
    const inputRange = [
      (index - 1) * ITEM_TOTAL_WIDTH,
      index * ITEM_TOTAL_WIDTH,
      (index + 1) * ITEM_TOTAL_WIDTH,
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.7, 1, 0.7],
      extrapolate: 'clamp',
    });

    const formattedDate = format(new Date(item.date_publication), 'dd MMM yyyy', { locale: fr });
    
    return (
      <Animated.View style={[
        styles.carouselItem, 
        { 
          backgroundColor: theme.cardBackground,
          width: ITEM_WIDTH,
          marginHorizontal: ITEM_MARGIN,
          transform: [{ scale }],
          opacity
        }
      ]}>
        {/* En-tête avec titre et type */}
        <View style={styles.itemHeader}>
          <Text style={[styles.itemTitle, { color: theme.primaryColor }]}>
            {item.titre}
          </Text>
          <View style={[styles.typeBadge, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.typeText, { color: theme.primaryColor }]}>
              {item.type.toUpperCase()}
            </Text>
          </View>
        </View>
        
        {/* Contenu selon le type de média */}
        {renderMediaContent(item)}
        
        {/* Description et date */}
        <View style={styles.itemFooter}>
          {item.description && (
            <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
              {item.description}
            </Text>
          )}
          <Text style={[styles.itemDate, { color: theme.textSecondary }]}>
            Publié le {formattedDate}
          </Text>
        </View>
      </Animated.View>
    );
  };

  const renderMediaContent = (item: Media) => {
    switch(item.type.toLowerCase()) {
      case 'image':
        return (
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: item.url }} 
              style={styles.mediaImage}
              resizeMode="contain"
            />
          </View>
        );
      case 'pdf':
        return (
          <View style={styles.documentContainer}>
            <FontAwesome name="file-pdf-o" size={60} color={theme.errorColor} />
            <Text style={[styles.documentText, { color: theme.textColor }]}>
              {item.taille} • {item.extension.toUpperCase()}
            </Text>
          </View>
        );
      case 'video':
        return (
          <View style={styles.videoContainer}>
            <FontAwesome name="play-circle" size={60} color={theme.primaryColor} />
            <Text style={[styles.videoText, { color: theme.textColor }]}>
              Cliquez pour lire la vidéo
            </Text>
          </View>
        );
      default:
        return (
          <View style={styles.defaultContainer}>
            <MaterialIcons name="insert-drive-file" size={60} color={theme.textSecondary} />
            <Text style={[styles.defaultText, { color: theme.textColor }]}>
              Fichier {item.extension.toUpperCase()}
            </Text>
          </View>
        );
    }
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } }}],
    {
      useNativeDriver: false,
      listener: (event) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / ITEM_TOTAL_WIDTH);
        setActiveIndex(index);
      }
    }
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundColor }]}>
        <ActivityIndicator size="large" color={theme.primaryColor} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.backgroundColor }]}>
        <MaterialIcons name="error-outline" size={40} color={theme.errorColor} />
        <Text style={[styles.errorText, { color: theme.errorColor }]}>{error}</Text>
      </View>
    );
  }

  if (medias.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.backgroundColor }]}>
        <MaterialIcons name="collections" size={50} color={theme.textSecondary} />
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
          Aucun média disponible
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>
      </Text>
      
      <FlatList
        data={medias}
        renderItem={renderMediaItem}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_TOTAL_WIDTH}
        decelerationRate="fast"
        contentContainerStyle={styles.carouselContainer}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      />
      
      <View style={styles.pagination}>
        {medias.map((_, index) => (
          <TouchableOpacity 
            key={index}
            onPress={() => {
              flatListRef.current?.scrollToIndex({
                index,
                animated: true,
                viewPosition: 0.5
              });
            }}
          >
            <View 
              style={[
                styles.paginationDot,
                { 
                  backgroundColor: index === activeIndex ? theme.primaryColor : theme.textSecondary,
                  opacity: index === activeIndex ? 1 : 0.5
                }
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  carouselContainer: {
    paddingHorizontal: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 20,
    marginBottom: 15,
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
  },
  carouselItem: {
    borderRadius: 12,
    padding: 15,
    height: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  typeBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  mediaImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  documentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  documentText: {
    marginTop: 10,
    fontSize: 14,
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  videoText: {
    marginTop: 10,
    fontSize: 14,
  },
  defaultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  defaultText: {
    marginTop: 10,
    fontSize: 14,
  },
  itemFooter: {
    marginTop: 10,
  },
  itemDescription: {
    fontSize: 14,
    marginBottom: 5,
  },
  itemDate: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 5,
  },
});

export default MediaCarousel;