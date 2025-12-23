import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StatusBar, StyleSheet, Alert, TextInput, NativeModules, ScrollView } from 'react-native';
import ReactNativeBrownfield from '@callstack/react-native-brownfield';
import CruiseList from '../components/CruiseList';
import type { ItemData } from '../components/CruiseList';
import { useAppContext } from '../context/AppContext';

export interface ScreenProps {
  userName?: string;
  userId?: number;
  isPremium?: boolean;
}

export default function HomeScreen(props: ScreenProps) {
  const { setUserName, setUserId, setIsPremium, setBookingInfo, userName, userId } = useAppContext();
  const [newName, setNewName] = useState('');

  // Set context values from props if provided
  useEffect(() => {
    if (props.userName) setUserName(props.userName);
    console.log('HomeScreen - userName from context:', userName);
  }, [props.userName, setUserName, setUserId, setIsPremium, userName]);

  const handleBackPress = () => ReactNativeBrownfield.popToNative();

  const handleBook = (item: ItemData) => {
    // Set booking info in context
    setBookingInfo({ cruiseId: item.id, cruiseTitle: item.title });
    Alert.alert(
      'Cruise Booking',
      `Booking: ${item.title}\nPrice: ${item.price}\nDuration: ${item.duration}`,
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        { text: 'Book Now', onPress: () => Alert.alert('Success!', 'Your cruise has been booked!') },
      ]
    );
  };

  const handleSetContext = () => {
  if (newName.trim()) {
    console.log('Setting userName to:', newName);
    setUserName(newName);
    
    // Send to native
    NativeModules.UserDataBridge?.setUserName(newName);
    
    Alert.alert('Context Updated', `User name set to: ${newName}`);
    setNewName('');
  } else {
    Alert.alert('Error', 'Please enter a name');
  }
};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress} activeOpacity={0.7}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>🏠 Home</Text>
          <Text style={styles.headerSubtitle}>
            {props.userName ? `Welcome, ${props.userName}!` : 'Featured cruises for you'}
          </Text>
          <Text style={styles.contextInfo}>Context UserName: {userName}</Text>
        </View>
        
        <View style={styles.contextSection}>
          <Text style={styles.sectionTitle}>Update Context Values</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter new user name"
            placeholderTextColor="#999"
            value={newName}
            onChangeText={setNewName}
          />
          <TouchableOpacity style={styles.setButton} onPress={handleSetContext}>
            <Text style={styles.setButtonText}>Set User Name</Text>
          </TouchableOpacity>
        </View>

        <CruiseList onBook={handleBook} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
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
  contextSection: { paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#16213E', marginHorizontal: 10, marginVertical: 10, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#4FC3F7' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#FFFFFF', marginBottom: 12 },
  input: { backgroundColor: '#1A1A2E', borderWidth: 1, borderColor: '#4FC3F7', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, color: '#FFFFFF', fontSize: 14, marginBottom: 12 },
  setButton: { backgroundColor: '#4FC3F7', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, alignItems: 'center' },
  setButtonText: { color: '#1A1A2E', fontWeight: '700', fontSize: 14 },
});
