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
    Text,
} from "@/gluestackComponents";

import { X } from "lucide-react-native";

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
    confirmText = "Sim",
    cancelText = "Cancelar",
    showCloseButton = true,
    onClose,
    onConfirm,
}: ConfirmationModalProps) => {
    return (
        <AlertDialog isOpen={isOpen} onClose={onClose}>
            <AlertDialogBackdrop backgroundColor="rgba(0, 0, 0, 0.5)" />
            <AlertDialogContent
                bgColor="$white"
                borderRadius={20}
                shadowColor="$black"
                shadowOffset={{ width: 0, height: 2 }}
                shadowOpacity={0.25}
                shadowRadius={3.84}
                elevation={5}
            >
                <AlertDialogHeader alignItems="center">
                    <HStack
                        alignItems="center"
                        justifyContent="space-between"
                        width="100%"
                    >
                        <Text
                            fontSize={titleSize}
                            fontFamily="$Inter_600SemiBold"
                            color="$gray800"
                        >
                            {title}
                        </Text>
                        <AlertDialogCloseButton
                            bg="$gray100"
                            borderRadius="$full"
                        >
                            <X size={20} color={Colors.gray800} />
                        </AlertDialogCloseButton>
                    </HStack>
                </AlertDialogHeader>
                <AlertDialogBody mb="$1">
                    <Text
                        textAlign="center"
                        fontSize="$md"
                        color="$gray800"
                        fontFamily="$Inter_400Regular"
                        lineHeight="$sm"
                    >
                        {message}
                    </Text>
                </AlertDialogBody>
                <AlertDialogFooter>
                    <ButtonGroup gap="$4" width="100%">
                        {!invert ? (
                            <Fragment>
                                {showCloseButton && (
                                    <Button
                                        flex={1}
                                        action="negative"
                                        rounded="$full"
                                        onPress={onClose}
                                        bg="$gray100"
                                        $pressed={{ bg: "$gray200" }}
                                    >
                                        <ButtonText
                                            textAlign="center"
                                            color="$gray600"
                                            fontFamily="$Inter_600SemiBold"
                                            letterSpacing={0.2}
                                            fontSize={cancelTextSize}
                                        >
                                            {cancelText}
                                        </ButtonText>
                                    </Button>
                                )}
                                <Button
                                    flex={1}
                                    bg="$primaryDefault"
                                    rounded="$full"
                                    onPress={() => {
                                        onConfirm();
                                        onClose();
                                    }}
                                    $pressed={{ bg: "$primary600" }}
                                >
                                    <ButtonText
                                        textAlign="center"
                                        fontFamily="$Inter_600SemiBold"
                                        letterSpacing={0.2}
                                        fontSize={confirmTextSize}
                                    >
                                        {confirmText}
                                    </ButtonText>
                                </Button>
                            </Fragment>
                        ) : (
                            <Fragment>
                                <Button
                                    flex={1}
                                    bg="$primaryDefault"
                                    rounded="$full"
                                    onPress={() => {
                                        onConfirm();
                                        onClose();
                                    }}
                                    $pressed={{ bg: "$primary600" }}
                                >
                                    <ButtonText
                                        textAlign="center"
                                        fontFamily="$Inter_600SemiBold"
                                        letterSpacing={0.2}
                                        fontSize={confirmTextSize}
                                    >
                                        {confirmText}
                                    </ButtonText>
                                </Button>
                                {showCloseButton && (
                                    <Button
                                        flex={1}
                                        action="negative"
                                        rounded="$full"
                                        onPress={onClose}
                                        bg="$gray100"
                                        $pressed={{ bg: "$gray200" }}
                                    >
                                        <ButtonText
                                            textAlign="center"
                                            color="$gray600"
                                            fontFamily="$Inter_600SemiBold"
                                            letterSpacing={0.2}
                                            fontSize={cancelTextSize}
                                        >
                                            {cancelText}
                                        </ButtonText>
                                    </Button>
                                )}
                            </Fragment>
                        )}
                    </ButtonGroup>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
