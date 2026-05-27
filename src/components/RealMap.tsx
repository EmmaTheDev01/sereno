import { Coordinate, useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/use-theme';
import { SymbolView } from 'expo-symbols';
import React from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';

// Try to safely import MapView from react-native-maps
let MapView: any;
let Marker: any;
let Polyline: any;

if (Platform.OS !== 'web') {
  try {
    const MapsModule = require('react-native-maps');
    MapView = MapsModule.default || MapsModule;
    Marker = MapsModule.Marker;
    Polyline = MapsModule.Polyline;
  } catch (err) {
    console.warn('react-native-maps failed to load on native:', err);
  }
}

interface RealMapProps {
  userCoords: Coordinate;
  restaurantCoords: Coordinate;
  driverCoords?: Coordinate;
  height?: number;
  interactive?: boolean;
  onMapPress?: (coords: Coordinate) => void;
}

export function RealMap({
  userCoords,
  restaurantCoords,
  driverCoords,
  height = 200,
  interactive = true,
  onMapPress,
}: RealMapProps) {
  const theme = useTheme();
  const { activeTheme } = useApp();

  // Premium map styling for Google Maps (Native) matching Sereno coffee theme
  const coffeeMapStyle = activeTheme === 'dark' ? [
    { "elementType": "geometry", "stylers": [{ "color": "#21140e" }] },
    { "elementType": "labels.text.stroke", "stylers": [{ "color": "#21140e" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#d7b89b" }] },
    { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "color": "#6b3f2a" }] },
    { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#3b2417" }] },
    { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{ "color": "#21140e" }] },
    { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#d7b89b80" }] },
    { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#120a06" }] }
  ] : [
    { "elementType": "geometry", "stylers": [{ "color": "#f3e7d8" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#6b3f2a" }] },
    { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#ffffff" }] },
    { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{ "color": "#e0d3c5" }] },
    { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#d7c6b4" }] }
  ];

  // Native map rendering using react-native-maps
  if (Platform.OS !== 'web' && MapView) {
    const initialRegion = {
      latitude: (userCoords.latitude + restaurantCoords.latitude) / 2,
      longitude: (userCoords.longitude + restaurantCoords.longitude) / 2,
      latitudeDelta: Math.abs(userCoords.latitude - restaurantCoords.latitude) * 1.8 || 0.03,
      longitudeDelta: Math.abs(userCoords.longitude - restaurantCoords.longitude) * 1.8 || 0.03,
    };

    const handlePress = (e: any) => {
      if (interactive && onMapPress && e.nativeEvent?.coordinate) {
        onMapPress(e.nativeEvent.coordinate);
      }
    };

    return (
      <View style={[styles.container, { height }]}>
        <MapView
          style={StyleSheet.absoluteFillObject}
          initialRegion={initialRegion}
          customMapStyle={coffeeMapStyle}
          onPress={handlePress}
          scrollEnabled={interactive}
          zoomEnabled={interactive}
          pitchEnabled={false}
          rotateEnabled={false}
        >
          {/* Restaurant Marker */}
          <Marker coordinate={restaurantCoords} title="Kigali Heights Shop">
            <View style={[styles.markerBubble, { backgroundColor: theme.primary }]}>
              <SymbolView tintColor={theme.background} name="house.fill" size={14} />
            </View>
          </Marker>

          {/* User Address Marker */}
          <Marker coordinate={userCoords} title="Your Location">
            <View style={[styles.markerBubble, { backgroundColor: theme.accent }]}>
              <SymbolView tintColor="#fff" name="mappin" size={14} />
            </View>
          </Marker>

          {/* Optional Driver Marker */}
          {driverCoords && (
            <Marker coordinate={driverCoords} title="Delivery Driver">
              <View style={[styles.markerBubble, { backgroundColor: '#2e7d32' }]}>
                <SymbolView tintColor="#fff" name="bicycle" size={14} />
              </View>
            </Marker>
          )}

          {/* Polyline Route */}
          <Polyline
            coordinates={[
              restaurantCoords,
              driverCoords || userCoords,
              ...(driverCoords ? [userCoords] : []),
            ]}
            strokeColor={theme.accent}
            strokeWidth={3}
            lineDashPattern={Platform.OS === 'android' ? undefined : [5, 5]}
          />
        </MapView>
      </View>
    );
  }

  // High-fidelity fallback styling for Web/Canvas or missing maps library
  const canvasWidth = Dimensions.get('window').width - 32;
  const project = (lat: number, lon: number) => {
    // Project points relative to central restaurant
    const scale = 2500;
    return {
      x: canvasWidth / 2 + (lon - restaurantCoords.longitude) * scale,
      y: height / 2 - (lat - restaurantCoords.latitude) * scale,
    };
  };

  const restPt = project(restaurantCoords.latitude, restaurantCoords.longitude);
  const userPt = project(userCoords.latitude, userCoords.longitude);
  const driverPt = driverCoords ? project(driverCoords.latitude, driverCoords.longitude) : null;

  const handleWebPress = (e: any) => {
    if (interactive && onMapPress) {
      const { locationX, locationY } = e.nativeEvent;
      const scale = 2500;
      const lon = restaurantCoords.longitude + (locationX - canvasWidth / 2) / scale;
      const lat = restaurantCoords.latitude - (locationY - height / 2) / scale;
      onMapPress({ latitude: lat, longitude: lon });
    }
  };

  return (
    <View style={[styles.container, { height, backgroundColor: activeTheme === 'dark' ? '#160d08' : '#f7f0e8' }]}>
      <Pressable style={styles.webCanvas} onPress={handleWebPress}>
        {/* Abstract Web Grid Lines to represent streets */}
        <View style={[styles.webStreet, { width: 2, height: '100%', left: '30%', backgroundColor: theme.border + '15' }]} />
        <View style={[styles.webStreet, { width: 2, height: '100%', left: '65%', backgroundColor: theme.border + '15' }]} />
        <View style={[styles.webStreet, { height: 2, width: '100%', top: '40%', backgroundColor: theme.border + '15' }]} />
        <View style={[styles.webStreet, { height: 2, width: '100%', top: '75%', backgroundColor: theme.border + '15' }]} />

        {/* Route Path (SVG replacement) */}
        {userPt.x > 0 && userPt.y > 0 && (
          <View style={[
            styles.webRouteLine,
            {
              left: restPt.x,
              top: restPt.y,
              width: Math.sqrt(Math.pow(userPt.x - restPt.x, 2) + Math.pow(userPt.y - restPt.y, 2)),
              transform: [
                { rotate: `${Math.atan2(userPt.y - restPt.y, userPt.x - restPt.x) * (180 / Math.PI)}deg` }
              ],
              borderColor: theme.accent,
            }
          ]} />
        )}

        {/* Restaurant Pin */}
        <View style={[styles.webMarker, { left: restPt.x - 16, top: restPt.y - 16, backgroundColor: theme.primary }]}>
          <SymbolView tintColor={theme.background} name="house.fill" size={12} />
        </View>

        {/* User Pin */}
        {userPt.x > 0 && userPt.y > 0 && (
          <View style={[styles.webMarker, { left: userPt.x - 16, top: userPt.y - 16, backgroundColor: theme.accent }]}>
            <SymbolView tintColor="#fff" name="mappin" size={12} />
          </View>
        )}

        {/* Optional Driver Pin */}
        {driverPt && (
          <View style={[styles.webMarker, { left: driverPt.x - 16, top: driverPt.y - 16, backgroundColor: '#2e7d32' }]}>
            <SymbolView tintColor="#fff" name="bicycle" size={12} />
          </View>
        )}

        {interactive && (
          <View style={styles.interactiveIndicator}>
            <SymbolView tintColor={theme.textSecondary} name="hand.tap" size={11} />
            <ThemedText style={{ color: theme.textSecondary, fontSize: 10, fontWeight: '700', marginLeft: 4 }}>
              Tap map canvas to reposition pin
            </ThemedText>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: 'rgba(215, 184, 155, 0.15)',
  },
  markerBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  webCanvas: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  webStreet: {
    position: 'absolute',
  },
  webRouteLine: {
    position: 'absolute',
    height: 0,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    transformOrigin: '0% 0%',
    opacity: 0.8,
  },
  webMarker: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    zIndex: 10,
  },
  interactiveIndicator: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(29, 18, 12, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
});
