import { View, Text, TextInput, FlatList, ActivityIndicator } from 'react-native'
import React, { useState } from 'react'
import { styled } from "nativewind";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import SubscriptionCard from '@/components/SubscriptionCard';
import { useSubscriptionStore } from '@/lib/subscriptionStore';
import { posthog } from '@/lib/posthog';

import { useSession } from '@clerk/expo';
import { useMemo, useEffect } from 'react';
import { createSupabaseClient } from '@/lib/supabase';

const SafeAreaView = styled(RNSafeAreaView);

const Subscriptions = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { subscriptions, setSubscriptions } = useSubscriptionStore();
  const { session } = useSession();

  // 2. Create Supabase client
  const supabase = useMemo(
    () =>
      createSupabaseClient(
        async () => session?.getToken() ?? null
      ),
    [session]
  );

  useEffect(() => {
    let active = true;

    const fetchSubscriptions = async () => {
      if (!session) {
        setSubscriptions([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('created_at', { ascending: false });

      if (!active) return;

      if (error) {
        console.error('Fetching subscriptions failed:', error);
      } else {
        // Map database column names to your app's Subscription fields.
        const mappedSubscriptions = (data ?? []).map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          currency: item.currency,
          frequency: item.frequency,
          category: item.category,
          status: item.status,
          startDate: item.start_date,
          renewalDate: item.renewal_date,
          billing: item.billing,
          color: item.color,
          icon: item.icon, // Keep your local icon mapping here if needed.
        }));

        setSubscriptions(mappedSubscriptions as Subscription[]);
      }

      setLoading(false);
    };

    fetchSubscriptions();

    return () => {
      active = false;
    };
  }, [session, supabase, setSubscriptions]);

  const handleDeleteSubscription = async (id: string) => {
    const deletedSubscription = subscriptions.find(
      (item) => item.id === id
    );
    const { error } = await supabase
      .from('subscriptions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Failed to delete subscription:', error.message);
      return;
    }

    // Update Zustand store after successful deletion
    setSubscriptions(
      subscriptions.filter((item) => item.id !== id)
    );

    // Track deletion in PostHog
    posthog?.capture('subscription_deleted', {
      subscription_id: id,
      subscription_name: deletedSubscription?.name ?? null,
      subscription_category: deletedSubscription?.category ?? null,
      subscription_price: deletedSubscription?.price ?? null,
    });
  };

  const filteredSubscriptions = subscriptions.filter((subscription) =>
      subscription.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subscription.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subscription.plan?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <SafeAreaView className="flex-1 bg-background">
      <FlatList
        data={filteredSubscriptions}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
            <View className="px-5 pt-5">
                <Text className="text-3xl font-bold text-dark mb-5">Subscriptions</Text>
                <TextInput
                    className="bg-card rounded-xl px-4 py-3 border text-dark mb-4"
                    placeholder="Search subscriptions..."
                    placeholderTextColor="#666"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>
        }
        renderItem={({ item }) => (
            <SubscriptionCard
                {...item}
                expanded={expandedId === item.id}
                onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
                onDelete={handleDeleteSubscription}
            />
        )}

        ListEmptyComponent={
          loading ? (
            <ActivityIndicator />
          ) : (
            <Text className="text-center text-dark">
              No subscriptions found.
            </Text>
          )
        }
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, gap: 12 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    </SafeAreaView>
  )
}

export default Subscriptions