import React from "react";

import { Pressable, HStack, Text, Box, VStack } from "@/gluestackComponents";

import { ChevronRight, LucideIcon, UserRoundX } from "lucide-react-native";

import { Colors } from "@/constants/Colors";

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
import { Paragraph } from "@/components/typography";

export type Category = {
    iconColor: string;
    backgroundColor: string;
    iconComponent:
        | LucideIcon
        | React.ComponentType<{ size: number; color: string }>;
    textColor?: string;
    label?: string;
};

// Mapeamento de estilos para as categorias
const categoryStyles: Record<string, Category> = {
    notifications: {
        iconColor: "#1890FF", // Azul
        backgroundColor: "#E6F7FF",
        iconComponent: Bell,
    },
    setValues: {
        iconColor: "#FA8C16", // Laranja
        backgroundColor: "#FFF7E6",
        iconComponent: BadgePercent,
    },
    permissions: {
        iconColor: "#52C41A", // Verde
        backgroundColor: "#F6FFED",
        iconComponent: Shield,
    },
    conversations: {
        iconColor: "#13C2C2", // Ciano
        backgroundColor: "#E6FFFB",
        iconComponent: MessageCircle,
    },
    accountType: {
        iconColor: "#722ED1", // Roxo
        backgroundColor: "#F9F0FF",
        iconComponent: User,
    },
    privacy: {
        iconColor: "#F5222D", // Vermelho
        backgroundColor: "#FFF1F0",
        iconComponent: ShieldCheck,
    },
    security: {
        iconColor: "#000000", // Preto
        backgroundColor: "#F0F0F0",
        iconComponent: Lock,
    },
    help: {
        iconColor: "#A0D911", // Verde limão
        backgroundColor: "#FCFFE6",
        iconComponent: HelpCircle,
    },
    language: {
        iconColor: "#2F54EB", // Azul escuro
        backgroundColor: "#F0F5FF",
        iconComponent: Globe,
    },
    inviteFriends: {
        iconColor: "#EB2F96", // Rosa
        backgroundColor: "#FFF0F6",
        iconComponent: UserPlus,
    },
    invitePersonalities: {
        iconColor: "#D43808", // Laranja avermelhado
        backgroundColor: "#FFF2E8",
        iconComponent: HandCoins,
    },
    about: {
        iconColor: "#595959", // Cinza escuro
        backgroundColor: "#FAFAFA",
        iconComponent: CircleAlert,
    },
    signOut: {
        iconColor: "#FF3B30", // Vermelho padrão para sair
        backgroundColor: "#FFF1F0",
        iconComponent: LogOut,
    },
    deleteAccount: {
        iconColor: "#FF3B30", // Vermelho padrão para sair
        backgroundColor: "#FFF1F0",
        iconComponent: UserRoundX,
        textColor: "#FF3B30",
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
    const IconComponent =
        itemStyle && "iconComponent" in itemStyle && itemStyle.iconComponent
            ? itemStyle.iconComponent
            : OriginalIcon;

    return (
        <Pressable onPress={onPress}>
            <HStack gap="$4" alignItems="center" px="$1">
                <Box
                    width={36}
                    height={36}
                    borderRadius={18}
                    alignItems="center"
                    justifyContent="center"
                    backgroundColor={
                        itemStyle?.backgroundColor || Colors.gray100
                    }
                    style={{
                        shadowColor: itemStyle?.iconColor || "#000",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.2,
                        shadowRadius: 3,
                        elevation: 0,
                    }}
                >
                    {IconComponent && (
                        <IconComponent
                            size={20}
                            color={itemStyle?.iconColor || Colors.gray800}
                        />
                    )}
                </Box>
                <VStack flex={1}>
                    <HStack alignItems="center" space="xs">
                        <Paragraph size="md" color={itemStyle?.textColor}>
                            {title}
                        </Paragraph>
                        {itemStyle?.label && (
                            <Box
                                px="$1.5"
                                py="$0.5"
                                borderRadius={4}
                                backgroundColor={`${itemStyle.iconColor || Colors.gray800}20`} // 20% de opacidade
                            >
                                <Paragraph
                                    size="2xs"
                                    color={
                                        itemStyle.iconColor || Colors.gray800
                                    }
                                >
                                    {itemStyle?.label}
                                </Paragraph>
                            </Box>
                        )}
                    </HStack>
                </VStack>
                <ChevronRight size={20} color={Colors.gray300} />
            </HStack>
        </Pressable>
    );
};
