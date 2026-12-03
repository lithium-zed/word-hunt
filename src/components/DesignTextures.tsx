import React, { useEffect, useId } from 'react';
import { StyleSheet } from 'react-native';
import { Defs, Pattern, Rect, Svg, type SvgProps } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import LoopingTextureSvg from '../../assets/figma/looping-background-texture.svg';
import StatusStripSvg from '../../assets/figma/status-strip.svg';

type TextureComponent = React.ComponentType<SvgProps>;
const LOOP_TILE_SIZE = 118;
const LOOP_DURATION = 22_000;

interface PatternBackgroundProps {
  texture: TextureComponent;
  tileSize: number;
  opacity?: number;
}

function PatternBackground({ texture: Texture, tileSize, opacity = 1 }: PatternBackgroundProps) {
  const id = `texture-${useId().replace(/:/g, '')}`;

  return (
    <Svg
      width="100%"
      height="100%"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <Pattern id={id} x={0} y={0} width={tileSize} height={tileSize} patternUnits="userSpaceOnUse">
          <Texture x={0} y={0} width={tileSize} height={tileSize} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </Svg>
  );
}

export function LoopingBackground({
  opacity = 0.18,
  active = true,
}: {
  opacity?: number;
  active?: boolean;
}) {
  const offset = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }, { translateY: offset.value }],
  }));

  useEffect(() => {
    if (reducedMotion || !active) return;
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared values drive the background loop.
    offset.value = withRepeat(
      withTiming(LOOP_TILE_SIZE, { duration: LOOP_DURATION, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(offset);
  }, [active, offset, reducedMotion]);

  return (
    <Animated.View pointerEvents="none" style={[styles.loopingViewport, animatedStyle]}>
      <PatternBackground texture={LoopingTextureSvg} tileSize={LOOP_TILE_SIZE} opacity={opacity} />
    </Animated.View>
  );
}

export function StatusStripArtwork() {
  return <StatusStripSvg width="100%" height="100%" preserveAspectRatio="none" />;
}

const styles = StyleSheet.create({
  loopingViewport: {
    position: 'absolute',
    top: -LOOP_TILE_SIZE,
    right: -LOOP_TILE_SIZE,
    bottom: -LOOP_TILE_SIZE,
    left: -LOOP_TILE_SIZE,
  },
});
