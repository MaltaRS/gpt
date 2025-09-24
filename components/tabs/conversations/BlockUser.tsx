import { Fragment, useEffect, useState } from "react";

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
    Box,
} from "@/gluestackComponents";

import { Button } from "@/components/ui/Button";
import { useTranslation } from "react-i18next";


import  { 
    Caption, 
    Heading, 
    Label, 
    SubTitle,
    ProfileName, 
    Paragraph, 
    Title  } from "@/components/typography";

import Octicons from "@expo/vector-icons/Octicons";

import { useBlockUser } from "@/hooks/BlockUser";

import { isUserBlocked } from "@/connection/auth/UserConnection";

import { useQueryClient } from "@tanstack/react-query";

type BlockUserProps = {
    blockedId: string;
    blockedName: string;
    onClose: () => void;
    onBlock?: () => void;
    isBlocked?: boolean;
    showTrigger?: boolean;
    isOpen?: boolean;
};

export const BlockUser = ({
    blockedId,
    blockedName,
    onClose,
    onBlock,
    isBlocked: initialIsBlocked,
    showTrigger = true,
    isOpen: controlledIsOpen,
}: BlockUserProps) => {
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    const [isOpen, setIsOpen] = useState(false);
    const [isBlocked, setIsBlocked] = useState<boolean | null>(null);

    const { block, unblock } = useBlockUser();

    useEffect(() => {
        const checkIfBlocked = async () => {
            if (initialIsBlocked !== undefined) {
                setIsBlocked(initialIsBlocked);
                return;
            }
            const blockedStatus = await isUserBlocked(blockedId);
            setIsBlocked(blockedStatus);
        };

        checkIfBlocked();
    }, [blockedId, initialIsBlocked]);

    const handleAction = () => {
        if (onBlock) {
            onBlock();
            return;
        }

        if (isBlocked) {
            unblock.mutate(blockedId, {
                onSuccess: () => {
                    setIsBlocked(false);
                    setIsOpen(false);
                    onClose();
                    queryClient.invalidateQueries({
                        queryKey: ["blockedUsers"],
                    });
                },
            });
        } else {
            block.mutate(blockedId, {
                onSuccess: () => {
                    setIsBlocked(true);
                    setIsOpen(false);
                    onClose();
                    queryClient.invalidateQueries({
                        queryKey: ["blockedUsers"],
                    });
                },
            });
        }
    };

    const modalOpen =
        controlledIsOpen !== undefined ? controlledIsOpen : isOpen;

    return (
        <Fragment>
            {showTrigger && (
                <Pressable onPress={() => setIsOpen(true)}>
                    <HStack py="$3" px="$3" alignItems="center" gap="$3">
                        <Box width={16} ml="$1">
                            <Octicons
                                name="circle-slash"
                                size={16}
                                color={isBlocked ? "#007BFF" : "#D32F2F"}
                            />
                        </Box>
                        <Paragraph color={isBlocked ? "#007BFF" : "$negative"  }
                        >
                             {isBlocked ? t("blockUser.trigger.unblock") : t("blockUser.trigger.block")}
                        </Paragraph>
                    </HStack>
                </Pressable>
            )}

            <Actionsheet
                isOpen={modalOpen}
                onClose={() => {
                    if (controlledIsOpen === undefined) {
                        setIsOpen(false);
                    }
                    onClose();
                }}
            >
                <ActionsheetBackdrop backgroundColor="#000" />
                <ActionsheetContent bgColor="#fff">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator bgColor="#000" />
                    </ActionsheetDragIndicatorWrapper>

                    <VStack p="$4" w="$full" >
                        <Title
                            size="lg"
                            mb="$2"
                        >
                            {isBlocked
                               ? t("blockUser.title.unblock", { name: blockedName })
                              : t("blockUser.title.block", { name: blockedName })}
                        </Title>
                        <Paragraph size="sm">
                            {isBlocked
                                 ? t("blockUser.description.unblock")
                                 : t("blockUser.description.block")}
                        </Paragraph>
                        <VStack mt="$5">
                            <Button
                                onPress={handleAction}
                                isDisabled={
                                    block.isPending || unblock.isPending
                                }
                                bgColor={
                                    isBlocked ? "$primaryDefault" : "$negative"
                                }
                            >
                                {block.isPending || unblock.isPending ? (
                                    <ButtonIcon>
                                        <Spinner color="white" />
                                    </ButtonIcon>
                                ) : (
                                    <ButtonText
                                    >   
                                        {isBlocked ? t("blockUser.action.unblock") : t("blockUser.action.block")}
                                    </ButtonText>
                                )}
                            </Button>
                            <Pressable
                                w="$full"
                                mt="$3"
                                p="$2"
                                onPress={() => {
                                    if (controlledIsOpen === undefined) {
                                        setIsOpen(false);
                                    }
                                    onClose();
                                }}
                            >
                                    <ButtonText alignSelf="center" >
                                        {t("blockUser.cancel")}
                                    </ButtonText>

                            </Pressable>
                        </VStack>
                    </VStack>
                </ActionsheetContent>
            </Actionsheet>
        </Fragment>
    );
};