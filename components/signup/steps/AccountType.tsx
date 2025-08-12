import { memo } from "react";

import {
    VStack,
    Divider,
    ScrollView,
    Pressable,
    Text,
} from "@/gluestackComponents";

import  {Caption, Heading, Label, Paragraph  } from "@/components/typography";


import { useFormContext, Controller } from "react-hook-form";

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

        return (
            <VStack space="lg">
                <Heading size="2xl">Qual tipo de conta deseja?</Heading>
                <Paragraph size="md" mb="$3">
                    Escolha o tipo de conta que deseja usar para se comunicar.
                </Paragraph>
                <ScrollView
                    contentContainerStyle={{
                        marginTop: 12,
                    }}
                >
                    <Controller
                        control={control}
                        name="type"
                        render={({ field: { onChange, value } }) => (
                            <VStack gap="$3">
                                <Pressable
                                    onPress={() => {
                                        onChange("REGULAR");
                                        onAccountTypeSelect?.("REGULAR");
                                    }}
                                >
                                    <VStack
                                        bg={
                                            value === "REGULAR"
                                                ? "$primaryDefault"
                                                : "transparent"
                                        }
                                        p="$2"
                                        borderRadius={20}
                                        gap="$1"
                                    >
                                        <Heading
                                            fontWeight="bold"
                                            color={
                                                value === "REGULAR"
                                                    ? "$white"
                                                    : "$pureBlack"
                                            }
                                        >
                                            Conta usuário
                                        </Heading>
                                        <Text
                                            fontSize="$md"
                                            color={
                                                value === "REGULAR"
                                                    ? "$white"
                                                    : "$pureBlack"
                                            }
                                        >
                                            Usada apenas para envios de
                                            mensagens.
                                        </Text>
                                        <Text
                                            fontSize="$md"
                                            color={
                                                value === "REGULAR"
                                                    ? "$white"
                                                    : "$pureBlack"
                                            }
                                        >
                                            O seu perfil não aparece na área de
                                            busca para outros usuários.
                                        </Text>
                                    </VStack>
                                </Pressable>

                                <Divider bgColor="$primaryDefault" />

                                <Pressable
                                    onPress={() => {
                                        onChange("PROFESSIONAL");
                                        onAccountTypeSelect?.("PROFESSIONAL");
                                    }}
                                >
                                    <VStack
                                        bg={
                                            value === "PROFESSIONAL"
                                                ? "$primaryDefault"
                                                : "transparent"
                                        }
                                        p="$2"
                                        borderRadius={20}
                                        gap="$1"
                                    >
                                        <Heading
                                            fontWeight="bold"
                                            color={
                                                value === "PROFESSIONAL"
                                                    ? "$white"
                                                    : "$pureBlack"
                                            }
                                        >
                                            Conta Profissional
                                        </Heading>
                                        <Text
                                            fontSize="$md"
                                            color={
                                                value === "PROFESSIONAL"
                                                    ? "$white"
                                                    : "$pureBlack"
                                            }
                                        >
                                            Usada para envio e recebimentos de
                                            mensagens pagas.
                                        </Text>
                                        <Text
                                            fontSize="$md"
                                            color={
                                                value === "PROFESSIONAL"
                                                    ? "$white"
                                                    : "$pureBlack"
                                            }
                                        >
                                            O seu perfil irá aparecer na área de
                                            pesquisa.
                                        </Text>
                                    </VStack>
                                </Pressable>
                            </VStack>
                        )}
                    />
                </ScrollView>

                {errors.type?.message && (
                    <Text color="$negative" fontSize="$md" mt="-$2">
                        {typeof errors.type?.message === "string" &&
                            errors.type.message}
                    </Text>
                )}
            </VStack>
        );
    },
);

StepAccountType.displayName = "StepAccountType";
