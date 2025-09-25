import React, { ReactNode } from "react";

import { StatusBar } from "expo-status-bar";

import { VStack } from "@/gluestackComponents";
import { Colors } from "@/constants/Colors";

import { useSafeAreaInsets } from "react-native-safe-area-context";

type BaseContainerProps = React.ComponentProps<typeof VStack> & {
    children: ReactNode;
    statusBarColor?: string;
    statusBarStyle?: "light" | "auto" | "dark";
    disableBottomSafePadding?: boolean;
};

export const BaseContainer = ({
    children,
    statusBarColor = Colors.white,
    statusBarStyle = "dark",
    disableBottomSafePadding = false,
    ...props
}: BaseContainerProps) => {
    const insets = useSafeAreaInsets();

    const topPadding = insets.top + 8;
    const bottomPadding = disableBottomSafePadding ? 0 : insets.bottom;
    const horizontalPadding = Math.max(12, insets.left, insets.right);

    return (
        <VStack
            pt={topPadding}
            pb={bottomPadding}
            px={horizontalPadding}
            flex={1}
            bgColor="#fff"
            zIndex={1}
            {...props}
        >
            <StatusBar
                style={statusBarStyle}
                backgroundColor={statusBarColor}
                animated
                translucent
            />
            {children}
        </VStack>
    );
};
