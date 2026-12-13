import { View, Text } from 'react-native'
import React, { useMemo } from 'react'
import { styled } from "nativewind";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { useSubscriptionStore } from '@/lib/subscriptionStore';
import { BarChart } from 'react-native-gifted-charts';

const SafeAreaView = styled(RNSafeAreaView);

const Insights = () => {
  const { subscriptions } = useSubscriptionStore();

  const monthlyChartData = useMemo(() => {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      );

      const count = subscriptions.filter((sub) => {
        if (!sub.startDate) return false;

        const startDate = new Date(sub.startDate);

        return (
          startDate.getMonth() === date.getMonth() &&
          startDate.getFullYear() === date.getFullYear()
        );
      }).length;

      return {
        value: count,
        label: date.toLocaleString('en-US', { month: 'short' }),
      };
    });
  }, [subscriptions]);

  const subscriptionPriceData = useMemo(() => {
    return subscriptions.map((sub) => ({
      value: Number(sub.price),
      label: sub.name.length > 8
        ? `${sub.name.slice(0, 8)}...`
        : sub.name,
      frontColor: '#ea7a53',
    }));
  }, [subscriptions]);

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <View className="bg-white rounded-2xl p-4 mt-4 mb-5">
        <Text className="text-lg font-bold mb-4">
          Monthly Subscriptions
        </Text>

        <BarChart
          data={monthlyChartData}
          height={180}
          barWidth={28}
          spacing={24}
          noOfSections={4}
          maxValue={Math.max(
            1,
            ...monthlyChartData.map((item) => item.value + 1)
          )}
          frontColor="#ea7a53"
          showValuesAsTopLabel
        />
      </View>

      <View className="bg-white rounded-2xl p-4 mt-5">
        <Text className="text-lg font-bold mb-4">
          Subscription-wise Price
        </Text>

        {subscriptionPriceData.length > 0 ? (
          <BarChart
            data={subscriptionPriceData}
            height={180}
            barWidth={28}
            spacing={24}
            noOfSections={4}
            maxValue={Math.max(
              1,
              ...subscriptionPriceData.map((item) => item.value + 1)
            )}
            showValuesAsTopLabel
            frontColor="#ea7a53"
            yAxisLabelPrefix="$"
          />
        ) : (
          <Text className="text-gray-500">
            No subscriptions available.
          </Text>
        )}
      </View>
    </SafeAreaView>
  )
}

export default Insights