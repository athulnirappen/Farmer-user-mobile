import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { changePassword } from '@/api/client';
import { PROFILE_KEY, useSession } from '@/auth/session';
import { Text } from '@/components/text';
import { Button, Card, Eyebrow, Field } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/utils/format';

// The API's own rule
const MIN_PASSWORD_LENGTH = 8;

export default function ChangePasswordScreen() {
  const colors = useTheme();
  const queryClient = useQueryClient();
  const { profile, signOut } = useSession();
  // An admin made this account: the temporary password has to go before anything else
  const forced = profile.data?.mustChangePassword === true;
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [shown, setShown] = useState(false);

  // Android's back button would otherwise leave the screen without a new password
  useEffect(() => {
    if (!forced) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, [forced]);

  const save = useMutation({
    mutationFn: () => changePassword(current, next),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      if (router.canGoBack()) router.back();
      else router.replace('/');
    },
  });

  const mismatch = confirm.length > 0 && confirm !== next;
  const ready =
    current.length > 0 && next.length >= MIN_PASSWORD_LENGTH && confirm === next && next !== current;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          title: forced ? 'Set your password' : 'Change password',
          headerBackVisible: !forced,
          gestureEnabled: !forced,
        }}
      />
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          {forced && <Eyebrow label="Welcome to the farm app" />}
          <Text style={[styles.title, { color: colors.text }]}>
            {forced ? 'Choose your own password' : 'Change your password'}
          </Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            {forced
              ? 'Your account was set up for you with a temporary password. Pick a new one that only you know.'
              : 'Other phones signed in to your account will be signed out.'}
          </Text>
        </View>

        <Card style={styles.card}>
          <Field
            label={forced ? 'Temporary password' : 'Current password'}
            value={current}
            onChangeText={setCurrent}
            secureTextEntry={!shown}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Field
            label="New password"
            value={next}
            onChangeText={setNext}
            secureTextEntry={!shown}
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect={false}
            hint={`At least ${MIN_PASSWORD_LENGTH} characters`}
          />
          <Field
            label="Confirm new password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry={!shown}
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect={false}
            hint={mismatch ? 'The passwords do not match' : undefined}
          />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: shown }}
            hitSlop={8}
            onPress={() => setShown((value) => !value)}
            style={styles.show}>
            <Ionicons
              name={shown ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textSecondary}
            />
            <Text style={{ color: colors.textSecondary }}>
              {shown ? 'Hide passwords' : 'Show passwords'}
            </Text>
          </Pressable>
        </Card>

        <Button
          label="Save password"
          trailingIcon="checkmark"
          busy={save.isPending}
          disabled={!ready}
          onPress={() => save.mutate()}
        />
        {save.error && (
          <Text style={[styles.message, { color: colors.danger }]}>{errorMessage(save.error)}</Text>
        )}
        {forced && (
          <Button
            label="Sign out"
            variant="plain"
            onPress={() => signOut().then(() => router.replace('/'))}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  form: { padding: Spacing.three + 4, gap: 18 },
  heading: { gap: Spacing.one },
  title: { fontSize: 30, lineHeight: 37, fontFamily: Fonts.display },
  tagline: { fontSize: 16, lineHeight: 23 },
  card: { padding: Spacing.three, gap: 12 },
  show: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, alignSelf: 'flex-start' },
  message: { fontSize: 15, textAlign: 'center' },
});
