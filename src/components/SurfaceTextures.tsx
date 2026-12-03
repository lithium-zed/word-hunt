import React, { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, G, Path, Pattern, Rect } from 'react-native-svg';
import { LOOPING_BACKGROUND_PATHS, MENU_TILE_PATHS } from './surfaceTexturePaths';

export const AMBIENT_TEXTURE_TILE_SIZE = 118;

export function PanelTexture({ isDark, opacity = 0.32 }: { isDark: boolean; opacity?: number }) {
  const patternId = `panel-scanlines-${useId().replace(/:/g, '')}`;

  return (
    <Svg
      style={styles.panel}
      viewBox={isDark ? undefined : '0 0 353 63'}
      preserveAspectRatio={isDark ? undefined : 'xMidYMid slice'}
      pointerEvents="none"
      aria-hidden
      opacity={isDark ? 1 : opacity}
    >
      {isDark ? (
        <>
          <Defs>
            <Pattern id={patternId} width={4} height={4} patternUnits="userSpaceOnUse">
              <Rect width={4} height={2} fill="#FFFFFF" fillOpacity={0.035} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </>
      ) : (
        MENU_TILE_PATHS.map(({ fill, d }) => <Path key={fill} d={d} fill={fill} />)
      )}
    </Svg>
  );
}

export function AmbientScreenTexture({ isDark }: { isDark: boolean }) {
  const patternId = `ambient-screen-${useId().replace(/:/g, '')}`;
  const fills = isDark
    ? { '#E7E7E7': '#243543', '#ADADAD': '#0F1821', white: '#1B2935' }
    : { '#E7E7E7': '#E7E7E7', '#ADADAD': '#ADADAD', white: '#FFFFFF' };

  return (
    <Svg
      width="100%"
      height="100%"
      pointerEvents="none"
      aria-hidden
    >
      <Defs>
        <Pattern
          id={patternId}
          width={AMBIENT_TEXTURE_TILE_SIZE}
          height={AMBIENT_TEXTURE_TILE_SIZE}
          patternUnits="userSpaceOnUse"
        >
          <G transform="scale(0.5)">
            {LOOPING_BACKGROUND_PATHS.map(({ fill, d }) => (
              <Path key={fill} d={d} fill={fills[fill]} />
            ))}
          </G>
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  panel: {
    ...StyleSheet.absoluteFill,
    top: 2,
    left: 2,
    right: 2,
    bottom: 4,
  },
});
