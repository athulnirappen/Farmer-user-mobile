import { useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { PRIVATE_KEY, useSession } from '@/auth/session';
import { registerForPush } from '@/notifications/push-token';

// While the app is open, still show the notification so nothing slips past
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Registers this phone for order notifications once someone is signed in, refreshes order
 * counts when one arrives, and opens the order when one is tapped. Renders nothing.
 */
export function PushNotifications() {
  const { profile } = useSession();
  const queryClient = useQueryClient();
  const userId = profile.data?.id;
  const registeredFor = useRef<string | undefined>(undefined);
  const lastResponse = Notifications.useLastNotificationResponse();
  const handledResponse = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!userId || registeredFor.current === userId) return;
    registeredFor.current = userId;
    registerForPush().catch(() => {
      // Push is a bonus on top of the in-app counts; try again next time the app starts
      registeredFor.current = undefined;
    });
  }, [userId]);

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(() => {
      queryClient.invalidateQueries({ queryKey: [PRIVATE_KEY, 'orders'] });
    });
    return () => subscription.remove();
  }, [queryClient]);

  useEffect(() => {
    const id = lastResponse?.notification.request.identifier;
    const orderId = lastResponse?.notification.request.content.data?.orderId;
    if (!id || id === handledResponse.current || typeof orderId !== 'string' || !userId) return;
    handledResponse.current = id;
    router.push({ pathname: '/order/[id]', params: { id: orderId } });
  }, [lastResponse, userId]);

  return null;
}
