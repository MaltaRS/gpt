import { Fragment } from "react";

import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogCloseButton,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Button,
    ButtonGroup,
    ButtonText,
    HStack,
    VStack,
    Text,
} from "@/gluestackComponents";

import { X } from "lucide-react-native";

import { useTranslation } from "react-i18next";


import { Heading, Description, Paragraph, Title } from "@/components/typography";

import { Colors } from "@/constants/Colors";

type ConfirmationModalProps = {
    isOpen: boolean;
    message: string;
    title: string;
    onConfirm: () => void;
    onClose: () => void;
    titleSize?: number;
    showCloseButton?: boolean;
    confirmText?: string;
    confirmTextSize?: number;
    cancelText?: string;
    cancelTextSize?: number;
    invert?: boolean;
};

export const ConfirmationModal = ({
    
    isOpen,
    title,
    message,
    titleSize = 20,
    confirmTextSize = 16,
    cancelTextSize = 16,
    invert,
    confirmText = "confirm.yes",
    cancelText = "confirm.cancel",
    showCloseButton = true,
    onClose,
    onConfirm,
}: ConfirmationModalProps) => {
    const { t } = useTranslation();
    return (
        <AlertDialog 
            isOpen={isOpen} 
            onClose={() => {
                onClose();
            }}
        >
            <AlertDialogBackdrop bg="rgba(0, 0, 0, 0.5)" />
            <AlertDialogContent
                bgColor="$surface"
                borderRadius={20}
                borderColor="$border200"
                shadowColor="$black"
                shadowOffset={{ width: 0, height: 2 }}
                shadowOpacity={0.25}
                shadowRadius={3.84}
                elevation={5}
                mx="$4"
            >
                <AlertDialogHeader alignItems="center">
                    <HStack
                        alignItems="center"
                        justifyContent="center"
                        width="100%"
                    >
                        <Title 
                            size="lg"
                            textAlign="center"
                        >
                            {title}
                        </Title>
              
                    </HStack>
                </AlertDialogHeader>
                
                <AlertDialogBody p="$6">
                    <VStack gap="$4" alignItems="center">
                        <VStack gap="$2" alignItems="center">
                            <Paragraph size="sm"
                                textAlign="center" >
                                {message}
                            </Paragraph>
                        </VStack>
                    </VStack>
                </AlertDialogBody>
                
                <AlertDialogFooter>
                    <VStack gap="$1" w="$full" mt="$2">
                        <ButtonGroup gap="$4" width="100%">
                            {!invert ? (
                                <Fragment>
                                    {showCloseButton && (
                                        <Button
                                            flex={1}
                                            action="negative"
                                            size="md"
                                            mb="$2"
                                            onPress={onClose}
                                            bg="$background200"
                                            $pressed={{ bg: "$background0" }}
                                        >
                                            <ButtonText
                                                color="$textPrimary"
                                                textAlign="center"
                                            >
                                                {t(cancelText)}
                                            </ButtonText>
                                        </Button>
                                    )}
                                    <Button
                                        flex={1}
                                        size="xs"
                                        mb="$2"
                                        onPress={() => {
                                            onConfirm();
                                            onClose();
                                        }}
                                        $pressed={{ bg: "$primary600" }}
                                    >
                                        <ButtonText
                                     
                                            textAlign="center"
                                        >
                                             {t(confirmText)}
                                        </ButtonText>
                                    </Button>
                                </Fragment>
                            ) : (
                                <Fragment>
                                    <Button
                                        flex={1}
                                        size="md"
                                        mb="$2"
                                        onPress={() => {
                                            onConfirm();
                                            onClose();
                                        }}
                                        $pressed={{ bg: "$primary600" }}
                                    >
                                        <ButtonText     
                                        size="xs"                                     
                                            textAlign="center" >
                                            {t(confirmText)}
                                        </ButtonText>
                                    </Button>
                                    {showCloseButton && (
                                        <Button
                                            flex={1}
                                            action="negative"
                                            size="md"
                                            mb="$2"
                                            onPress={onClose}
                                            bg="$gray100"
                                            $pressed={{ bg: "$gray200" }}
                                        >
                                            <ButtonText
                                                color="$gray600"
                                                textAlign="center"
                                            >
                                                {t(cancelText)}
                                            </ButtonText>
                                        </Button>
                                    )}
                                </Fragment>
                            )}
                        </ButtonGroup>
                    </VStack>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
