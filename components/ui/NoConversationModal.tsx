import React from "react";

import {AlertDialog, AlertDialogBackdrop, AlertDialogBody, AlertDialogContent, VStack, Box, useToken} from "@/gluestackComponents";

import { AlertCircle } from "lucide-react-native";

import { Heading, Description, Title } from "@/components/typography";

import { Colors } from "@/constants/Colors";

import { Button } from "@/components/ui/Button";
import { ButtonText } from "@/components/typography";

import { useTranslation } from "react-i18next";

interface NoConversationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const NoConversationModal: React.FC<NoConversationModalProps> = ({
    isOpen,
    onClose,
}) => {
    const { t } = useTranslation();
      const iconColor = useToken("colors", "iconColor");


    return (
        <AlertDialog
            isOpen={isOpen}
            onClose={() => {
                onClose();
            }}
        >
            <AlertDialogBackdrop backgroundColor="rgba(0, 0, 0, 0.5)" />
            <AlertDialogContent
                bgColor="$surface"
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
                            bg="$border200"
                            borderRadius="$full"
                            p="$3"
                            mt="$6"
                        >
                            <AlertCircle size={32} color={iconColor} />
                        </Box>

                        <VStack gap="$2" alignItems="center">
                            <Title size="lg" textAlign="center">
                                {t("noConversationModal.title")}
                            </Title>

                            <Description textAlign="center">
                                {t("noConversationModal.description")}
                            </Description>
                        </VStack>

                        <VStack gap="$1" w="$full" mt="$2">
                            <Button
                                size="lg"
                                mb="$2"
                                onPress={() => {
                                    onClose();
                                }}
                                $pressed={{ bg: "$primary600" }}
                            >
                                <ButtonText color="white" textAlign="center">
                                    {t("noConversationModal.understoodButton")}
                                </ButtonText>
                            </Button>
                        </VStack>
                    </VStack>
                </AlertDialogBody>
            </AlertDialogContent>
        </AlertDialog>
    );
};
