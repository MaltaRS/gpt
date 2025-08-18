import { memo } from "react";
import {
    VStack,
    HStack,
    Box,
    ScrollView,
    Pressable,
    Text,
} from "@/gluestackComponents";
import { useFormContext, Controller } from "react-hook-form";
import { Heading, Paragraph } from "@/components/typography";
import { User, Briefcase } from "lucide-react-native"; // Ícones para diferenciar os tipos de conta
import { Colors } from "@/constants/Colors";

export const StepAccountType = memo(
    ({
        onAccountTypeSelect,
    }: {
        onAccountTypeSelect?: (accountType: "REGULAR" | "PROFESSIONAL") => void;
    }) => {
        const {
            control,
            formState: { errors },
        } = useFormContext();

        const accountOptions = [
            {
                type: "REGULAR",
                title: "Conta Pessoal",
                icon: User,
                description: "Ideal para se conectar e enviar mensagens. Seu perfil não aparecerá em buscas públicas.",
            },
            {
                type: "PROFESSIONAL",
                title: "Conta Profissional",
                icon: Briefcase,
                description: "Ideal para personalidades ou para quem presta serviços. Permite receber mensagens pagas e seu perfil aparecerá nas buscas.",
            },
        ];

        return (
            <VStack flex={1} gap="$4">
                <VStack gap="$4">
                    <Heading size="2xl">Qual tipo de conta deseja?</Heading>
                    <Paragraph>
                        Escolha o tipo de conta que melhor se adapta ao seu uso na plataforma.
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
                                            // Estilo de card padronizado
                                            borderWidth={2}
                                            borderColor={isSelected ? "$primaryDefault" : "$gray200"}
                                            borderRadius="$2xl"
                                            p="$4"
                                            bg={isSelected ? "$white" : "$white"}
                                        >
                                            <HStack space="md" alignItems="center">
                                                <Box 
                                                    bg={isSelected ? "$primaryDefault" : "$gray100"} 
                                                    p="$3" 
                                                    borderRadius="$full"
                                                >
                                                    {/* CORREÇÃO: Usar a nova variável para renderizar o componente */}
                                                    <IconComponent 
                                                        size={24} 
                                                        color={isSelected ? Colors.white : Colors.gray500} 
                                                    />
                                                </Box>

                                                {/* Textos */}
                                                <VStack flex={1}>
                                                    <Heading size="md">
                                                        {option.title}
                                                    </Heading>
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
                                                    borderColor={isSelected ? "$primaryDefault" : "$gray300"}
                                                    bg={isSelected ? "$primaryDefault" : "transparent"}
                                                    alignItems="center"
                                                    justifyContent="center"
                                                >
                                                    {isSelected && <Text color="white" size="xs">✓</Text>}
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
