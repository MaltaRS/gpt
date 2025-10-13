// gluestackComponents/gluestack-ui-provider.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { Appearance, StatusBar } from 'react-native';
import { GluestackUIProvider as ThemedProvider } from '@gluestack-ui/themed';
import { OverlayProvider } from '@gluestack-ui/overlay';
import { ToastProvider } from '@gluestack-ui/toast';
import { gluestackUIConfig } from '../gluestack-ui.config';
import { useColorMode as useStyledColorMode } from '@gluestack-style/react';

type Mode = 'light' | 'dark' | 'system';

export function GluestackUIProvider({
  children,
  colorMode = 'system', // troque para 'system' p/ seguir o SO
}: {
  children: React.ReactNode;
  colorMode?: Mode;
}) {
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(
    (Appearance.getColorScheme() ?? 'light') as 'light' | 'dark'
  );

  useEffect(() => {
    if (colorMode !== 'system') return;
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme((colorScheme ?? 'light') as 'light' | 'dark');
    });
    return () => sub.remove();
  }, [colorMode]);

  const effectiveMode = useMemo<'light' | 'dark'>(() => {
    return colorMode === 'system' ? systemScheme : colorMode;
  }, [colorMode, systemScheme]);

  return (
    <ThemedProvider config={gluestackUIConfig} colorMode={effectiveMode}>
      <StatusBar barStyle={effectiveMode === 'dark' ? 'light-content' : 'dark-content'} />
      <OverlayProvider>
        <ToastProvider>{children}</ToastProvider>
      </OverlayProvider>
    </ThemedProvider>
  );
}

export const useColorMode = useStyledColorMode;
