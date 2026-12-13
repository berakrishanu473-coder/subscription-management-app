import { View, Text, Image, Pressable, Modal } from 'react-native'
import React, { useState } from 'react'
import { formatCurrency, formatStatusLabel, formatSubscriptionDateTime } from '@/lib/utils'
import clsx from 'clsx'
import { icons } from '@/constants/icons'

const SubscriptionCard = ({ id, name, price, currency, billing, color, category, plan, renewalDate, expanded, onPress, paymentMethod, startDate, status, onCancelPress, onDelete }: SubscriptionCardProps) => {
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  return (
    <Pressable onPress={onPress} className={clsx("sub-card", expanded ? "sub-card-expanded" : "bg-card")} style={!expanded && color ? { backgroundColor: color! } : undefined}>
      <View className="sub-head">
        <View className="sub-main">
            <Image source={icons.star} className="sub-icon" />
            <View className="sub-copy">
              <Text numberOfLines={1} className="sub-title">{name}</Text>
              <Text numberOfLines={1} className="sub-meta" ellipsizeMode="tail">
                {category?.trim() || plan?.trim() || (renewalDate ? formatSubscriptionDateTime(renewalDate) : "")}
              </Text>
            </View>
        </View>

        <View className="sub-price-box mr-2">
            <Text className="sub-price">{formatCurrency(price, currency)}</Text>
            <Text className="sub-billing">{billing}</Text>
        </View>

        <Modal
          visible={showDeleteConfirmation}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDeleteConfirmation(false)}
        >
          <Pressable 
            className="flex-1 justify-center items-center bg-black/50"
            onPress={() => setShowDeleteConfirmation(false)}
          >
            <Pressable 
              className="bg-white pl-4 pr-2 py-8 rounded-2xl w-4/5"
              onPress={(event) => event.stopPropagation()}
            >
              <View className='flex flex-row'>
                <Text className="text-lg font-bold mb-3 -mt-2">
                  Cancel & Delete Subscription?
                </Text>

                <Pressable onPress={() => setShowDeleteConfirmation(false)}>
                  <Image source={icons.cross} className="home-add-icon ml-5 -mt-5" />
                </Pressable>
              </View>

              <Text className="mb-5">
                {`Are you sure you want to cancel and delete ${name} subscription?`}
              </Text>

              <View className='flex flex-row justify-between'>
                <Pressable
                  onPress={() => setShowDeleteConfirmation(false)}
                  className='px-2.5 py-1.25 mt-3 rounded-xl bg-black'
                >
                  <Text className='text-white'>Cancel</Text>
                </Pressable>

                <Pressable 
                  onPress={() => onDelete(id)}
                  className='px-3 py-1.25 mt-3 mr-2 rounded-xl bg-green-500'
                >
                  <Text className="text-white font-bold">Yes</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        <Pressable
            onPress={() => setShowDeleteConfirmation(true)}
            className="bg-red-500 px-2.5 py-2 mr-1 ml-3 rounded-lg"
          >
            <Text className="text-white font-semibold">Cancel</Text>
        </Pressable>
      </View>

      {expanded && (
        <View className="sub-body">
          <View className='sub-details'>
            <View className='sub-row'>
              <View className='sub-row-copy'>
                <Text className='sub-label'>Payment:</Text>
                <Text className='sub-value' numberOfLines={1} ellipsizeMode="tail">{paymentMethod?.trim() ?? 'Not provided'}</Text>
              </View>
            </View>

            <View className='sub-row'>
              <View className='sub-row-copy'>
                <Text className='sub-label'>Category:</Text>
                <Text className='sub-value' numberOfLines={1} ellipsizeMode="tail">{category?.trim() || plan?.trim() || 'Not provided'}</Text>
              </View>
            </View>

            <View className='sub-row'>
              <View className='sub-row-copy'>
                <Text className='sub-label'>Start Date:</Text>
                <Text className='sub-value' numberOfLines={1} ellipsizeMode="tail">{startDate ? formatSubscriptionDateTime(startDate) : 'Not provided'}</Text>
              </View>
            </View>

            <View className='sub-row'>
              <View className='sub-row-copy'>
                <Text className='sub-label'>Renewal Date:</Text>
                <Text className='sub-value' numberOfLines={1} ellipsizeMode="tail">{renewalDate ? formatSubscriptionDateTime(renewalDate) : 'Not provided'}</Text>
              </View>
            </View>

            <View className='sub-row'>
              <View className='sub-row-copy'>
                <Text className='sub-label'>Status:</Text>
                <Text className='sub-value' numberOfLines={1} ellipsizeMode="tail">{status ? formatStatusLabel(status) : 'Not provided'}</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </Pressable>
  )
}

export default SubscriptionCard