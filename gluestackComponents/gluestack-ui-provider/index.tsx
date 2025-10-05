// gluestackComponents/gluestack-ui-provider.tsx
import React from 'react';
import { Appearance } from 'react-native';
import { GluestackUIProvider as ThemedProvider } from '@gluestack-ui/themed';
import { OverlayProvider } from '@gluestack-ui/overlay';
import { ToastProvider } from '@gluestack-ui/toast';
import { gluestackUIConfig } from '../gluestack-ui.config';

type Mode = 'light' | 'dark' | 'system';
export function GluestackUIProvider({ children, colorMode = 'dark' }: {children: React.ReactNode; colorMode?: Mode;}) {
  const resolved = colorMode === 'system' ? (Appearance.getColorScheme() ?? 'light') : colorMode;
  return (
    <ThemedProvider config={gluestackUIConfig} colorMode={resolved}>
      <OverlayProvider>
        <ToastProvider>{children}</ToastProvider>
      </OverlayProvider>
    </ThemedProvider>
  );
}
