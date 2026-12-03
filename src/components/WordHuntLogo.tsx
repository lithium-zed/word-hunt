import React from 'react';
import { Image, type ImageProps } from 'expo-image';
import type { ImageStyle } from 'react-native';

type WordHuntLogoProps = Omit<ImageProps, 'source' | 'style'> & {
  width?: ImageStyle['width'];
  height?: ImageStyle['height'];
  style?: ImageProps['style'];
};

export default function WordHuntLogo({
  width = 280,
  height = 128,
  style,
  ...props
}: WordHuntLogoProps) {
  return (
    <Image
      source={require('../../assets/images/word-hunt-logo.png')}
      style={[{ width, height }, style]}
      contentFit="contain"
      accessibilityLabel="Word Hunt"
      accessible
      {...props}
    />
  );
}
