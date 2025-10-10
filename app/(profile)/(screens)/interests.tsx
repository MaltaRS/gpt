import { useState } from "react";
import { Alert, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";

import {
    VStack,
    Text,
    ScrollView,
    Pressable,
    HStack,
    Box,
    ButtonText,
} from "@/gluestackComponents";

import { useAuth } from "@/Context/AuthProvider";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Paragraph } from "@/components/typography";

import { updateProfile } from "@/connection/auth/UserConnection";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";

import { toast } from "burnt";
import { useTranslation } from "react-i18next";
import { useToken } from "@gluestack-style/react";

const interests = [
  "Finanças e Economia",
  "Esportes",
  "Arte e Cultura",
  "Viagens",
  "Beleza",
  "Saúde e Bem estar",
  "Tecnologia",
  "Advocacia",
  "Religião",
  "Entretenimento",

  // adicionais (sem subcategorias)
  "Moda",
  "Empresarial",
  "Gastronomia",
  "Marketing",
  "Jurídico",
  "Imobiliário",
  "Automotivo",
  "Games",
  "Fotografia",
  "Design",
  "Arquitetura",
  "Engenharia",
  "Construção Civil",
  "Agro",
  "Meio Ambiente",
  "Direitos Humanos",
  "Animais & Pets",
  "Ciência",
  "Inovação & Startups",
  "E-commerce",
  "Cinema & TV",
  "Música",
  "Logística",
  "Sustentabilidade & Energia",
  "Comunicação & Mídia",
  "Eventos",
  "Idiomas"
];


const InterestsScreen = () => {
    const [text700, background100] = useToken("colors", ["text700", "background100"]);
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const { t } = useTranslation();

    const [selectedInterests, setSelectedInterests] = useState<string[]>(
        user?.interests || [],
    );

    const { mutate: updateUserProfile, isPending } = useMutation({
        mutationFn: updateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
            router.back();

            toast({
                title: t("interests.toastSuccess"),
                duration: 3000,
            });
        },
        onError: (error: any) => {
            console.error(error.response.data.message);
            Alert.alert(
                "Erro",
                `Não foi possível atualizar os interesses: ${error.response.data.message}`,
            );
        },
    });

    const handleSave = () => {
        if (selectedInterests.length < 3) {
            Alert.alert(t("interests.errorTitle"), t("interests.errorMessage"));
            return;
        }
        updateUserProfile({
            interests: selectedInterests,
        });
    };

    const toggleInterest = (interest: string) => {
        setSelectedInterests((prev) =>
            prev.includes(interest)
                ? prev.filter((i) => i !== interest)
                : [...prev, interest],
        );
    };

    return (
        <BaseContainer>
            {/* Header igual ao CategoriesScreen */}
            <HeaderContainer title="Editar Perfil" />

            <VStack flex={1} gap="$2" pt="$6">
                <Paragraph mb="$4">{t("interests.instruction")}</Paragraph>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 120 }}
                    flex={1}
                >
                    <VStack gap="$0">
                        {interests.map((interest, index) => (
                            <Pressable
                                key={interest}
                                onPress={() => toggleInterest(interest)}
                                py="$4"
                                borderBottomWidth={
                                    index === interests.length - 1 ? 0 : 1
                                }
                                borderBottomColor="$gray100"
                                $hover={{
                                    bg: "$gray50",
                                }}
                            >
                                <HStack
                                    justifyContent="space-between"
                                    alignItems="center"
                                >
                                    <Paragraph
                                        size="md"
                                        weight={
                                            selectedInterests.includes(interest)
                                                ? "medium"
                                                : "regular"
                                        }
                                        color={
                                            selectedInterests.includes(interest)
                                                ? "$gray900"
                                                : "$gray700"
                                        }
                                    >
                                        {interest}
                                    </Paragraph>

                                    <Box
                                        width="$5"
                                        height="$5"
                                        borderRadius="$full"
                                        borderWidth={2}
                                        borderColor={
                                            selectedInterests.includes(interest)
                                                ? "$primaryDefault"
                                                : "$gray300"
                                        }
                                        bg={
                                            selectedInterests.includes(interest)
                                                ? "$primaryDefault"
                                                : "transparent"
                                        }
                                        alignItems="center"
                                        justifyContent="center"
                                    >
                                        {selectedInterests.includes(
                                            interest,
                                        ) && (
                                            <Text color="white" size="xs">
                                                ✓
                                            </Text>
                                        )}
                                    </Box>
                                </HStack>
                            </Pressable>
                        ))}
                    </VStack>
                </ScrollView>

                {selectedInterests.length > 0 && (
                    <VStack
                        bg="$gray100"
                        p="$4"
                        borderRadius="$lg"
                        mt="$2"
                        mb="$2"
                    >
                        <Text size="sm" fontFamily="Inter_600SemiBold" mb="$2">
                            Interesses selecionados ({selectedInterests.length})
                        </Text>
                    </VStack>
                )}

                <Button
                    mt="$2"
                    mb="$2"
                    variant="solid"
                    action="primary"
                    onPress={handleSave}
                >
                    {isPending ? (
                        <ActivityIndicator size="small" color="$white" />
                    ) : (
                        <ButtonText>Salvar</ButtonText>
                    )}
                </Button>
            </VStack>
        </BaseContainer>
    );
};

export default InterestsScreen;
