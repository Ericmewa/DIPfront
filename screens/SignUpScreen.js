import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  async function handleSignUp() {
    if (!name || !email || !phone || !password || !confirmPassword) {
      Alert.alert('Missing details', 'Fill in all customer account fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'The confirmation password does not match.');
      return;
    }

    setLoading(true);
    try {
      await signUp({ name, email, phone, password });
      Alert.alert('Account created', 'Your customer account is ready. Sign in to access your dashboard.', [
        { text: 'Continue', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (error) {
      Alert.alert('Registration failed', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0d3d68" />
      <LinearGradient colors={['#d8ecff', '#1a78c4', '#0d3d68']} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.heroCard}>
            <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="contain" />
          </View>

          <View style={styles.formCard}>
            <Text style={styles.title}>Create customer account</Text>
            <Text style={styles.subtitle}>Customers use this flow to request pickup, receive invoices, and track order completion.</Text>

            <Text style={styles.label}>Full name</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Customer full name" placeholderTextColor="#8292a8" style={styles.input} />

            <Text style={styles.label}>Email</Text>
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="customer@example.com" placeholderTextColor="#8292a8" style={styles.input} />

            <Text style={styles.label}>Phone</Text>
            <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="07xxxxxxxx" placeholderTextColor="#8292a8" style={styles.input} />

            <Text style={styles.label}>Password</Text>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Create a password" placeholderTextColor="#8292a8" style={styles.input} />

            <Text style={styles.label}>Confirm password</Text>
            <TextInput value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry placeholder="Repeat the password" placeholderTextColor="#8292a8" style={styles.input} />

            <TouchableOpacity style={styles.primaryButton} onPress={handleSignUp} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Create account</Text>}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already registered?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.footerLink}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  heroCard: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 300,
    borderRadius: 28,
    backgroundColor: '#eff7ff',
    padding: 14,
  },
  logo: { width: '100%', height: 230 },
  formCard: { marginTop: 24, borderRadius: 28, backgroundColor: '#fffaf0', padding: 22 },
  title: { color: '#102e4a', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#586f87', marginTop: 10, lineHeight: 22 },
  label: { color: '#173454', fontWeight: '700', marginTop: 18, marginBottom: 8 },
  input: { borderRadius: 16, backgroundColor: '#eef5fc', paddingHorizontal: 14, paddingVertical: 15, color: '#173454' },
  primaryButton: { marginTop: 22, borderRadius: 18, paddingVertical: 16, alignItems: 'center', backgroundColor: '#0d6dff' },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 20, flexWrap: 'wrap' },
  footerText: { color: '#586f87' },
  footerLink: { color: '#0d6dff', fontWeight: '800' },
});