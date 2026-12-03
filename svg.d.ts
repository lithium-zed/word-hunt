declare module '*.svg' {
  import type React from 'react';
  import type { SvgProps } from 'react-native-svg';

  const SvgComponent: React.ComponentType<SvgProps>;
  export default SvgComponent;
}
