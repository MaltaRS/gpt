import React, { ReactNode } from "react";

import { VStack, useColorMode, useToken } from "@/gluestackComponents";

import { StatusBar } from "expo-status-bar";

import { Colors, colorVar } from "@/constants/Colors";

import { useSafeAreaInsets } from "react-native-safe-area-context";


type BaseContainerProps = React.ComponentProps<typeof VStack> & {
  children: React.ReactNode;
  statusBarColor?: string;
  statusBarStyle?: "light" | "auto" | "dark";
  disableBottomSafePadding?: boolean;
};


export const BaseContainer = ({
  children,
  statusBarColor = "$background0",
  statusBarStyle = "auto",
  disableBottomSafePadding = false,
  ...props
}: BaseContainerProps) => {
    const { colorMode } = useColorMode();
    const insets = useSafeAreaInsets();
    const isToken = typeof statusBarColor === "string" && statusBarColor.startsWith("$");
    const tokenKey = (isToken ? statusBarColor.slice(1) : "background0") as Parameters<typeof useToken>[1];
    const tokenHex = useToken("colors", tokenKey);
    const resolvedSBColor = isToken ? tokenHex : statusBarColor;
    const resolvedStyle =
        statusBarStyle === "auto" ? (colorMode === "dark" ? "light" : "dark") : statusBarStyle;         

    const topPadding = insets.top + 8;
    const bottomPadding = disableBottomSafePadding ? 0 : insets.bottom;
    const horizontalPadding = Math.max(12, insets.left, insets.right);
const Debug = () => { const { colorMode } = useColorMode(); console.log('mode =>', colorMode); return null; };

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
                style={statusBarStyle}
                backgroundColor={resolvedSBColor} 
                animated
                translucent
            />
            {children}
        </VStack>
    );
};
