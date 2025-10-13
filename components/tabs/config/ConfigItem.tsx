import React from "react";
import {
  Pressable,
  HStack,
  Text,
  Box,
  VStack,
  Icon,
  useToken,
} from "@/gluestackComponents";
import { ChevronRight, LucideIcon, UserRoundX } from "lucide-react-native";

// Importar os ícones necessários para as categorias
import {
  Bell,
  Shield,
  MessageCircle,
  HandCoins,
  User,
  UserPlus,
  HelpCircle,
  LogOut,
  Lock,
  ShieldCheck,
  Globe,
  CircleAlert,
  BadgePercent,
} from "lucide-react-native";
import { ConfigTitle, Paragraph } from "@/components/typography";

export type Category = {
  iconColor: string;         // ex.: "$blue500"
  backgroundColor: string;   // ex.: "$blue50"
  iconComponent: LucideIcon | React.ComponentType<{ size: number; color: string }>;
  textColor?: string;        // token opcional para o texto
  label?: string;
};

// Mapeamento de estilos para as categorias (somente tokens)
const categoryStyles: Record<string, Category> = {
  notifications: {
    iconColor: "$blue500",
    backgroundColor: "$backgroundLightInfo",
    iconComponent: Bell,
  },
  setValues: {
    iconColor: "$amber500",
    backgroundColor: "$yellow50",
    iconComponent: BadgePercent,
  },
  permissions: {
    iconColor: "$lime600",
    backgroundColor: "$lime50",
    iconComponent: Shield,
  },
  conversations: {
    iconColor: "$cyan500",
    backgroundColor: "$cyan50",
    iconComponent: MessageCircle,
  },
  accountType: {
    iconColor: "$violet700",
    backgroundColor: "$violet50",
    iconComponent: User,
  },
  privacy: {
    iconColor: "$error500",
    backgroundColor: "$backgroundLightError",
    iconComponent: ShieldCheck,
  },
  security: {
    iconColor: "$text900",
    backgroundColor: "$backgroundLight100",
    iconComponent: Lock,
  },
  help: {
    iconColor: "$lime500",
    backgroundColor: "$yellow50",
    iconComponent: HelpCircle,
  },
  language: {
    iconColor: "$blue600",
    backgroundColor: "$blue50",
    iconComponent: Globe,
  },
  inviteFriends: {
    iconColor: "$pink500",
    backgroundColor: "$pink50",
    iconComponent: UserPlus,
  },
  invitePersonalities: {
    iconColor: "$orange700",
    backgroundColor: "$orange50",
    iconComponent: HandCoins,
  },
  about: {
    iconColor: "$secondary500",
    backgroundColor: "$trueGray50",
    iconComponent: CircleAlert,
  },
  signOut: {
    iconColor: "$error500",
    backgroundColor: "$backgroundLightError",
    iconComponent: LogOut,
  },
  deleteAccount: {
    iconColor: "$error500",
    backgroundColor: "$backgroundLightError",
    iconComponent: UserRoundX,
    textColor: "$error500",
  },
};

export const ConfigItem = ({
  title,
  icon: OriginalIcon,
  onPress,
  category,
}: {
  title: string;
  icon: React.ComponentType<{ size: number; color: string }> | LucideIcon;
  onPress: () => void;
  category?: keyof typeof categoryStyles;
}) => {
  const itemStyle = category ? categoryStyles[category] : undefined;

  // Normaliza nomes de tokens (removendo "$") para resolver HEX quando necessário
  const iconColorToken = (itemStyle?.iconColor ?? "$iconColor").replace("$", "");
  const bgToken = (itemStyle?.backgroundColor ?? "$background100").replace("$", "");
  const [iconHex, bgHex, chevronHex] = useToken("colors", [
    iconColorToken,
    bgToken,
    "text400",
  ]);

  const IconComponent =
    itemStyle?.iconComponent ? itemStyle.iconComponent : OriginalIcon;

  return (
    <Pressable onPress={onPress}>
      <HStack gap="$4" alignItems="center" px="$1">
        <Box
          width={36}
          height={36}
          borderRadius={18}
          alignItems="center"
          justifyContent="center"
          bg={`$${bgToken}` as any} 
          // Sombras exigem hexa real:
          style={{
            shadowColor: iconHex,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 3,
            elevation: 0,
          }}
        >
          {IconComponent ? (
            <Icon as={IconComponent} size="md" color={`$${iconColorToken}` as any} />
          ) : null}
        </Box>

        <VStack flex={1}>
          <HStack alignItems="center" space="xs">
            <ConfigTitle color={itemStyle?.textColor ?? "$text800"}>
              {title}
            </ConfigTitle>

            {itemStyle?.label && (
              <Box
                px="$1.5"
                py="$0.5"
                borderRadius={4}
                style={{ backgroundColor: `${iconHex}33` }}
              >
                <Paragraph size="2xs" color={`$${iconColorToken}` as any}>
                  {itemStyle.label}
                </Paragraph>
              </Box>
            )}
          </HStack>
        </VStack>

        <Icon as={ChevronRight} />
      </HStack>
    </Pressable>
  );
};
