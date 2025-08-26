import { AlertCircle } from "lucide-react-native";
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogContent,
    Box,
    Button,
    ButtonText,
    HStack,
    Text,
    VStack,
} from "@/gluestackComponents";
import { Colors } from "@/constants/Colors";

interface NoConversationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const NoConversationModal = ({
    isOpen,
    onClose,
}: NoConversationModalProps) => {
    return (
        <AlertDialog isOpen={isOpen} onClose={onClose}>
            <AlertDialogBackdrop backgroundColor="#00000080" />
            <AlertDialogContent
                bg="$white"
                borderRadius={20}
                maxWidth="90%"
                width={320}
            >
                <VStack space="md" p="$4">
                    <HStack
                        space="sm"
                        alignItems="center"
                        justifyContent="center"
                        mr="$8"
                    >
                        <Box bg="$orange100" p="$2" borderRadius="$full">
                            <AlertCircle size={20} color={Colors.orange600} />
                        </Box>
                        <Text
                            size="md"
                            fontFamily="$Inter_600SemiBold"
                            color="$gray900"
                        >
                            Nenhuma conversa disponível
                        </Text>
                    </HStack>
                    <Text
                        size="sm"
                        fontFamily="$Inter_400Regular"
                        textAlign="center"
                        color="$gray700"
                        lineHeight="$md"
                    >
                        No momento não há conversas elegíveis para você. Tente
                        novamente mais tarde ou explore outros profissionais
                        disponíveis na plataforma.
                    </Text>
                    <Button
                        variant="solid"
                        bg="$primaryDefault"
                        borderRadius="$3xl"
                        py="$2"
                        alignSelf="flex-end"
                        mt="$2"
                        onPress={onClose}
                    >
                        <ButtonText
                            size="lg"
                            textAlign="center"
                            color="$white"
                            fontFamily="$Inter_600SemiBold"
                        >
                            Entendi
                        </ButtonText>
                    </Button>
                </VStack>
            </AlertDialogContent>
        </AlertDialog>
    );
};
