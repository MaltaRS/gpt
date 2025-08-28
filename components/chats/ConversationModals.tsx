import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogCloseButton,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogFooter,
    Button,
    ButtonText,
    HStack,
    Text,
} from "@/gluestackComponents";

import { X } from "lucide-react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { Colors } from "@/constants/Colors";
import { ReviewStars } from "@/components/ui/ReviewStars";

const CloseIcon = ({
    size = 20,
    color = Colors.gray800,
}: {
    size?: number;
    color?: string;
}) => {
    try {
        return <X size={size} color={color} />;
    } catch {
        return <MaterialIcons name="close" size={size} color={color} />;
    }
};

type AllAnswersSentModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onReview: () => void;
    variant?: "all_answers" | "conversation_finished";
};

export const AllAnswersSentModal = ({
    isOpen,
    onClose,
    onReview,
    variant = "all_answers",
}: AllAnswersSentModalProps) => {
    const getModalContent = () => {
        if (variant === "conversation_finished") {
            return {
                title: "Conversa Finalizada",
                message:
                    "A conversa foi finalizada. Agora você pode avaliar o profissional pelo serviço prestado.",
                confirmText: "Avaliar",
            };
        }
        return {
            title: "Todas as respostas enviadas",
            message:
                "Todas as respostas foram enviadas. Agora você pode avaliar o profissional pelo serviço prestado.",
            confirmText: "Avaliar",
        };
    };

    const content = getModalContent();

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
                maxWidth={400}
                width="90%"
            >
                <AlertDialogHeader alignItems="center">
                    <HStack
                        alignItems="center"
                        justifyContent="space-between"
                        width="100%"
                    >
                        <Text
                            fontSize="$lg"
                            fontFamily="$Inter_600SemiBold"
                            color="$gray800"
                        >
                            {content.title}
                        </Text>
                        <AlertDialogCloseButton
                            bg="$gray100"
                            borderRadius="$full"
                        >
                            <CloseIcon size={20} color={Colors.gray800} />
                        </AlertDialogCloseButton>
                    </HStack>
                </AlertDialogHeader>
                <AlertDialogBody mb="$1" px="$4">
                    <Text
                        textAlign="center"
                        fontSize="$md"
                        color="$gray800"
                        fontFamily="$Inter_400Regular"
                        lineHeight="$sm"
                    >
                        {content.message}
                    </Text>
                </AlertDialogBody>
                <AlertDialogFooter>
                    <HStack gap="$4" width="100%">
                        <Button
                            flex={1}
                            bg="$primaryDefault"
                            rounded="$full"
                            onPress={onReview}
                            $pressed={{ bg: "$primary600" }}
                        >
                            <ButtonText
                                textAlign="center"
                                fontFamily="$Inter_600SemiBold"
                                letterSpacing={0.2}
                            >
                                {content.confirmText}
                            </ButtonText>
                        </Button>
                    </HStack>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

// Modal de avaliação
type ReviewModalProps = {
    isOpen: boolean;
    onClose: () => void;
    reviewerId: number;
    reviewedUserId: number;
    conversationId: number;
    onSuccess?: () => void;
};

export const ReviewModal = ({
    isOpen,
    onClose,
    reviewerId,
    reviewedUserId,
    conversationId,
    onSuccess,
}: ReviewModalProps) => {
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
                maxWidth={400}
                width="90%"
            >
                <AlertDialogHeader alignItems="center">
                    <HStack
                        alignItems="center"
                        justifyContent="space-between"
                        width="100%"
                    >
                        <Text
                            fontSize="$lg"
                            fontFamily="$Inter_600SemiBold"
                            color="$gray800"
                        >
                            Avaliar Serviço
                        </Text>
                        <AlertDialogCloseButton
                            bg="$gray100"
                            borderRadius="$full"
                        >
                            <CloseIcon size={20} color={Colors.gray800} />
                        </AlertDialogCloseButton>
                    </HStack>
                </AlertDialogHeader>
                <AlertDialogBody mb="$1" px="$4">
                    <ReviewStars
                        reviewerId={reviewerId}
                        reviewedUserId={reviewedUserId}
                        conversationId={conversationId}
                        onSuccess={() => {
                            onSuccess?.();
                            onClose();
                        }}
                    />
                </AlertDialogBody>
            </AlertDialogContent>
        </AlertDialog>
    );
};
