import React from "react";
import { Platform } from "react-native";
import { VStack, useColorMode, useToken } from "@/gluestackComponents";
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
  // nomes tipo "transparent", "rgba(...)" etc. -> deixa passar
  if (!c.startsWith("#")) return c;
  // #RGB ou #RRGGBB -> ok
  if (c.length === 4 || c.length === 7) return c;
  // #AARRGGBB -> remove alpha para evitar o warn no Android
  if (c.length === 9) return `#${c.slice(3)}`;
  // formato desconhecido -> não passa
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

  // Android só aceita #RRGGBB de forma consistente; sanitiza aqui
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
      bgColor="$background0"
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
    </VStack>
  );
};
