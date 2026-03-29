import React from 'react';
import { View, Text, StyleSheet, Image, Animated } from 'react-native';

const serviceFlow = [
  'Request the service and schedule pickup.',
  'The items are collected and assessed at the shop.',
  'An invoice is sent to the customer by email with the final service charge.',
  'Once cleaning is complete, the customer receives a ready-for-pickup or delivery update.',
];

const PricingOverviewScreen = () => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}> 
      <View style={styles.headerBox}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
        <Text style={styles.brandTitle}>DIPLOMATS</Text>
        <Text style={styles.brandSubtitle}>DRYCLEANERS</Text>
      </View>
      <Text style={styles.createTitle}>Service Assessment</Text>
      <Text style={styles.leadText}>
        Diplomats Drycleaners does not show fixed public prices in the app. Charges are confirmed after the garments or household items are received and assessed at the shop.
      </Text>
      {serviceFlow.map((step) => (
        <View key={step} style={styles.infoItem}>
          <Text style={styles.infoBullet}>•</Text>
          <Text style={styles.infoText}>{step}</Text>
        </View>
      ))}
      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>Invoice policy</Text>
        <Text style={styles.noticeText}>
          Final pricing, item details, and delivery timing are shared by email once the order is checked in by the laundromat team.
        </Text>
      </View>
    </Animated.View>
  );
};

export default PricingOverviewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    justifyContent: 'center',
  },
  headerBox: {
    alignItems: 'center',
    backgroundColor: '#007bff',
    paddingTop: 30,
    paddingBottom: 16,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginBottom: 8,
  },
  logo: {
    width: 48,
    height: 48,
    marginBottom: 4,
  },
  brandTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 20,
    letterSpacing: 1,
    marginBottom: 0,
  },
  brandSubtitle: {
    color: '#fff',
    fontSize: 14,
    letterSpacing: 1,
    marginBottom: 2,
  },
  createTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'left',
    color: '#222',
    marginLeft: 4,
  },
  leadText: {
    color: '#42576e',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 18,
    marginLeft: 4,
  },
  infoItem: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f2f8ff',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoBullet: {
    fontSize: 18,
    color: '#007bff',
    fontWeight: 'bold',
    marginRight: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 15,
    color: '#294766',
    lineHeight: 21,
  },
  noticeCard: {
    marginTop: 10,
    padding: 18,
    borderRadius: 12,
    backgroundColor: '#fff5d8',
  },
  noticeTitle: {
    color: '#85531d',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  noticeText: {
    color: '#6b5734',
    lineHeight: 21,
  },
});