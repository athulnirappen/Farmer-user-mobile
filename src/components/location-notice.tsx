import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { LocationAction } from '@/utils/location';

// A location problem, with the one thing the user can do about it
export function LocationNotice({
  message,
  action,
  onRetry,
  onDismiss,
}: {
  message: string;
  action?: LocationAction;
  onRetry: () => void;
  onDismiss?: () => void;
}) {
  const colors = useTheme();
  const settings = action === 'settings';

  return (
    <View
      accessibilityRole="alert"
      style={[styles.notice, { backgroundColor: colors.dangerSoft }]}>
      <Ionicons name="location-outline" size={20} color={colors.danger} />
      <View style={styles.body}>
        <Text style={[styles.message, { color: colors.danger }]}>{message}</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={settings ? () => Linking.openSettings() : onRetry}>
          <Text style={[styles.action, { color: colors.danger }]}>
            {settings ? 'Open settings' : 'Try again'}
          </Text>
        </Pressable>
      </View>
      {onDismiss && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          hitSlop={10}
          onPress={onDismiss}>
          <Ionicons name="close" size={20} color={colors.danger} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: Radius.small,
  },
  body: { flex: 1, gap: 6 },
  message: { fontSize: 14, lineHeight: 20 },
  action: { fontSize: 14, fontFamily: Fonts.semibold, textDecorationLine: 'underline' },
});

export const noticeSpacing = { marginHorizontal: Spacing.three };
