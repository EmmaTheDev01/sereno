import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';

export default function ExploreRedirectScreen() {
  useEffect(() => {
    // Automatically redirect to the discover map tab
    router.replace('/discover');
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#3b2417' }}>
      <ActivityIndicator size="large" color="#f3e7d8" />
    </View>
  );
}
