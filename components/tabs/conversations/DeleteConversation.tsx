import { Fragment, useState } from "react";
import { deleteConversation } from "@/connection/conversations/ConversationConnection";
import {Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, ButtonIcon, ButtonText, HStack, Pressable, Spinner, Text, VStack, useToken} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import  { 
    Caption, 
    Heading, 
    Label, 
    ProfileName, 
    Paragraph, 
    Title  } from "@/components/typography";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HeaderModal } from "@/components/ui/HeaderModal";


type DeleteConversationProps = {
    conversationId: string;
    conversationName: string;
    onClose: () => void;
};

export const DeleteConversation = ({
    conversationId,
    conversationName,
    onClose,
}: DeleteConversationProps) => {
    const queryClient = useQueryClient();
    const negative = useToken("colors", "negative");
    const [isOpen, setIsOpen] = useState(false);

    const { mutate, isPending: isLoading } = useMutation({
        mutationFn: (conversationId: string) =>
            deleteConversation(conversationId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["conversations"],
            });

            queryClient.invalidateQueries({
                queryKey: ["conversationMessage", conversationId],
            });
        },
        onError: (error) => {
            // @ts-expect-error
            console.error("Erro ao deletar a conversa:", error.response.data);
        },
    });

    const handleDelete = () => {
        mutate(conversationId, {
            onSuccess: () => {
                setIsOpen(false);
                onClose();
            },
        });
    };

    return (
        <Fragment>
            <Pressable onPress={() => setIsOpen(true)}>
                <HStack py="$3" px="$3" alignItems="center" gap="$3">
                    <Ionicons name="trash-outline" size={20} color="$borderNegative" />
                        <Paragraph color={negative}>
                            Excluir conversa
                        </Paragraph>
                </HStack>
            </Pressable>

            <Actionsheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
                <ActionsheetBackdrop />
                <ActionsheetContent backgroundColor="$background0">
                    

                   <HeaderModal
                        title={`Deseja excluir a conversa com ${conversationName}?`}
                        titleAlign="left"
                        reserveLeftSpace={false}
                        reserveRightSpace={false}
                        titleSize="lg"
                    />

                    <VStack p="$4" w="$full">
                       
                        <VStack   >
                            <Button
                                onPress={handleDelete}
                                isDisabled={isLoading}
                                bgColor="$negative"
                            >
                                {isLoading ? (
                                    <ButtonIcon>
                                        <Spinner color="white" />
                                    </ButtonIcon>
                                ) : (
                                    <ButtonText
                                        textAlign="center"
                                    >
                                        Apagar conversa
                                    </ButtonText>
                                )}
                            </Button>
                            <Pressable
                                w="$full"
                                mt="$3"
                                p="$2"
                                onPress={() => setIsOpen(false)}
                            >
                                <ButtonText color="$text500">
                                    Cancelar
                                </ButtonText>
                            </Pressable>
                        </VStack>
                    </VStack>
                </ActionsheetContent>
            </Actionsheet>
        </Fragment>
    );
};
