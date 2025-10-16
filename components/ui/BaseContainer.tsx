import React from "react";
import { Platform } from "react-native";
import { VStack, useColorMode, useToken, Box } from "@/gluestackComponents";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type BaseContainerProps = React.ComponentProps<typeof VStack> & {
  children: React.ReactNode;
  statusBarColor?: string;
  statusBarStyle?: "light" | "auto" | "dark";
  disableBottomSafePadding?: boolean;
};

function sanitizeAndroidHex(color?: string): string | undefined {
  if (!color || typeof color !== "string") return undefined;
  const c = color.trim();
  if (!c) return undefined;
  if (!c.startsWith("#")) return c;          // allow named/rgba
  if (c.length === 4 || c.length === 7) return c; // #RGB or #RRGGBB
  if (c.length === 9) return `#${c.slice(3)}`;    // strip alpha for Android
  return undefined;
}

export const BaseContainer = ({
  children,
  statusBarColor = "$background0",
  statusBarStyle = "auto",
  disableBottomSafePadding = false,
  ...props
}: BaseContainerProps) => {
  const { colorMode } = useColorMode();
  const insets = useSafeAreaInsets();

  const resolvedStyle =
    statusBarStyle === "auto" ? (colorMode === "dark" ? "light" : "dark") : statusBarStyle;

  const isToken =
    typeof statusBarColor === "string" && statusBarColor.startsWith("$");
  const tokenKey = (isToken ? statusBarColor.slice(1) : "background0") as any;
  const [tokenHex] = useToken("colors", [tokenKey]);
  const resolvedSBColor = isToken ? tokenHex : statusBarColor;

  const androidBg =
    Platform.OS === "android" ? sanitizeAndroidHex(resolvedSBColor) : undefined;

  const topPadding = insets.top + 8;
  const bottomPadding = disableBottomSafePadding ? 0 : insets.bottom;
  const horizontalPadding = Math.max(12, insets.left, insets.right);

  return (
    <VStack
      pt={topPadding}
      pb={bottomPadding}
      px={horizontalPadding}
      flex={1}
      bg="$background0"
      position="relative"   // necessário para o overlay absoluto
      zIndex={1}
      {...props}
    >
      <StatusBar
        style={resolvedStyle}
        backgroundColor={androidBg}
        animated
        translucent
      />

      {children}

      {/* Overlay sutil apenas no modo dark */}
      {colorMode === "dark" && (
        <Box
          position="absolute"
          left={0}
          right={0}
          top={0}
          bottom={0}
          bg="rgba(0,0,0,0.32)"  // ajuste a intensidade (0.04–0.12)
          pointerEvents="none"    // não bloqueia toques
        />
      )}
    </VStack>
  );
};
