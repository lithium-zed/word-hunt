import React from 'react';
import { Text, type TextProps } from 'react-native';

type Props = TextProps & {
  className?: string;
};

export default function NdsText({ className, ...props }: Props) {
  return <Text {...props} className={['font-nds12', className].filter(Boolean).join(' ')} />;
}
