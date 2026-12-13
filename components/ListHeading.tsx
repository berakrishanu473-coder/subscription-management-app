import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'

const ListHeading = ({ title, link }: ListHeadingProps) => {
  return (
    <View className="list-head">
      <Text className="list-title">{title}</Text>

      <TouchableOpacity className="list-action">
        <Link href={link} className="list-action-text">View all</Link>
      </TouchableOpacity>
    </View>
  )
}

export default ListHeading