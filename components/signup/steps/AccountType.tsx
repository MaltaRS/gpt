import { memo } from "react";
import {VStack, HStack, Box, ScrollView, Pressable, Text, useToken} from "@/gluestackComponents";
import { useFormContext, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Description, Heading, Paragraph, Title } from "@/components/typography";
import { User, Briefcase } from "lucide-react-native"; // Ícones para diferenciar os tipos de conta
import { Colors } from "@/constants/Colors";



export const StepAccountType = memo(
    ({
        onAccountTypeSelect,
    }: {
        onAccountTypeSelect?: (accountType: "REGULAR" | "PROFESSIONAL") => void;
    }) => {
        const { t } = useTranslation();
          const iconColor = useToken("colors", "iconColor");
    
        const gray800 = useToken("colors", "gray800");
        const {
            control,
            formState: { errors },
        } = useFormContext();

        const accountOptions = [
            {
                type: "REGULAR",
                title: t("stepAccountType.personal.title"),
                icon: User,
                description: t("stepAccountType.personal.description"),
            },
            {
                type: "PROFESSIONAL",
                title: t("stepAccountType.professional.title"),
                icon: Briefcase,
                description: t("stepAccountType.professional.description"),
            },
        ];

        return (
            <VStack flex={1} gap="$4">
                <VStack gap="$4">
                    <Title size="2xl">{t("stepAccountType.title")}</Title>
                    <Paragraph>
                        {t("stepAccountType.subtitle")}
                    </Paragraph>
                </VStack>

                <ScrollView showsVerticalScrollIndicator={false} flex={1}>
                    <Controller
                        control={control}
                        name="type"
                        render={({ field: { onChange, value } }) => (
                            <VStack space="md" mt="$2">
                                {accountOptions.map((option) => {
                                    const isSelected = value === option.type;
                                    // CORREÇÃO: Atribuir o ícone a uma variável com nome em PascalCase
                                    const IconComponent = option.icon;

                                    return (
                                        <Pressable
                                            key={option.type}
                                            onPress={() => {
                                                onChange(option.type);
                                                onAccountTypeSelect?.(option.type as "REGULAR" | "PROFESSIONAL");
                                            }}
                                            borderWidth={2}
                                            borderColor={isSelected ? "$primaryDefault" : "$border200"}
                                            borderRadius="$xl"
                                            p="$4"
                                            bg={isSelected ? "$background0" : "$background0"}
                                        >
                                            <HStack space="md" alignItems="center">
                                                <Box 
                                                    bg={isSelected ? "$primaryDefault" : "$border200"} 
                                                    p="$3" 
                                                    borderRadius="$full"
                                                >
                                                    <IconComponent 
                                                        size={24} 
                                                        color={isSelected ? iconColor : Colors.gray500} 
                                                    />
                                                </Box>

                                                {/* Textos */}
                                                <VStack flex={1}>
                                                    <Title size="md">
                                                        {option.title}
                                                    </Title>
                                                    <Paragraph size="sm" mt="$1">
                                                        {option.description}
                                                    </Paragraph>
                                                </VStack>

                                                {/* Indicador de Seleção */}
                                                <Box
                                                    width="$5"
                                                    height="$5"
                                                    borderRadius="$full"
                                                    borderWidth={2}
                                                    borderColor={isSelected ? "$primaryDefault" : "$border200"}
                                                    bg={isSelected ? "$primaryDefault" : "transparent"}
                                                    alignItems="center"
                                                    justifyContent="center"
                                                >
                                                    {isSelected && <Text color={iconColor} size="xs">✓</Text>}
                                                </Box>
                                            </HStack>
                                        </Pressable>
                                    );
                                })}
                            </VStack>
                        )}
                    />
                </ScrollView>

                {errors.type?.message && typeof errors.type.message === "string" && (
                    <Text color="$negative" fontSize="$md" mt="$2">
                        {errors.type.message}
                    </Text>
                )}
            </VStack>
        );
    }
);

StepAccountType.displayName = "StepAccountType";

