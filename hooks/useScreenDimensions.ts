import { useEffect, useState } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

export interface ScreenDimensions {
  width: number;
  height: number;
}

export function useScreenDimensions(): ScreenDimensions {
  const [dimensions, setDimensions] = useState<ScreenDimensions>(() => {
    const { width, height } = Dimensions.get('window');
    return { width, height };
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener(
      'change',
      ({ window }: { window: ScaledSize }) => {
        setDimensions({ width: window.width, height: window.height });
      },
    );
    return () => subscription.remove();
  }, []);

  return dimensions;
}
