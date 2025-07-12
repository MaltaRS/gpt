import { useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";

import {
    VStack,
    Text,
    ScrollView,
    Pressable,
    HStack,
    Box,
} from "@/gluestackComponents";

import { useAuth } from "@/Context/AuthProvider";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateProfile } from "@/connection/auth/UserConnection";
import { BaseContainer } from "@/components/BaseContainer";

import { toast } from "burnt";
import { useTranslation } from "react-i18next";
import { HeaderEdit } from "@/components/HeaderEdit";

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
    "Arte e cultura",
];

const InterestsScreen = () => {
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

    const handleBack = () => {
        router.back();
    };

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
            <VStack flex={1}>
                <HeaderEdit
                    isLoading={isPending}
                    title="Editar Perfil"
                    backButton={{ onPress: handleBack }}
                    saveButton={{
                        text: "Salvar",
                        onPress: handleSave,
                    }}
                />

                <Text size="sm" color="$gray600" mt="$5" mb="$8">
                    {t("interests.instruction")}
                </Text>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                >
                    <HStack
                        flexWrap="wrap"
                        gap="$3"
                        justifyContent="space-between"
                    >
                        {interests.map((interest) => (
                            <Pressable
                                key={interest}
                                onPress={() => toggleInterest(interest)}
                                width="48%"
                                height="$24"
                            >
                                <Box
                                    flex={1}
                                    py="$3"
                                    px="$3"
                                    borderWidth={1}
                                    borderColor={
                                        selectedInterests.includes(interest)
                                            ? "$primaryDefault"
                                            : "$gray300"
                                    }
                                    borderRadius="$xl"
                                    justifyContent="flex-end"
                                >
                                    <Text
                                        size="md"
                                        fontFamily="Inter_400Regular"
                                        color={
                                            selectedInterests.includes(interest)
                                                ? "$primaryDefault"
                                                : "$gray800"
                                        }
                                        textAlign="left"
                                    >
                                        {interest}
                                    </Text>
                                </Box>
                            </Pressable>
                        ))}
                    </HStack>
                </ScrollView>
            </VStack>
        </BaseContainer>
    );
};

export default InterestsScreen;
