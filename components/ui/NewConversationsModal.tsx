import React from "react";

import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    VStack,
    Box,
    Text,
    Pressable,
} from "@/gluestackComponents";

import { MessageCircle } from "lucide-react-native";
import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";

import { Button } from "@/components/ui/Button";
import { ButtonText } from "@/components/typography";

type NewConversationsModalProps = {
    isVisible: boolean;
    onClose: () => void;
    onDontShowAgain: () => void;
};

export const NewConversationsModal: React.FC<NewConversationsModalProps> = ({
    isVisible,
    onClose,
    onDontShowAgain,
}) => {
    return (
        <AlertDialog
            isOpen={isVisible}
            onClose={() => {
                onClose();
            }}
        >
            <AlertDialogBackdrop backgroundColor="rgba(0, 0, 0, 0.5)" />
            <AlertDialogContent
                bgColor="$white"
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
                            <MessageCircle size={32} color="white" />
                        </Box>

                        <VStack gap="$2" alignItems="center">
                            <Text
                                fontSize={20}
                                fontFamily="$Inter_700Bold"
                                color="$gray800"
                                textAlign="center"
                            >
                                Conversas Novas
                            </Text>

                            <Text
                                fontSize="$md"
                                fontFamily="$Inter_400Regular"
                                color="$gray600"
                                textAlign="center"
                                lineHeight={20}
                            >
                                Para visualizar e responder às novas conversas,
                                clique no botão azul localizado na parte
                                inferior da tela.
                            </Text>

                            {/* Visual representation of the blue button */}
                            <Box
                                mt="$4"
                                p="$3"
                                bg="$gray50"
                                borderRadius="$lg"
                                alignItems="center"
                            >
                                <Text
                                    fontSize="$sm"
                                    fontFamily="$Inter_500Medium"
                                    color="$gray700"
                                    mb="$2"
                                >
                                    Botão azul nas abas:
                                </Text>
                                <Box
                                    bg="$primaryDefault"
                                    rounded="$full"
                                    w={56}
                                    h={56}
                                    alignItems="center"
                                    justifyContent="center"
                                    elevation={4}
                                >
                                    <DimberLogoWhite width={32} height={32} />
                                </Box>
                                <Text
                                    fontSize="$xs"
                                    fontFamily="$Inter_400Regular"
                                    color="$gray500"
                                    mt="$2"
                                    textAlign="center"
                                >
                                    Clique neste botão para acessar suas
                                    conversas
                                </Text>
                            </Box>
                        </VStack>

                        <VStack gap="$1" w="$full" mt="$2">
                            <Button
                                bg="$primaryDefault"
                                borderRadius="$lg"
                                py="$3"
                                px="$5"
                                mb="$2"
                                onPress={() => {
                                    console.log("Modal close button pressed");
                                    onClose();
                                }}
                                $pressed={{ bg: "$primary600" }}
                            >
                                <ButtonText
                                    color="white"
                                    fontSize="$md"
                                    textAlign="center"
                                >
                                    Entendi
                                </ButtonText>
                            </Button>

                            <Pressable
                                onPress={onDontShowAgain}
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
                        </VStack>
                    </VStack>
                </AlertDialogBody>
            </AlertDialogContent>
        </AlertDialog>
    );
};
