import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ApiError, register, signIn } from '@/api/client';
import { useSession } from '@/auth/session';
import { Text, TextInput } from '@/components/text';
import { Button, Card, Eyebrow, Field, IconBadge } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/utils/format';

// Email and password for the MVP; phone OTP comes back once there is an SMS provider

type Mode = 'sign-in' | 'register';

// The API's own rule
const MIN_PASSWORD_LENGTH = 8;

// Ten digits means an Indian number; anything else must already carry its country code
const toE164 = (input: string) => {
  const cleaned = input.replace(/[\s-]/g, '');
  return /^\d{10}$/.test(cleaned) ? `+91${cleaned}` : cleaned;
};

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  const colors = useTheme();
  const modes = [
    { id: 'sign-in', label: 'Sign in' },
    { id: 'register', label: 'Create account' },
  ] as const;

  return (
    <View style={[styles.modes, { backgroundColor: colors.primarySoft }]}>
      {modes.map(({ id, label }) => {
        const active = id === mode;

        return (
          <Pressable
            // Android drops the rounded corners if the colour changes on a mounted view
            key={`${id}-${active}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(id)}
            style={[styles.mode, { backgroundColor: active ? colors.primary : 'transparent' }]}>
            <Text style={[styles.modeLabel, { color: active ? colors.onPrimary : colors.textSecondary }]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function SignInScreen() {
  const colors = useTheme();
  const { onSignedIn } = useSession();
  const [mode, setMode] = useState<Mode>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const phone = toE164(phoneInput);
  const registering = mode === 'register';

  const done = () => {
    onSignedIn();
    router.back();
  };

  const login = useMutation({
    mutationFn: () => signIn(email.trim(), password),
    onSuccess: done,
  });

  const signUp = useMutation({
    mutationFn: () => register({ name: name.trim(), email: email.trim(), phone, password }),
    onSuccess: done,
  });

  const switchMode = (next: Mode) => {
    login.reset();
    signUp.reset();
    setMode(next);
  };

  const action = registering ? signUp : login;
  const noAccount = login.error instanceof ApiError && login.error.status === 404;
  const ready = registering
    ? name.trim().length >= 2 &&
      email.includes('@') &&
      phone.length >= 9 &&
      password.length >= MIN_PASSWORD_LENGTH
    : email.includes('@') && password.length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={[styles.intro, { backgroundColor: colors.primarySoft }]}>
          <View style={styles.introText}>
            <Eyebrow label="Direct from farmers" />
            <Text style={[styles.introTitle, { color: colors.text }]}>Fresh from local farms</Text>
            <Text style={{ color: colors.textSecondary }}>Order today, get it tomorrow</Text>
          </View>
          <IconBadge icon="leaf" size={72} onDark />
        </View>

        <ModeSwitch mode={mode} onChange={switchMode} />

        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.text }]}>
            {registering ? 'New here?' : 'Welcome back'}
          </Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            {registering
              ? 'Create an account to order from local farmers.'
              : 'Sign in with your email and password.'}
          </Text>
        </View>

        <Card style={styles.card}>
          {registering && (
            <Field
              label="Your name"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              autoCapitalize="words"
            />
          )}
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {registering && (
            <View style={styles.phoneGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Mobile phone number</Text>
              <View style={styles.phoneRow}>
                {!phoneInput.startsWith('+') && (
                  <View style={[styles.prefix, { backgroundColor: colors.primarySoft }]}>
                    <Text style={[styles.phoneText, { color: colors.text }]}>🇮🇳 +91</Text>
                  </View>
                )}
                <TextInput
                  accessibilityLabel="Mobile phone number"
                  value={phoneInput}
                  onChangeText={setPhoneInput}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  placeholder="98765 43210"
                  placeholderTextColor={colors.textSecondary}
                  style={[
                    styles.phoneInput,
                    { color: colors.text, backgroundColor: colors.primarySoft },
                  ]}
                />
              </View>
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                Farmers use this number to reach you about deliveries.
              </Text>
            </View>
          )}
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoComplete={registering ? 'new-password' : 'current-password'}
            autoCapitalize="none"
            autoCorrect={false}
            hint={registering ? `At least ${MIN_PASSWORD_LENGTH} characters` : undefined}
          />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: showPassword }}
            hitSlop={8}
            onPress={() => setShowPassword((shown) => !shown)}
            style={styles.showPassword}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textSecondary}
            />
            <Text style={{ color: colors.textSecondary }}>
              {showPassword ? 'Hide password' : 'Show password'}
            </Text>
          </Pressable>
        </Card>

        <Button
          label={registering ? 'Create account' : 'Sign in'}
          trailingIcon="arrow-forward"
          busy={action.isPending}
          disabled={!ready}
          onPress={() => action.mutate()}
        />

        {action.error && (
          <Text style={[styles.message, { color: colors.danger }]}>
            {errorMessage(action.error)}
          </Text>
        )}

        {/* The email has no account yet: offer to make one, keeping what they typed */}
        {!registering && noAccount && (
          <Button label="Create an account" variant="soft" onPress={() => switchMode('register')} />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  form: { padding: Spacing.three + 4, gap: 18 },
  modes: { flexDirection: 'row', padding: Spacing.one, borderRadius: Radius.round },
  mode: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    borderRadius: 21,
  },
  modeLabel: { fontSize: 14, fontFamily: Fonts.medium },
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 18,
    borderRadius: Radius.large,
  },
  introText: { flex: 1, gap: Spacing.one },
  introTitle: { fontSize: 22, lineHeight: 27, fontFamily: Fonts.display, marginTop: Spacing.one },
  heading: { gap: Spacing.one },
  title: { fontSize: 32, lineHeight: 39, fontFamily: Fonts.display },
  tagline: { fontSize: 16, lineHeight: 23 },
  card: { padding: Spacing.three, gap: 12 },
  label: { fontSize: 14, fontFamily: Fonts.medium },
  hint: { fontSize: 13, lineHeight: 18 },
  phoneGroup: { gap: 6 },
  phoneRow: { flexDirection: 'row', gap: Spacing.two },
  prefix: {
    minHeight: 52,
    paddingHorizontal: 14,
    borderRadius: Radius.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneText: { fontSize: 16, fontFamily: Fonts.medium },
  phoneInput: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 14,
    borderRadius: Radius.small,
    fontSize: 17,
    fontFamily: Fonts.medium,
  },
  showPassword: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, alignSelf: 'flex-start' },
  message: { fontSize: 15, textAlign: 'center' },
});
