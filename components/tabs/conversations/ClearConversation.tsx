import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";

import  { 
    Caption, 
    Heading, 
    Label, 
    ProfileName, 
    Paragraph, 
    Title  } from "@/components/typography";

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

import { XCircle } from "lucide-react-native";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { clearConversation } from "@/connection/conversations/ConversationConnection";

type ClearConversationProps = {
    conversationId: string;
    conversationName: string;
    onClose: () => void;
};

export const ClearConversation = ({
    conversationId,
    conversationName,
    onClose,
}: ClearConversationProps) => {
    const queryClient = useQueryClient();
    const { t } = useTranslation();

    const [isOpen, setIsOpen] = useState(false);

    const { mutate, isPending: isLoading } = useMutation({
        mutationFn: (conversationId: string) =>
            clearConversation(conversationId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["conversations"],
            });
        },
        onError: (error) => {
            // @ts-expect-error
            console.error("Erro ao limpar a conversa:", error.response.data);
        },
    });

    const handleClear = () => {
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
                    <XCircle size={20} color="#000" />
                        <Paragraph
                        >
                          {t("clearConversation.action")}
                        </Paragraph>
                </HStack>
            </Pressable>

            <Actionsheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
                <ActionsheetBackdrop/>
                <ActionsheetContent>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator/>
                    </ActionsheetDragIndicatorWrapper>

                    <VStack p="$4">
                        <Title

                            mb="$2"
                        >
                           {t("clearConversation.confirmMessage", { conversationName })}
                        </Title>
                        <VStack mt="$5">
                            <Button
                                onPress={handleClear}
                                isDisabled={isLoading}
                                bgColor="$negative"
                            >
                                {isLoading ? (
                                    <ButtonIcon>
                                        <Spinner color="white" />
                                    </ButtonIcon>
                                ) : (
                                    <ButtonText
                                    >
                                       {t("clearConversation.action")}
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
                                    {t("clearConversation.cancel")}
                                </Title>
                            </Pressable>
                        </VStack>
                    </VStack>
                </ActionsheetContent>
            </Actionsheet>
        </Fragment>
    );
};
