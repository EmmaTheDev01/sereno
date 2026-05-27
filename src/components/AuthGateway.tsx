import { Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { SymbolView } from 'expo-symbols';
import React, { useState } from 'react';
import {
  ActivityIndicator, Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View
} from 'react-native';
import { ThemedText } from './themed-text';

const { width, height } = Dimensions.get('window');

export function AuthGateway() {
  const { login, register, forgotPassword } = useApp();
  const theme = useTheme();

  // Mode: 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securePassword, setSecurePassword] = useState(true);

  // Loading
  const [loading, setLoading] = useState(false);

  // Validation
  const isValidEmail = (em: string) => {
    return em.includes('@') && em.includes('.') && em.length > 5;
  };
  const isValidPassword = (pw: string) => pw.length >= 6;

  const handleAction = async () => {
    if (!isValidEmail(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    // Simulate premium loading delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    try {
      if (mode === 'login') {
        if (!isValidPassword(password)) {
          Alert.alert('Password too short', 'Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        const success = await login(email, password);
        if (!success) {
          Alert.alert('Login Failed', 'Incorrect password (use at least 6 characters).');
        }
      } else if (mode === 'register') {
        if (name.length < 3) {
          Alert.alert('Name too short', 'Please enter your full name.');
          setLoading(false);
          return;
        }
        if (!isValidPassword(password)) {
          Alert.alert('Password too short', 'Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        const success = await register(name, email);
        if (!success) {
          Alert.alert('Registration Failed', 'Could not create account.');
        }
      } else {
        const success = await forgotPassword(email);
        if (success) {
          Alert.alert('Reset Link Sent', 'A secure reset link has been dispatched to your email.');
          setMode('login');
        } else {
          Alert.alert('Error', 'Invalid email address.');
        }
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.root, { backgroundColor: theme.background }]} // Background follows device theme
    >
      {/* Background ambient glowing rings */}
      <View style={[styles.glowRing, { borderColor: theme.primary + '18', top: -100, left: -100, width: 340, height: 340 }]} />
      <View style={[styles.glowRing, { borderColor: theme.accent + '10', bottom: -120, right: -120, width: 400, height: 400 }]} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <View style={styles.cardContainer}>
          {/* Logo Brand Header */}
          <View style={styles.brandHeader}>
            <View style={[styles.logoPill, { backgroundColor: theme.primary }]}>
              <Image style={styles.logoImage} source={require('@/assets/icon.png')} />
            </View>
            <ThemedText style={[styles.brandTitle, { color: '#f3e7d8' }]}>SERENO</ThemedText>
            <ThemedText style={[styles.brandTagline, { color: '#d7b89b' }]}>Artisan Coffee & Warm Delights</ThemedText>
          </View>

          {/* Core Glassmorphic Sheet */}
          <View style={[styles.authCard, {
            backgroundColor: 'rgba(59, 36, 23, 0.45)', // Warm brown tinted semi-transparent
            borderColor: 'rgba(215, 184, 155, 0.2)', // tan highlight
          }]}>
            <ThemedText type="subtitle" style={[styles.cardTitle, { color: '#f3e7d8' }]}>
              {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Account' : 'Reset Password'}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={[styles.cardSub, { color: '#d7b89b80' }]}>
              {mode === 'login'
                ? 'Sign in to access your custom brews and offers'
                : mode === 'register'
                  ? 'Join our premium coffee club and receive rewards'
                  : 'Enter your email below to receive a secure recovery code'}
            </ThemedText>

            {/* Form Fields */}
            {mode === 'register' && (
              <View style={styles.inputWrapper}>
                <ThemedText type="smallBold" style={[styles.fieldLabel, { color: '#d7b89b' }]}>FULL NAME</ThemedText>
                <View style={[styles.inputContainer, { backgroundColor: 'rgba(29, 18, 12, 0.65)', borderColor: 'rgba(215, 184, 155, 0.15)' }]}>
                  <SymbolView tintColor="#a06a4b" name="person" size={16} />
                  <TextInput
                    placeholder="Emma The Dev"
                    placeholderTextColor="#7f6c5f"
                    value={name}
                    onChangeText={setName}
                    style={[styles.input, { color: '#f3e7d8' }]}
                    autoCapitalize="words"
                  />
                  {name.length > 2 && (
                    <SymbolView tintColor="#2e7d32" name="checkmark.circle.fill" size={16} />
                  )}
                </View>
              </View>
            )}

            <View style={styles.inputWrapper}>
              <ThemedText type="smallBold" style={[styles.fieldLabel, { color: '#d7b89b' }]}>EMAIL ADDRESS</ThemedText>
              <View style={[styles.inputContainer, { backgroundColor: 'rgba(29, 18, 12, 0.65)', borderColor: 'rgba(215, 184, 155, 0.15)' }]}>
                <SymbolView tintColor="#a06a4b" name="envelope" size={16} />
                <TextInput
                  placeholder="your.name@sereno.app"
                  placeholderTextColor="#7f6c5f"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  style={[styles.input, { color: '#f3e7d8' }]}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {isValidEmail(email) && (
                  <SymbolView tintColor="#2e7d32" name="checkmark.circle.fill" size={16} />
                )}
              </View>
            </View>

            {mode !== 'forgot' && (
              <View style={styles.inputWrapper}>
                <ThemedText type="smallBold" style={[styles.fieldLabel, { color: '#d7b89b' }]}>PASSWORD</ThemedText>
                <View style={[styles.inputContainer, { backgroundColor: 'rgba(29, 18, 12, 0.65)', borderColor: 'rgba(215, 184, 155, 0.15)' }]}>
                  <SymbolView tintColor="#a06a4b" name="lock" size={16} />
                  <TextInput
                    placeholder="••••••••"
                    placeholderTextColor="#7f6c5f"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={securePassword}
                    style={[styles.input, { color: '#f3e7d8' }]}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <Pressable onPress={() => setSecurePassword(!securePassword)} style={styles.revealBtn}>
                    <SymbolView tintColor="#a06a4b" name={securePassword ? 'eye.slash' : 'eye'} size={16} />
                  </Pressable>
                </View>
              </View>
            )}

            {mode === 'login' && (
              <Pressable onPress={() => setMode('forgot')} style={styles.forgotBtn}>
                <ThemedText style={[styles.forgotText, { color: theme.accent }]}>
                  Forgot Password?
                </ThemedText>
              </Pressable>
            )}

            {/* Action Trigger Button */}
            <Pressable
              onPress={handleAction}
              disabled={loading}
              style={[styles.actionBtn, { backgroundColor: theme.primary }]}
            >
              {loading ? (
                <ActivityIndicator size="small" color={theme.text} />
              ) : (
                <>
                  <ThemedText style={[styles.actionBtnText, { color: '#1d120c' }]}>
                    {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Register Now' : 'Send Recovery Code'}
                  </ThemedText>
                  <SymbolView tintColor="#1d120c" name="arrow.right" size={14} style={{ marginLeft: 6 }} />
                </>
              )}
            </Pressable>

            {/* Transition Option */}
            <View style={styles.footerRow}>
              <ThemedText style={{ color: '#d7b89b80', fontSize: 13 }}>
                {mode === 'login'
                  ? "Don't have an account?"
                  : mode === 'register'
                    ? 'Already a club member?'
                    : 'Remembered your credentials?'}
              </ThemedText>
              <Pressable
                onPress={() => {
                  if (mode === 'login') setMode('register');
                  else setMode('login');
                }}
                style={styles.toggleBtn}
              >
                <ThemedText style={[styles.toggleText, { color: theme.accent }]}>
                  {mode === 'login' ? 'Sign Up' : 'Log In'}
                </ThemedText>
              </Pressable>
            </View>

          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 2,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  cardContainer: {
    alignItems: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  logoPill: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  logoImage: {
    resizeMode: 'contain',
    height: 60,
    width: 60,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    marginTop: Spacing.two,
    letterSpacing: 2,
    flexShrink: 1,
    textAlign: 'center',
    maxWidth: '80%',
  },
  brandTagline: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  authCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 36,
    borderWidth: 1.5,
    padding: Spacing.four,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  cardTitle: {
    fontWeight: '800',
    fontSize: 22,
    textAlign: 'center',
  },
  cardSub: {
    textAlign: 'center',
    marginTop: 4,
    marginBottom: Spacing.four,
    lineHeight: 18,
    fontSize: 12,
  },
  inputWrapper: {
    marginBottom: Spacing.three,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.two,
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    fontWeight: '600',
  },
  revealBtn: {
    padding: Spacing.one,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.four,
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionBtn: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    marginTop: Spacing.two,
    marginBottom: Spacing.three,
  },
  actionBtnText: {
    fontWeight: '900',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  toggleBtn: {
    paddingVertical: Spacing.one,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
