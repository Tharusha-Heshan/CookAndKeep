import React from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { Icon, PressableScale } from '@/components/ui';
import { MIN_TOUCH, palettes, shadows } from '@/theme';

/** Same size as the favourite button it sits opposite. */
const SIZE = 40;

/** White round back button that stays readable on top of a photo. */
function BackButton() {
  const navigation = useNavigation();
  return (
    <PressableScale
      onPress={() => navigation.goBack()}
      hitSlop={(MIN_TOUCH - SIZE) / 2}
      pressedScale={0.9}
      accessibilityRole="button"
      accessibilityLabel="Back"
      style={[styles.button, shadows.md]}
    >
      <Icon name="arrow-left" size={20} rawColor={palettes.light.onImageInk} />
    </PressableScale>
  );
}

/** Push transitions shared by every stack: an iOS-style parallax slide. */
export const stackOptions: NativeStackNavigationOptions = {
  animation: 'ios_from_right',
  animationDuration: 320,
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
};

/**
 * Recipe screen header: transparent over the photo, no title (the recipe
 * title is on the page), a back button left and the heart right.
 */
export const detailsOptions: NativeStackNavigationOptions = {
  title: '',
  headerTransparent: true,
  headerShadowVisible: false,
  headerBackVisible: false,
  headerLeft: () => <BackButton />,
};

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // Always white: it sits on a photo in both themes.
    backgroundColor: palettes.light.onImage,
  },
});
