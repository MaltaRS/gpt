import React from "react";
import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    VStack,
    HStack,
    Pressable,
    Text,
    ButtonText,
    Box,
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import { HeaderModal } from "../ui/HeaderModal";
import { Description, Paragraph, Title } from "../typography";

type PriceMismatchModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onAccept: () => void;
    serverTotal: number;
    correctItems: {
        name: string;
        description?: string;
        amount: number;
        quantity: number;
    }[];
    clientTotal: number;
};

export const PriceMismatchModal = ({
    isOpen,
    onClose,
    onAccept,
    serverTotal,
    correctItems,
    clientTotal,
}: PriceMismatchModalProps) => {
    const formatMoney = (amount: number) => {
        return `R$ ${(amount / 100).toFixed(2).replace(".", ",")}`;
    };

    const difference = serverTotal - clientTotal;
    const isHigher = difference > 0;

    return (
        <Actionsheet isOpen={isOpen} onClose={onClose} zIndex={999}>
            <ActionsheetBackdrop />
            <ActionsheetContent bgColor="$background0" >
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>

                <HeaderModal
                    title="Valor atualizado"
                    leftIcon="x"
                    onLeftPress={onClose}
                />

                <VStack gap="$8" px="$6" pb="$8" alignItems="center">
                    {/* Ícone ou emoji para tornar mais amigável */}
                    <Box mt="$2">
                        <Text fontSize="$6xl">💰</Text>
                    </Box>

                    <VStack gap="$3" alignItems="center">
                        <Title size="lg" textAlign="center">
                            O valor mudou um pouquinho
                        </Title>
                        <Description textAlign="center" color="$gray600">
                            Houve uma pequena atualização nos preços. Que tal
                            confirmar o novo valor?
                        </Description>
                    </VStack>

                    <VStack gap="$8" w="$full">
                        <VStack gap="$5" alignItems="center">
                            <Paragraph
                                size="sm" >
                                Comparação de valores
                            </Paragraph>

                            <HStack
                                justifyContent="space-between"
                                alignItems="center"
                                w="$full"
                                px="$4"
                            >
                                <VStack gap="$2" alignItems="center" flex={1}>
                                    <Description >
                                        Anterior
                                    </Description>
                                    <Paragraph
                                        size="xl"
                                        fontWeight="$semibold"
                                        textAlign="center"
                                    >
                                        {formatMoney(clientTotal)}
                                    </Paragraph>
                                </VStack>

                                <VStack gap="$2" alignItems="center" flex={1}>
                                    <Description
                                        size="xs"
                                        color="$text400"
                                        textTransform="uppercase"
                                    >
                                        Diferença
                                    </Description>
                                    <Paragraph
                                        size="lg"
                                        color={
                                            isHigher ? "$red600" : "$green600"
                                        }
                                        fontWeight="$bold"
                                        textAlign="center"
                                    >
                                        {isHigher ? "+" : ""}
                                        {formatMoney(Math.abs(difference))}
                                    </Paragraph>
                                </VStack>

                                <VStack gap="$2" alignItems="center" flex={1}>
                                    <Description  >
                                        Novo
                                    </Description>
                                    <Paragraph
                                        size="xl"
                                        color="$primaryDefault"
                                        textAlign="center"
                                    >
                                        {formatMoney(serverTotal)}
                                    </Paragraph>
                                </VStack>
                            </HStack>
                        </VStack>
                    </VStack>

                    <VStack gap="$3" w="$full" mt="$2">
                        <Button onPress={onAccept}>
                            <ButtonText textAlign="center" size="md">
                                Continuar com o novo valor
                            </ButtonText>
                        </Button>

                        <Pressable
                            onPress={onClose}
                            py="$3"
                            alignItems="center"
                            justifyContent="center"
                        >
                            <Paragraph>
                                Agora não
                            </Paragraph>
                        </Pressable>
                    </VStack>
                </VStack>
            </ActionsheetContent>
        </Actionsheet>
    );
};
