import { useState } from "react";
import {
  Menu,
  Pressable,
  Text,
  HStack,
  Box,
} from "@/gluestackComponents";
import { MoreVertical } from "lucide-react-native";
import { Colors } from "@/constants/Colors";

export type ActionMenuItem = {
  key: string;
  label: string;
  icon?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  disabled?: boolean;
  // opcional: você pode adicionar "hidden?: boolean" se quiser controlar visibilidade
};

type Props = {
  items: ActionMenuItem[];
  placement?: "top left" | "top right" | "bottom left" | "bottom right";
  triggerIcon?: React.ReactNode;  // opcional, para trocar o ícone dos 3 pontinhos
};

export function ActionMenu({
  items,
  placement = "bottom right",
  triggerIcon,
}: Props) {
  const [open, setOpen] = useState(false);

  const handleItem = (cb?: () => void, disabled?: boolean) => {
    if (disabled) return;
    setOpen(false);
    cb?.();
  };

  return (
    <Menu
      placement={placement}
      bgColor="$white"
      rounded={12}
      py="$0"
      isOpen={open}
      onClose={() => setOpen(false)}
      trigger={({ ...triggerProps }) => (
        <Pressable
          p="$2"
          rounded="$full"
          alignItems="center"
          justifyContent="center"
          bg="$background100"
          {...triggerProps}
          onPress={() => setOpen(true)}
        >
          {triggerIcon ?? <MoreVertical size={18} color={Colors.gray800} />}
        </Pressable>
      )}
    >
      {items.map((item) => (
        <Menu.Item
          key={item.key}
          onPress={() => handleItem(item.onPress, item.disabled)}
          justifyContent="flex-start"
          alignItems="center"
          backgroundColor="$background0"
          py="$3"
          pl="$4"
          disabled={item.disabled}
        >
          <HStack alignItems="center" gap="$3">
            <Box>{item.icon}</Box>
            <Text
              fontSize={14}
              fontWeight="$medium"
              color={
                item.disabled
                  ? "$text400"
                  : item.danger
                  ? "$negative"
                  : "$text800"
              }
            >
              {item.label}
            </Text>
          </HStack>
        </Menu.Item>
      ))}
    </Menu>
  );
}