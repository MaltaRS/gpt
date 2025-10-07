import { forwardRef } from "react";

import { Pressable } from "react-native";

import { TabTriggerSlotProps } from "expo-router/ui";
import { User } from "@/Context/AuthProvider";

import {
    House,
    Settings,
    WalletMinimal,
    MessageSquareMore,
} from "lucide-react-native";

import { Box } from "@/gluestackComponents";

import { Colors } from "@/constants/Colors";

import { TabName } from "@/app/(tabs)/_layout";

export type TabButtonProps = TabTriggerSlotProps & {
    icon?: TabName;
    user: User | null | undefined;
};

export const TabButton = forwardRef(
    (
        {
            user,
            icon = "explore",
            children,
            isFocused,
            ...props
        }: TabButtonProps,
        ref,
    ) => {
        const icons = {
            explore: (
                <House
                    width={22}
                    height={22}
                    stroke={isFocused ? Colors.gray800 : Colors.gray500}
                />
            ),
            chats: (
                <MessageSquareMore
                    width={22}
                    height={22}
                    stroke={isFocused ? Colors.gray800 : Colors.gray500}
                />
            ),
            wallet: (
                <WalletMinimal
                    width={22}
                    height={22}
                    stroke={isFocused ? Colors.gray800 : Colors.gray500}
                />
            ),
            config: (
                <Settings
                    width={22}
                    height={22}
                    stroke={isFocused ? Colors.gray800 : Colors.gray500}
                />
            ),
        };

        return (
            <Pressable {...props} hitSlop={16} >
                <Box alignItems="center" py="$2" px="$2" bg="$background0">
                    {icons[icon] || null}
                    {isFocused && (
                        <Box
                            bg="$primaryDefault"
                            width={5}
                            height={5}
                            borderRadius={3}
                            mt="$1"
                        />
                    )}
                </Box>
            </Pressable>
        );
    },
);

TabButton.displayName = "TabButton";
