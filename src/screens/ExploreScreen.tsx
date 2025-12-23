import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StatusBar, StyleSheet, FlatList, Modal, Alert } from 'react-native';
import ReactNativeBrownfield from '@callstack/react-native-brownfield';
import ExploreList from '../components/ExploreList';
import type { ScreenProps } from './HomeScreen';
import type { ItemData } from '../components/ExploreList';
import { useAppContext } from '../context/AppContext';

export default function ExploreScreen(props: ScreenProps) {
  const [selectedItem, setSelectedItem] = useState<ItemData | null>(null);
  const { setBookingInfo, userName, setUserName } = useAppContext();

  // Alert.alert('ExploreScreen render - userName from context:', userName);
useEffect(() => {
  if (props.userName) {
    setUserName(props.userName);
  }
}, [props.userName, setUserName]);
  const handleBackPress = () => ReactNativeBrownfield.popToNative();

  const handleBook = (item: ItemData) => {
    setSelectedItem(item);
  };

  const closeModal = () => setSelectedItem(null);

  const confirmBooking = () => {
    if (selectedItem) {
      setBookingInfo({ cruiseId: selectedItem.id, cruiseTitle: selectedItem.title });
      Alert.alert('Success!', `${selectedItem?.title} has been booked!`, [
        { text: 'OK', onPress: closeModal },
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress} activeOpacity={0.7}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🧭 Explore</Text>
        <Text style={styles.headerSubtitle}>
          Welcome, {userName || 'Guest'}! Your next adventure awaits
        </Text>
      </View>
      <ExploreList onBook={handleBook} />

      <Modal
        visible={!!selectedItem}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedItem && (
              <>
                <Text style={styles.modalTitle}>Book Cruise</Text>
                <View style={styles.modalBody}>
                  <Text style={styles.modalLabel}>Cruise:</Text>
                  <Text style={styles.modalValue}>{selectedItem.title}</Text>
                  
                  <Text style={styles.modalLabel}>Location:</Text>
                  <Text style={styles.modalValue}>{selectedItem.location}</Text>
                  
                  <Text style={styles.modalLabel}>Duration:</Text>
                  <Text style={styles.modalValue}>{selectedItem.duration}</Text>
                  
                  <Text style={styles.modalLabel}>Price:</Text>
                  <Text style={styles.modalPrice}>{selectedItem.price}</Text>
                </View>
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={styles.cancelButton}
                    onPress={closeModal}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.confirmButton}
                    onPress={confirmBooking}
                  >
                    <Text style={styles.confirmButtonText}>Confirm Booking</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, backgroundColor: '#1A1A2E' },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    marginBottom: 16,
  },
  backButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 36, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  headerSubtitle: { fontSize: 16, color: '#A0A0A0' },
  contextInfo: { fontSize: 12, color: '#4FC3F7', marginTop: 8, fontWeight: '500' },
  premiumBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 12,
  },
  premiumText: { color: '#1A1A2E', fontSize: 12, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  modalBody: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    marginTop: 8,
  },
  modalValue: {
    fontSize: 14,
    color: '#1A1A2E',
    marginTop: 4,
  },
  modalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#C55416',
    marginTop: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#C55416',
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
