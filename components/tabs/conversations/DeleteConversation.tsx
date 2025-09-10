import { Fragment, useState } from "react";

import { deleteConversation } from "@/connection/conversations/ConversationConnection";

import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ButtonIcon,
    ButtonText,
    HStack,
    Pressable,
    Spinner,
    Text,
    VStack,
} from "@/gluestackComponents";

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
                    <Ionicons name="trash-outline" size={20} color="#D32F2F" />
                        <Paragraph color="$negative"
                        >
                            Excluir conversa
                        </Paragraph>
                </HStack>
            </Pressable>

            <Actionsheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
                <ActionsheetBackdrop backgroundColor="#000" />
                <ActionsheetContent bgColor="$gray200">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator bgColor="#000" />
                    </ActionsheetDragIndicatorWrapper>

                    <VStack p="$4">
                        <Title
                            size="lg"
                            mb="$2"
                        >
                            Deseja excluir a conversa com {conversationName}?
                        </Title>
                        <VStack mt="$5">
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
                                <Title size="md"
                                    textAlign="center"
                                >
                                    Cancelar
                                </Title>
                            </Pressable>
                        </VStack>
                    </VStack>
                </ActionsheetContent>
            </Actionsheet>
        </Fragment>
    );
};
