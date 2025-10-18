import { useState } from "react";
import { Menu, Pressable, Text, HStack, Box, useToken } from "@/gluestackComponents";
import { MoreVertical } from "lucide-react-native";

export type ActionMenuItem = {
  key: string;
  label: string;
  icon?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  disabled?: boolean;
  /** Opcional: força a cor do texto com um token, ex: "$primaryDefault" ou "$negative" */
  labelColorToken?: string;
  // opcional: você pode adicionar "hidden?: boolean" se quiser controlar visibilidade
};

type Props = {
  items: ActionMenuItem[];
  placement?: "top left" | "top right" | "bottom left" | "bottom right";
  triggerIcon?: React.ReactNode; // opcional, para trocar o ícone dos 3 pontinhos
};

export function ActionMenu({
  items,
  placement = "bottom right",
  triggerIcon,
}: Props) {
  const [open, setOpen] = useState(false);
  const iconColor = useToken("colors", "iconColor");

  const handleItem = (cb?: () => void, disabled?: boolean) => {
    if (disabled) return;
    setOpen(false);
    cb?.();
  };

  return (
    <Menu
      placement={placement}
      bgColor="$surface"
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
          {triggerIcon ?? <MoreVertical size={18} color={iconColor} />}
        </Pressable>
      )}
    >
      {items.map((item) => (
        <Menu.Item
          key={item.key}
          onPress={() => handleItem(item.onPress, item.disabled)}
          justifyContent="flex-start"
          alignItems="center"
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
                  ? "$textSecondary"
                  : item.labelColorToken // prioridade para cor explícita
                  ? (item.labelColorToken as any)
                  : item.danger
                  ? "$negative"
                  : "$textPrimary"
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
