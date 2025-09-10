import React, { ReactNode } from "react";

import { StatusBar } from "expo-status-bar";

import { VStack } from "@/gluestackComponents";
import { Colors } from "@/constants/Colors";

import { useSafeAreaInsets } from "react-native-safe-area-context";

type BaseContainerProps = React.ComponentProps<typeof VStack> & {
    children: ReactNode;
    statusBarColor?: string;
    statusBarStyle?: "light" | "auto" | "dark";
};

export const BaseContainer = ({
    children,
    statusBarColor = Colors.white,
    statusBarStyle = "dark",
    ...props
}: BaseContainerProps) => {
    const insets = useSafeAreaInsets();

    const topPadding = insets.top + 8;

    return (
        <VStack
            pt={topPadding}
            margin="4"
            px={12}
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
