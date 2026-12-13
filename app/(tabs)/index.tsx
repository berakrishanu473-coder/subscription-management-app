import "@/global.css"
import { styled } from "nativewind";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import images from "@/constants/images";
import { HOME_BALANCE, UPCOMING_SUBSCRIPTIONS } from "@/constants/data";
import { icons } from "@/constants/icons";
import { formatCurrency } from "@/lib/utils";
import dayjs from "dayjs";
import ListHeading from "@/components/ListHeading";
import UpcomingSubscriptionCard from "@/components/UpcomingSubscriptionCard";
import SubscriptionCard from "@/components/SubscriptionCard";
import { useState } from "react";
import { useUser } from "@clerk/expo";
import { posthog } from "@/lib/posthog";
import CreateSubscriptionModal from "@/components/CreateSubscriptionModal";
import { useSubscriptionStore } from "@/lib/subscriptionStore";
import { useMemo } from 'react';
import { useSession } from '@clerk/expo';
import { createSupabaseClient } from "@/lib/supabase";

const SafeAreaView = styled(RNSafeAreaView);
 
export default function App() {
  const { user } = useUser();
  const { session } = useSession();

  const supabase = useMemo(
    () =>
      createSupabaseClient(
        async () => session?.getToken() ?? null
      ),
    [session]
  );
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { subscriptions, addSubscription, setSubscriptions } = useSubscriptionStore();

  const handleSubscriptionPress = (item: Subscription) => {
      const isExpanding = expandedSubscriptionId !== item.id;
      setExpandedSubscriptionId((currentId) => (currentId === item.id ? null : item.id));
      posthog?.capture(isExpanding ? 'subscription_expanded' : 'subscription_collapsed', {
          subscription_name: item.name,
          subscription_id: item.id,
      });
  };

  const handleCreateSubscription = async(newSubscription: Subscription) => {
      if (!session) {
        console.error('User is not authenticated');
        return;
      }

      const { data, error } = await supabase
        .from('subscriptions')
        .insert({
          id: newSubscription.id,
          name: newSubscription.name,
          price: newSubscription.price,
          currency: newSubscription.currency,
          billing: newSubscription.billing,
          frequency: newSubscription.frequency ?? null,
          category: newSubscription.category ?? null,
          plan: newSubscription.plan ?? null,
          payment_method: newSubscription.paymentMethod ?? null,
          status: newSubscription.status ?? null,
          start_date: newSubscription.startDate ?? null,
          renewal_date: newSubscription.renewalDate ?? null,
          icon: icons.star,
          color: newSubscription.color ?? null,
        })
        .select()
        .single();

      if (error) {
        console.error('Subscription creation failed:', error.message);
        return;
      }
      addSubscription(newSubscription);
      posthog?.capture('subscription_created', {
          subscription_name: newSubscription.name,
          subscription_price: newSubscription.price,
          subscription_frequency: newSubscription.frequency ?? null,
          subscription_category: newSubscription.category ?? null,
      });

      console.log('Subscription saved:', data);
  };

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

  // Get user display name: firstName, fullName, or email
  const displayName = `${user?.firstName} ${user?.lastName}` || user?.emailAddresses[0]?.emailAddress || 'User';

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
        <FlatList
          ListHeaderComponent={() => (
            <>
              <View className="home-header">
                <View className="home-user">
                  <Image
                    source={user?.imageUrl ? { uri: user.imageUrl } : images.avatar}
                    className="home-avatar"
                  />
                  <Text className="home-user-name">{displayName}</Text>
                </View>

                <Pressable onPress={() => setIsModalVisible(true)}>
                  <Image source={icons.add} className="home-add-icon" />
                </Pressable>
            </View>

              <View className="home-balance-card">
                <Text className="home-balance-label">Balance</Text>
                <View className="home-balance-row">
                  <Text className="home-balance-amount">
                    {formatCurrency(HOME_BALANCE.amount)}
                  </Text>
                  <Text className="home-balance-date">
                    {dayjs(HOME_BALANCE.nextRenewalDate).format("DD/MM")}
                  </Text>
                </View>
              </View>

              <View className="mt-2 mb-4">
                <ListHeading title="Upcoming" link="/insights" />
                <FlatList
                  data={UPCOMING_SUBSCRIPTIONS}
                  renderItem={({ item }) => (
                    <UpcomingSubscriptionCard {...item} />
                  )}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  ListEmptyComponent={<Text className="home-empty-state">No upcoming renewals yet.</Text>}
                />
              </View>

              <ListHeading title="All Subscriptions" link="/subscriptions" />
            </>
          )}
          data={subscriptions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SubscriptionCard 
              {...item} 
              expanded={expandedSubscriptionId === item.id}
              onPress={() => {handleSubscriptionPress(item)}}
              onDelete={handleDeleteSubscription}
            />
          )}
          extraData={expandedSubscriptionId}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View className="h-4" />}
          ListEmptyComponent={<Text className="home-empty-state">No subscriptions yet.</Text>}
          contentContainerClassName="pb-30"
        />

        <CreateSubscriptionModal
            visible={isModalVisible}
            onClose={() => setIsModalVisible(false)}
            onSubmit={handleCreateSubscription}
        />

    </SafeAreaView>
  );
}