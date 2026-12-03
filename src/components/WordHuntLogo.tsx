import { useId } from 'react';
import Svg, { Circle, Defs, FeDropShadow, Filter, G, Path, Rect, Text } from 'react-native-svg';

export default function WordHuntLogo({ width }: { width: number }) {
  const shadowId = `tile-shadow-${useId().replace(/:/g, '')}`;
  const height = width * (128 / 280);

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 280 128"
      accessibilityLabel="Word Hunt"
      accessibilityRole="image"
    >
      <Defs>
        <Filter id={shadowId} x="-20%" y="-20%" width="140%" height="160%">
          <FeDropShadow dx={0} dy={5} stdDeviation={1.5} floodColor="#34465a" floodOpacity={0.55} />
        </Filter>
      </Defs>

      <G filter={`url(#${shadowId})`}>
        <G transform="rotate(-4 53 39)">
          <Rect x={28} y={13} width={50} height={52} rx={7} fill="#36baca" stroke="#fff" strokeWidth={4} />
          <Text x={53} y={52} fill="#fff" fontFamily="NDS12" fontWeight="700" fontSize={38} textAnchor="middle">
            W
          </Text>
        </G>
        <G transform="rotate(2 109 35)">
          <Rect x={84} y={9} width={50} height={52} rx={7} fill="#f2b83c" stroke="#fff" strokeWidth={4} />
          <Text x={109} y={48} fill="#fff" fontFamily="NDS12" fontWeight="700" fontSize={38} textAnchor="middle">
            O
          </Text>
        </G>
        <G transform="rotate(-2 165 39)">
          <Rect x={140} y={13} width={50} height={52} rx={7} fill="#ee7168" stroke="#fff" strokeWidth={4} />
          <Text x={165} y={52} fill="#fff" fontFamily="NDS12" fontWeight="700" fontSize={38} textAnchor="middle">
            R
          </Text>
        </G>
        <G transform="rotate(3 221 36)">
          <Rect x={196} y={10} width={50} height={52} rx={7} fill="#70bd76" stroke="#fff" strokeWidth={4} />
          <Text x={221} y={49} fill="#fff" fontFamily="NDS12" fontWeight="700" fontSize={38} textAnchor="middle">
            D
          </Text>
        </G>
      </G>

      <G fill="none" stroke="#20b8cc" strokeWidth={6}>
        <Circle cx={72} cy={96} r={12} />
        <Path d="m81 105 11 11" strokeLinecap="square" />
      </G>
      <Text x={164} y={108} fill="#17283b" fontFamily="NDS12" fontWeight="700" fontSize={28} letterSpacing={9} textAnchor="middle">
        HUNT
      </Text>
    </Svg>
  );
}
