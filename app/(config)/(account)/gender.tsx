import { useState } from "react";
import { TouchableOpacity } from "react-native";

import { router } from "expo-router";

import { Text, VStack, HStack, ButtonText } from "@/gluestackComponents";

import { zodResolver } from "@hookform/resolvers/zod";

import { Controller, useForm } from "react-hook-form";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

import { useQueryClient } from "@tanstack/react-query";

import { z } from "zod";

import { updateProfile } from "@/connection/auth/UserConnection";

import { toast } from "burnt";

const GenderSchema = z.object({
    gender: z.string().min(1, { message: "Gênero é obrigatório" }),
});

const GenderScreen = () => {
    const { control, handleSubmit, watch } = useForm<
        z.infer<typeof GenderSchema>
    >({
        resolver: zodResolver(GenderSchema),
    });

    const queryClient = useQueryClient();
    const [isSaving, setIsSaving] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);

    const handleSave = async (data: z.infer<typeof GenderSchema>) => {
        setIsSaving(true);
        try {
            await updateProfile({
                gender: data.gender === "masculino" ? "MALE" : "FEMALE",
            });
            queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
            toast({ title: "Gênero salvo com sucesso!", haptic: "success" });
            router.replace("/(profile)/(screens)/categories");
        } catch (e: any) {
            console.error(e.response.data.message);
            toast({
                title: `Ocorreu um erro ao salvar gênero, tente novamente.`,
                preset: "error",
                haptic: "error",
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <BaseContainer>
            <HeaderContainer
                title="Selecione seu gênero"
                onBackPress={() => setModalVisible(true)}
            />
            <ConfirmationModal
                isOpen={modalVisible}
                onClose={() => setModalVisible(false)}
                onConfirm={() => router.back()}
                title="Realmente deseja sair?"
                message="Suas alterações não salvas serão perdidas."
            />
            <VStack
                flex={1}
                mt="$6"
                justifyContent="space-between"
                alignItems="center"
            >
                <VStack>
                    <Text size="sm" textAlign="center">
                        Estamos quase lá! Preencha seu gênero
                    </Text>
                    <Controller
                        control={control}
                        name="gender"
                        render={({ field: { onChange, value } }) => (
                            <HStack mt="$4" space="md" width="100%">
                                <TouchableOpacity
                                    onPress={() => onChange("masculino")}
                                    style={{
                                        flex: 1,
                                        borderWidth: 1,
                                        borderColor:
                                            value === "masculino"
                                                ? "#007AFF"
                                                : "#ccc",
                                        borderRadius: 12,
                                        padding: 24,
                                        alignItems: "center",
                                        backgroundColor:
                                            value === "masculino"
                                                ? "#E3F0FF"
                                                : "#fff",
                                    }}
                                >
                                    <Text
                                        fontSize={18}
                                        color={
                                            value === "masculino"
                                                ? "$blue600"
                                                : "$gray900"
                                        }
                                        bold={value === "masculino"}
                                    >
                                        Masculino
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => onChange("feminino")}
                                    style={{
                                        flex: 1,
                                        borderWidth: 1,
                                        borderColor:
                                            value === "feminino"
                                                ? "#E040FB"
                                                : "#ccc",
                                        borderRadius: 12,
                                        padding: 24,
                                        alignItems: "center",
                                        backgroundColor:
                                            value === "feminino"
                                                ? "#F8E1FF"
                                                : "#fff",
                                    }}
                                >
                                    <Text
                                        fontSize={18}
                                        color={
                                            value === "feminino"
                                                ? "$purple600"
                                                : "$gray900"
                                        }
                                        bold={value === "feminino"}
                                    >
                                        Feminino
                                    </Text>
                                </TouchableOpacity>
                            </HStack>
                        )}
                    />
                </VStack>
                <Button
                    size="xl"
                    mb="$4"
                    variant="solid"
                    action="primary"
                    isDisabled={!watch("gender") || isSaving}
                    onPress={() => handleSubmit(handleSave)()}
                >
                    <ButtonText textAlign="center">
                        {isSaving ? "Salvando..." : "Salvar"}
                    </ButtonText>
                </Button>
            </VStack>
        </BaseContainer>
    );
};

export default GenderScreen;
