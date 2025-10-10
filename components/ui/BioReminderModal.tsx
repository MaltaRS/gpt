import React from "react";

import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    ButtonText,
    VStack,
    HStack,
    Box,
    Text,
    Pressable,
} from "@/gluestackComponents";

import { User, Edit3 } from "lucide-react-native";

import { Button } from "@/components/ui/Button";

const primaryDefault = useToken("colors", "primaryDefault");

type BioReminderModalProps = {
    isVisible: boolean;
    onClose: () => void;
    onComplete: () => void;
    onDisable: () => void;
    reminderCount: number;
};

export const BioReminderModal: React.FC<BioReminderModalProps> = ({
    isVisible,
    onClose,
    onComplete,
    onDisable,
    reminderCount,
}) => {
    const remainingReminders = 3 - reminderCount;

    return (
        <AlertDialog isOpen={isVisible} onClose={onClose}>
            <AlertDialogBackdrop backgroundColor="rgba(0, 0, 0, 0.5)" />
            <AlertDialogContent
                bgColor="$background0"
                borderRadius={20}
                shadowColor="$black"
                shadowOffset={{ width: 0, height: 2 }}
                shadowOpacity={0.25}
                shadowRadius={3.84}
                elevation={5}
                mx="$4"
            >
                <AlertDialogBody p="$6">
                    <VStack gap="$4" alignItems="center">
                        <Box
                            bg="$primaryDefault"
                            borderRadius="$full"
                            p="$3"
                            mt="$2"
                            mb="$2"
                        >
                            <User size={32} color="white" />
                        </Box>

                        <VStack gap="$2" alignItems="center">
                            <Text
                                fontSize={20}
                                fontFamily="$Inter_700Bold"
                                color="$gray800"
                                textAlign="center"
                            >
                                Complete seu perfil
                            </Text>

                            <Text
                                fontSize="$md"
                                fontFamily="$Inter_400Regular"
                                color="$text600"
                                textAlign="center"
                                lineHeight={20}
                            >
                                Adicione uma bio para que outros usuários possam
                                conhecer você melhor e aumentar suas chances de
                                conexão.
                            </Text>
                        </VStack>

                        <VStack gap="$1" w="$full" mt="$2">
                            <Button
                                bg="$primaryDefault"
                                borderRadius="$lg"
                                py="$3"
                                px="$5"
                                mb="$2"
                                onPress={onComplete}
                                $pressed={{ bg: "$primary600" }}
                            >
                                <HStack
                                    alignItems="center"
                                    justifyContent="center"
                                    gap="$4"
                                >
                                    <Edit3 size={20} color="white" />
                                    <ButtonText
                                        color="white"
                                        fontSize="$md"
                                        fontFamily="$Inter_600SemiBold"
                                    >
                                        Completar perfil
                                    </ButtonText>
                                </HStack>
                            </Button>

                            <Button
                                bg="$gray100"
                                borderRadius="$lg"
                                py="$3"
                                px="$5"
                                mb="$1"
                                onPress={onClose}
                                $pressed={{ bg: "$gray200" }}
                            >
                                <ButtonText
                                    color="$gray700"
                                    fontSize="$md"
                                    fontFamily="$Inter_500Medium"
                                    textAlign="center"
                                >
                                    Terminar mais tarde
                                </ButtonText>
                            </Button>

                            {remainingReminders <= 1 && (
                                <Pressable
                                    onPress={onDisable}
                                    py="$2"
                                    px="$4"
                                    mb="$2"
                                >
                                    <Text
                                        color="$gray500"
                                        fontSize="$sm"
                                        fontFamily="$Inter_400Regular"
                                        textAlign="center"
                                    >
                                        Não mostrar novamente
                                    </Text>
                                </Pressable>
                            )}
                        </VStack>
                    </VStack>
                </AlertDialogBody>
            </AlertDialogContent>
        </AlertDialog>
    );
};
