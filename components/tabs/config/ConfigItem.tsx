import React from "react";

import {Pressable, HStack, Text, Box, VStack, useToken} from "@/gluestackComponents";

import {ChevronRight, LucideIcon, UserRoundX} from "lucide-react-native";

import {Colors} from "@/constants/Colors";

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
import {Paragraph} from "@/components/typography";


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
        iconColor: "$darkBlue400", // Azul
        backgroundColor: "$backgroundLightInfo",
        iconComponent: Bell,
    },
    setValues: {
        iconColor: "$amber500", // Laranja
        backgroundColor: "$yellow50",
        iconComponent: BadgePercent,
    },
    permissions: {
        iconColor: "$lime600", // Verde
        backgroundColor: "$lime50",
        iconComponent: Shield,
    },
    conversations: {
        iconColor: "$cyan500", // Ciano
        backgroundColor: "$cyan50",
        iconComponent: MessageCircle,
    },
    accountType: {
        iconColor: "$violet700", // Roxo
        backgroundColor: "$violet50",
        iconComponent: User,
    },
    privacy: {
        iconColor: "$error500", // Vermelho
        backgroundColor: "$backgroundLightError",
        iconComponent: ShieldCheck,
    },
    security: {
        iconColor: "$black", // Preto
        backgroundColor: "$backgroundLight100",
        iconComponent: Lock,
    },
    help: {
        iconColor: "$lime500", // Verde limão
        backgroundColor: "$yellow50",
        iconComponent: HelpCircle,
    },
    language: {
        iconColor: "$blue600", // Azul escuro
        backgroundColor: "$blue50",
        iconComponent: Globe,
    },
    inviteFriends: {
        iconColor: "$pink500", // Rosa
        backgroundColor: "$pink50",
        iconComponent: UserPlus,
    },
    invitePersonalities: {
        iconColor: "$orange700", // Laranja avermelhado
        backgroundColor: "$orange50",
        iconComponent: HandCoins,
    },
    about: {
        iconColor: "$secondary500", // Cinza escuro
        backgroundColor: "$trueGray50",
        iconComponent: CircleAlert,
    },
    signOut: {
        iconColor: "$error500", // Vermelho padrão para sair
        backgroundColor: "$backgroundLightError",
        iconComponent: LogOut,
    },
    deleteAccount: {
        iconColor: "$error500", // Vermelho padrão para sair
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
    const primaryDefault = useToken("colors", "primaryDefault");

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
                        shadowColor: itemStyle?.iconColor || "$black",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.2,
                        shadowRadius: 3,
                        elevation: 0,
                    }}
                >
                    {IconComponent && (
                        <IconComponent
                            size={20}
                            color={primaryDefault}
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
                                backgroundColor={`${itemStyle.iconColor || primaryDefault}20`} // 20% de opacidade
                            >
                                <Paragraph
                                    size="2xs"
                                    color={
                                        itemStyle.iconColor || primaryDefault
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
