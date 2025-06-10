import { forwardRef } from "react";

import { Pressable } from "react-native";

import { TabTriggerSlotProps } from "expo-router/ui";
import { User } from "@/Context/AuthProvider";

import { House, Settings, WalletMinimal, MessageSquareMore } from "lucide-react-native";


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
                    width={24}
                    height={24}
                    stroke={isFocused ? Colors.primaryDefault : "#A9B1BD"}
                />
            ),
            chats: (
                <MessageSquareMore
                    width={24}
                    height={24}
                    stroke={isFocused ? Colors.primaryDefault : "#A9B1BD"}
                />
            ),
            wallet: (
                <WalletMinimal
                    width={24}
                    height={24}
                    stroke={isFocused ? Colors.primaryDefault : "#A9B1BD"}
                />
            ),
            config: (
                <Settings
                    width={24}
                    height={24}
                    stroke={isFocused ? Colors.primaryDefault : "#A9B1BD"}
                />
            ),
        };

        return (
            <Pressable {...props}>
                <Box alignItems="center" p="$2">
                    {icons[icon] || null}
                    {isFocused && (
                        <Box
                            bg={Colors.primaryDefault}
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
