import React, { forwardRef } from "react";
import { Pressable } from "react-native";
import { TabTriggerSlotProps } from "expo-router/ui";
import { User } from "@/Context/AuthProvider";
import {
  House,
  Settings,
  WalletMinimal,
  MessageSquareMore,
} from "lucide-react-native";
import { Box, useToken } from "@/gluestackComponents";
import { TabName } from "@/app/(tabs)/_layout";

export type TabButtonProps = TabTriggerSlotProps & {
  icon?: TabName;
  user: User | null | undefined;
};

export const TabButton = forwardRef<any, TabButtonProps>(
  ({ user, icon = "explore", children, isFocused, ...props }, ref) => {
    const inactiveHex = useToken("colors", "textSecondary");
    const activeHex = useToken("colors", "textPrimary");

    const color = isFocused ? activeHex : inactiveHex;
    const size = 22;

    const icons = {
      explore: <House width={size} height={size} color={color} />,
      chats: <MessageSquareMore width={size} height={size} color={color} />,
      wallet: <WalletMinimal width={size} height={size} color={color} />,
      config: <Settings width={size} height={size} color={color} />,
    } as const;

    return (
      <Pressable {...props} hitSlop={16} ref={ref}>
        <Box alignItems="center" py="$2" px="$2">
          {icons[icon] || null}

          {isFocused && (
            <Box bg="$primaryDefault" width={5} height={5} borderRadius={3} mt="$1" />
          )}
        </Box>
      </Pressable>
    );
  }
);

TabButton.displayName = "TabButton";
