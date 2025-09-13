import React from "react";

import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    VStack,
    Box,
    Text,
} from "@/gluestackComponents";

import { AlertCircle } from "lucide-react-native";

import  {Heading, Paragraph, Description  } from "@/components/typography";


import { Colors } from "@/constants/Colors";

import { Button } from "@/components/ui/Button";
import { ButtonText } from "@/components/typography";

interface NoConversationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const NoConversationModal: React.FC<NoConversationModalProps> = ({
    isOpen,
    onClose,
}) => {
    return (
        <AlertDialog
            isOpen={isOpen}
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
                            bg="$orange100"
                            borderRadius="$full"
                            p="$3"
                            mt="$6"
                        >
                            <AlertCircle size={32} color={Colors.orange600} />
                        </Box>

                        <VStack gap="$2" alignItems="center">
                            <Heading size="lg"

                                textAlign="center"
                            >
                                Nenhuma conversa disponível
                            </Heading>

                            <Description

                                textAlign="center"
                            >
                                No momento você possui conversas pendentes para responder. Clique no botão de leitura ou em "Entendi" para fechar esse aviso. 
                                
                            </Description>
                        </VStack>

                        <VStack gap="$1" w="$full" mt="$2">
                            <Button size="lg" 
                                mb="$2"
                                onPress={() => {
                                    console.log("Modal close button pressed");
                                    onClose();
                                }}
                                $pressed={{ bg: "$primary600" }}
                            >
                                <ButtonText
                                    color="white"
                                    textAlign="center"
                                >
                                    Entendi
                                </ButtonText>
                            </Button>
                        </VStack>
                    </VStack>
                </AlertDialogBody>
            </AlertDialogContent>
        </AlertDialog>
    );
};

