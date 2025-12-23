import React from 'react';
import { View, Text, Image, FlatList, StyleSheet, TouchableOpacity } from 'react-native';

export interface ItemData {
  id: string;
  title: string;
  description: string;
  image: string;
  color: string;
  location: string;
  duration: string;
  price: string;
}

const DATA: ItemData[] = [
  {
    id: '1',
    title: 'Caribbean Cruise',
    description: 'Sail through crystal clear waters and tropical islands',
    location: 'Caribbean Sea',
    duration: '7 Days / 6 Nights',
    price: '$1,899',
    image: 'https://images.unsplash.com/photo-1568430462989-44163eb1752f?w=800',
    color: '#4A90E2',
  },
  {
    id: '2',
    title: 'Mediterranean Voyage',
    description: 'Explore historic ports and stunning coastlines',
    location: 'Mediterranean Sea',
    duration: '10 Days / 9 Nights',
    price: '$3,299',
    image: 'https://images.unsplash.com/photo-1583037189850-1921ae7c6c22?w=800',
    color: '#50C878',
  },
  {
    id: '3',
    title: 'Alaskan Adventure',
    description: 'Witness glaciers and wildlife in pristine waters',
    location: 'Alaska Coast',
    duration: '8 Days / 7 Nights',
    price: '$2,499',
    image: 'https://images.unsplash.com/photo-1589519160732-57fc498494f8?w=800',
    color: '#E94B3C',
  },
  {
    id: '4',
    title: 'Pacific Paradise',
    description: 'Island hopping through the South Pacific',
    location: 'Tahiti & Bora Bora',
    duration: '12 Days / 11 Nights',
    price: '$4,299',
    image: 'https://images.unsplash.com/photo-1581922814484-00f3a1e3c1f2?w=800',
    color: '#F5A623',
  },
  {
    id: '5',
    title: 'Norwegian Fjords',
    description: 'Discover dramatic landscapes and scenic beauty',
    location: 'Norway',
    duration: '9 Days / 8 Nights',
    price: '$2,899',
    image: 'https://images.unsplash.com/photo-1617575521317-d2974f3b56d2?w=800',
    color: '#2ECC71',
  },
];

export function ExploreList({ onBook }: { onBook?: (item: ItemData) => void }) {
  const renderItem = ({ item }: { item: ItemData }) => (
    <View style={styles.verticalCard}>
      <Image source={{ uri: item.image }} style={styles.verticalImage} />
      <View style={styles.verticalContent}>
        <Text style={styles.verticalTitle}>{item.title}</Text>
        <Text style={styles.verticalDescription}>{item.description}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.verticalText}>📍 {item.location}</Text>
          <Text style={styles.verticalText}>⏱️ {item.duration}</Text>
        </View>
        <View style={styles.footerRow}>
          <Text style={styles.verticalPrice}>{item.price}</Text>
          <TouchableOpacity 
            style={styles.bookButton}
            onPress={() => onBook?.(item)}
          >
            <Text style={styles.bookButtonText}>Book</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <FlatList
      data={DATA}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.verticalListContainer}
    />
  );
}

const styles = StyleSheet.create({
  verticalListContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  verticalCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  verticalImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  verticalContent: {
    padding: 16,
  },
  verticalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 6,
  },
  verticalDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
    lineHeight: 18,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  verticalText: {
    fontSize: 12,
    color: '#999',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  verticalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#C55416',
  },
  bookButton: {
    backgroundColor: '#C55416',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default ExploreList;
