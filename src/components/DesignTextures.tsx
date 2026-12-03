import React, { createContext, useContext, useEffect, useId } from 'react';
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
  type SharedValue,
} from 'react-native-reanimated';
import LoopingTextureSvg from '../../assets/figma/looping-background-texture.svg';
import StatusStripSvg from '../../assets/figma/status-strip.svg';

type TextureComponent = React.ComponentType<SvgProps>;
const LOOP_TILE_SIZE = 118;
const LOOP_DURATION = 22_000;
const LoopOffsetContext = createContext<SharedValue<number> | null>(null);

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

export function LoopingBackgroundProvider({ children }: { children: React.ReactNode }) {
  const offset = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    offset.value = withRepeat(
      withTiming(LOOP_TILE_SIZE, { duration: LOOP_DURATION, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(offset);
  }, [offset, reducedMotion]);

  return <LoopOffsetContext.Provider value={offset}>{children}</LoopOffsetContext.Provider>;
}

export function LoopingBackground({ opacity = 0.18 }: { opacity?: number }) {
  const offset = useContext(LoopOffsetContext);
  if (!offset) throw new Error('LoopingBackground must be used inside LoopingBackgroundProvider');

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }, { translateY: offset.value }],
  }));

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
