import React from 'react';
import { Svg, Path } from 'react-native-svg';

import { useToken } from "@/gluestackComponents";

interface AIIconProps {
  width?: number;
  height?: number;
  color?: string;
  isActive?: boolean;
}

export const AIIcon: React.FC<AIIconProps> = ({
  width = 24,
  height = 24,
  color = '$warmGray300',
  isActive = false,
}) => {
  const fillColor = isActive ? '$primaryDefault' : (color === '$primaryDefault' ? '$primaryDefault' : color);

  return (
    <Svg width={width} height={height} viewBox="0 0 82 58" fill="none">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M81.9668 26.2528C81.6131 33.2135 78.3928 39.4217 73.4568 43.7356L59.3251 57.6317C58.5211 58.4221 57.1572 57.8563 57.1572 56.732V51.99C57.1572 50.8577 56.2343 49.9407 55.0959 49.9407L25.1143 49.945C11.8271 49.945 0.950539 39.6829 0.0612357 26.6945C-0.943901 12.0198 10.5498 0 25.3404 0H56.6622C71.1949 0 82.6998 11.8194 81.9668 26.2528ZM55.913 10.5556H25.8236C18.0235 10.5556 11.6626 16.6806 11.3388 24.358C10.9926 32.5788 17.7128 39.3894 25.9868 39.3894H56.0768C63.8762 39.3894 70.2371 33.2644 70.5609 25.5871C70.9078 17.3662 64.187 10.5556 55.913 10.5556ZM56.405 31.2244C52.8228 31.2244 49.9183 28.3381 49.9183 24.778C49.9183 21.2179 52.8228 18.3316 56.405 18.3316C59.9877 18.3316 62.8916 21.2179 62.8916 24.778C62.8916 28.3381 59.9877 31.2244 56.405 31.2244ZM40.9997 31.2244C37.4176 31.2244 34.5136 28.3381 34.5136 24.778C34.5136 21.2179 37.4176 18.3316 40.9997 18.3316C44.5818 18.3316 47.4858 21.2179 47.4858 24.778C47.4858 28.3381 44.5818 31.2244 40.9997 31.2244ZM25.5945 31.2244C22.0117 31.2244 19.1078 28.3381 19.1078 24.778C19.1078 21.2179 22.0117 18.3316 25.5945 18.3316C29.1766 18.3316 32.0811 21.2179 32.0811 24.778C32.0811 28.3381 29.1766 31.2244 25.5945 31.2244Z"
        fill={fillColor}
      />
    </Svg>
  );
};

// Versão alternativa mais simples (mantida para compatibilidade)
export const AIIconSimple: React.FC<AIIconProps> = ({
  width = 24,
  height = 24,
  color = '$primaryDefault',
  isActive = false,
}) => {
  const fillColor = isActive ? "$primaryDefault" : "$text400"; // Tokens para cores

  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 7.5V9M15 7.5C15 8.3 14.3 9 13.5 9S12 8.3 12 7.5 12.7 6 13.5 6 15 6.7 15 7.5ZM3 9V7L9 7.5V9M9 7.5C9 8.3 8.3 9 7.5 9S6 8.3 6 7.5 6.7 6 7.5 6 9 6.7 9 7.5ZM12 15C13.3 15 14.4 15.8 14.8 17H21V19H14.8C14.4 20.2 13.3 21 12 21S9.6 20.2 9.2 19H3V17H9.2C9.6 15.8 10.7 15 12 15Z"
        fill={fillColor}
      />
    </Svg>
  );
};

