import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import { useCallback } from 'react';

import { api } from '@/api/client';
import { PRIVATE_KEY, useSession } from '@/auth/session';

// Under the orders key, so placing, cancelling or confirming an order refreshes the counts too
export const ORDER_ALERTS_KEY = [PRIVATE_KEY, 'orders', 'alerts'];

// Often enough to notice a new order while the app is open, without a stream of requests
const ALERT_REFRESH_MS = 60_000;

// Orders a farmer still has to confirm, for today onwards
export const useFarmOrderSummary = () => {
  const { profile } = useSession();

  return useQuery({
    queryKey: [...ORDER_ALERTS_KEY, 'farm'],
    queryFn: () => api<{ newOrders: number }>('/orders/farmer/summary'),
    enabled: profile.data?.farmerStatus === 'APPROVED',
    refetchInterval: ALERT_REFRESH_MS,
  });
};

const seenKey = (userId: string) => `orders-seen.${userId}`;

// When this person last looked at their Orders tab, kept on the phone per account.
// The first time, it starts now, so orders from before aren't announced as news.
export const useOrdersSeen = () => {
  const { profile } = useSession();
  const queryClient = useQueryClient();
  const userId = profile.data?.id;
  const queryKey = [PRIVATE_KEY, 'orders-seen', userId];

  const seen = useQuery({
    queryKey,
    queryFn: async () => {
      const stored = await SecureStore.getItemAsync(seenKey(userId!));
      if (stored) return stored;
      const now = new Date().toISOString();
      await SecureStore.setItemAsync(seenKey(userId!), now);
      return now;
    },
    enabled: userId !== undefined,
    staleTime: Infinity,
  });

  const markSeen = useCallback(async () => {
    if (!userId) return;
    const now = new Date().toISOString();
    queryClient.setQueryData([PRIVATE_KEY, 'orders-seen', userId], now);
    await SecureStore.setItemAsync(seenKey(userId), now).catch(() => undefined);
  }, [queryClient, userId]);

  return { since: seen.data, markSeen };
};

// Orders confirmed, completed or cancelled by someone else since the buyer last looked
export const useOrderUpdates = () => {
  const { since } = useOrdersSeen();

  return useQuery({
    queryKey: [...ORDER_ALERTS_KEY, 'buyer', since],
    queryFn: () => api<{ updates: number }>('/orders/updates', { query: { since } }),
    enabled: since !== undefined,
    refetchInterval: ALERT_REFRESH_MS,
  });
};
