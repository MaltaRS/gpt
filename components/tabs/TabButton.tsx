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

const ICON_COLOR_TOKEN = "text700" as const; 

export const TabButton = forwardRef<any, TabButtonProps>(
  ({ user, icon = "explore", children, isFocused, ...props }, ref) => {
    const iconHex = useToken("colors", ICON_COLOR_TOKEN); 
    const size = 22;

    const icons = {
      explore: <House width={size} height={size} color={iconHex} />,
      chats: <MessageSquareMore width={size} height={size} color={iconHex} />,
      wallet: <WalletMinimal width={size} height={size} color={iconHex} />,
      config: <Settings width={size} height={size} color={iconHex} />,
    } as const;

    return (
      <Pressable {...props} hitSlop={16} ref={ref}>
        <Box alignItems="center" py="$2" px="$2" bg="$background0">
          {icons[icon] || null}

          {isFocused && (
            <Box bg="$bluePrimary" width={5} height={5} borderRadius={3} mt="$1" />
          )}
        </Box>
      </Pressable>
    );
  }
);

TabButton.displayName = "TabButton";
