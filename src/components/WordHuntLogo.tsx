import React from 'react';
import { Circle, G, Path, Rect, Svg, Text as SvgText, type SvgProps } from 'react-native-svg';

const letters = [
  { letter: 'W', x: 53, y: 39, color: '#36baca', rotate: -4, textY: 52 },
  { letter: 'O', x: 109, y: 35, color: '#f2b83c', rotate: 2, textY: 48 },
  { letter: 'R', x: 165, y: 39, color: '#ee7168', rotate: -2, textY: 52 },
  { letter: 'D', x: 221, y: 36, color: '#70bd76', rotate: 3, textY: 49 },
];

export default function WordHuntLogo({ width = 280, height = 128, ...props }: SvgProps) {
  return (
    <Svg
      viewBox="0 0 280 128"
      width={width}
      height={height}
      preserveAspectRatio="xMidYMid meet"
      accessibilityLabel="Word Hunt"
      {...props}
    >
      {letters.map(({ letter, x, y, color, rotate, textY }) => (
        <G key={letter} transform={`rotate(${rotate} ${x} ${y})`}>
          <Rect x={x - 25} y={y - 26} width={50} height={52} rx={7} fill="#34465a" opacity={0.55} />
          <Rect
            x={x - 25}
            y={y - 31}
            width={50}
            height={52}
            rx={7}
            fill={color}
            stroke="#ffffff"
            strokeWidth={4}
          />
          <SvgText
            x={x}
            y={textY}
            fill="#ffffff"
            fontFamily="NDS12"
            fontSize={38}
            fontWeight="700"
            textAnchor="middle"
          >
            {letter}
          </SvgText>
        </G>
      ))}
      <G fill="none" stroke="#20b8cc" strokeWidth={6}>
        <Circle cx={72} cy={96} r={12} />
        <Path d="m81 105 11 11" strokeLinecap="square" />
      </G>
      <SvgText
        x={164}
        y={108}
        fill="#17283b"
        fontFamily="NDS12"
        fontSize={28}
        letterSpacing={9}
        textAnchor="middle"
      >
        HUNT
      </SvgText>
    </Svg>
  );
}
