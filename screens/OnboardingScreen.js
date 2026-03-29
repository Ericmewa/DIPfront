import React, { useEffect, useState } from 'react';
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const slides = [
  {
    title: 'Pickup, care, and delivery with polish',
    description: 'Diplomats Drycleaners and Laundry picks up garments from your doorstep, handles them with shop-grade care, and returns them on schedule.',
    accent: ['#0d4c82', '#1d77c3'],
  },
  {
    title: 'Track every stage of your order',
    description: 'Customers, staff, and management each get dashboards built around invoicing, order updates, payments, and delivery readiness.',
    accent: ['#1f7a5f', '#36b38d'],
  },
  {
    title: 'Built for a growing laundry operation',
    description: 'Super admin reporting, admin workflows, customer ratings, and email notifications all live in one streamlined system.',
    accent: ['#a65a1b', '#d2903c'],
  },
];

export default function OnboardingScreen() {
  const { completeOnboarding } = useAuth();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  const activeSlide = slides[index];

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={activeSlide.accent} style={styles.container}>
        <View style={styles.skipRow}>
          <TouchableOpacity onPress={completeOnboarding}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.heroCard}>
          <Image source={require('../assets/logo.png')} style={styles.heroImage} resizeMode="contain" />
        </View>

        <View style={styles.copyBlock}>
          <Text style={styles.eyebrow}>Welcome to Diplomats</Text>
          <Text style={styles.title}>{activeSlide.title}</Text>
          <Text style={styles.description}>{activeSlide.description}</Text>
        </View>

        <View style={styles.dotsRow}>
          {slides.map((slide, slideIndex) => (
            <View key={slide.title} style={[styles.dot, slideIndex === index && styles.dotActive]} />
          ))}
        </View>

        <TouchableOpacity style={styles.ctaButton} onPress={completeOnboarding} activeOpacity={0.85}>
          <Text style={styles.ctaButtonText}>Enter the app</Text>
        </TouchableOpacity>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0d4c82',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 18,
    justifyContent: 'center',
  },
  skipRow: {
    position: 'absolute',
    right: 24,
    top: 24,
  },
  skipText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  heroCard: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 340,
    borderRadius: 32,
    backgroundColor: '#e8f1fb',
    padding: 18,
    shadowColor: '#052544',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 8,
  },
  heroImage: {
    width: '100%',
    height: 280,
  },
  copyBlock: {
    marginTop: 28,
  },
  eyebrow: {
    color: '#dceeff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  title: {
    color: '#fffef7',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 12,
    lineHeight: 38,
  },
  description: {
    color: '#eff7ff',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 14,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 26,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotActive: {
    width: 28,
    backgroundColor: '#fff1c9',
  },
  ctaButton: {
    marginTop: 30,
    backgroundColor: '#fff1c9',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaButtonText: {
    color: '#0b3155',
    fontSize: 17,
    fontWeight: '800',
  },
});