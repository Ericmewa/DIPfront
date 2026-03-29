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

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert('Missing details', 'Enter your email and password to continue.');
      return;
    }

    setLoading(true);
    try {
      await signIn({ email, password });
    } catch (error) {
      Alert.alert('Login failed', error.message);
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
      <LinearGradient colors={['#0d3d68', '#1a78c4', '#d8ecff']} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.heroCard}>
            <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="contain" />
          </View>

          <View style={styles.formCard}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in as a customer, staff admin, or super admin.</Text>

            <Text style={styles.label}>Email</Text>
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor="#8292a8" style={styles.input} />

            <Text style={styles.label}>Password</Text>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Your password" placeholderTextColor="#8292a8" style={styles.input} />

            <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Sign in</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => Alert.alert('Password reset', 'Use the reset email flow from the backend route once SMTP is configured.')}>
              <Text style={styles.secondaryLink}>Forgot password?</Text>
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>New customer?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                <Text style={styles.footerLink}>Create an account</Text>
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
    maxWidth: 320,
    borderRadius: 28,
    backgroundColor: '#eff7ff',
    padding: 16,
    shadowColor: '#0a2744',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 22,
    elevation: 6,
  },
  logo: { width: '100%', height: 260 },
  formCard: { marginTop: 24, borderRadius: 28, backgroundColor: '#fffaf0', padding: 22 },
  title: { color: '#102e4a', fontSize: 30, fontWeight: '800' },
  subtitle: { color: '#586f87', marginTop: 10, lineHeight: 22 },
  label: { color: '#173454', fontWeight: '700', marginTop: 18, marginBottom: 8 },
  input: { borderRadius: 16, backgroundColor: '#eef5fc', paddingHorizontal: 14, paddingVertical: 15, color: '#173454' },
  primaryButton: { marginTop: 22, borderRadius: 18, paddingVertical: 16, alignItems: 'center', backgroundColor: '#0d6dff' },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  secondaryLink: { marginTop: 18, color: '#0d6dff', fontWeight: '700', textAlign: 'center' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 20, flexWrap: 'wrap' },
  footerText: { color: '#586f87' },
  footerLink: { color: '#0d6dff', fontWeight: '800' },
});