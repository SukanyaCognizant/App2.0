import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StatusBar, StyleSheet } from 'react-native';
import ReactNativeBrownfield from '@callstack/react-native-brownfield';
import type { ScreenProps } from './HomeScreen';
import { useAppContext } from '../context/AppContext';

export default function TripScreen(props: ScreenProps) {
  const { setUserName, setUserId, setIsPremium, userName, userId, isPremium, bookingInfo } = useAppContext();

  // Set context values from props if provided
  useEffect(() => {
    if (props.userName) setUserName(props.userName);
    if (props.userId) setUserId(props.userId);
    if (props.isPremium) setIsPremium(props.isPremium);
  }, [props.userName, props.userId, props.isPremium, setUserName, setUserId, setIsPremium]);

  const handleBackPress = () => ReactNativeBrownfield.popToNative();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress} activeOpacity={0.7}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🧳 Trip</Text>
        <Text style={styles.headerSubtitle}>
          Trips for {userName}
        </Text>
        <Text style={styles.contextInfo}>User ID: {userId} | Premium: {isPremium ? 'Yes ⭐' : 'No'}</Text>
      </View>
      <View style={{ padding: 16 }}>
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12 }}>
          <Text style={{ color: '#1A1A2E', fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>User Profile</Text>
          <Text style={{ color: '#666', marginTop: 4 }}>Name: {userName}</Text>
          <Text style={{ color: '#666', marginTop: 4 }}>Traveler ID: {userId}</Text>
          <Text style={{ color: '#666', marginTop: 4 }}>Membership: {isPremium ? 'Premium ⭐' : 'Standard'}</Text>
        </View>

        {bookingInfo && (
          <View style={{ backgroundColor: '#E8F5E9', borderRadius: 16, padding: 16, borderLeftWidth: 4, borderLeftColor: '#4CAF50' }}>
            <Text style={{ color: '#1A1A2E', fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>Last Booking</Text>
            <Text style={{ color: '#2E7D32', marginTop: 4 }}>Cruise: {bookingInfo.cruiseTitle}</Text>
            <Text style={{ color: '#2E7D32', marginTop: 2 }}>ID: {bookingInfo.cruiseId}</Text>
          </View>
        )}

        <TouchableOpacity style={[styles.ctaButton, { marginTop: 16 }]} onPress={handleBackPress}>
          <Text style={styles.ctaButtonText}>Back to Native</Text>
        </TouchableOpacity>
      </View>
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
  ctaButton: {
    backgroundColor: '#C55416',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  ctaButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
});
