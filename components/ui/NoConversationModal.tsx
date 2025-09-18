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

import { useTranslation } from "react-i18next";

import  {Heading, Paragraph, Description  } from "@/components/typography";
import PrimaryButton from "@/components/ui/PrimaryButton";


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
    const { t } = useTranslation();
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
                               {t("noConversationModal.title")}
                            </Heading>

                            <Description

                                textAlign="center"
                            >
                               {t("noConversationModal.description")} 
                                
                            </Description>
                        </VStack>

                        <VStack gap="$1" w="$full" mt="$2" mb="$2">
                          <PrimaryButton 
                            variant="lg"
                            title= {t("noConversationModal.understoodButton")} 
                            onPress={onClose()}    
                          />
                        </VStack>
                    </VStack>
                </AlertDialogBody>
            </AlertDialogContent>
        </AlertDialog>
    );
};

