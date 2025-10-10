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
import { Description, Title } from "../typography";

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
            <ActionsheetContent>
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator bgColor="$black" />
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
                            <Text
                                size="sm"
                                color="$gray500"
                                fontWeight="$medium"
                            >
                                Comparação de valores
                            </Text>

                            <HStack
                                justifyContent="space-between"
                                alignItems="center"
                                w="$full"
                                px="$4"
                            >
                                <VStack gap="$2" alignItems="center" flex={1}>
                                    <Text
                                        size="xs"
                                        color="$gray400"
                                        textTransform="uppercase"
                                        fontWeight="$medium"
                                    >
                                        Anterior
                                    </Text>
                                    <Text
                                        size="xl"
                                        fontWeight="$semibold"
                                        textAlign="center"
                                    >
                                        {formatMoney(clientTotal)}
                                    </Text>
                                </VStack>

                                <VStack gap="$2" alignItems="center" flex={1}>
                                    <Text
                                        size="xs"
                                        color="$gray400"
                                        textTransform="uppercase"
                                        fontWeight="$medium"
                                    >
                                        Diferença
                                    </Text>
                                    <Text
                                        size="lg"
                                        color={
                                            isHigher ? "$red600" : "$green600"
                                        }
                                        fontWeight="$bold"
                                        textAlign="center"
                                    >
                                        {isHigher ? "+" : ""}
                                        {formatMoney(Math.abs(difference))}
                                    </Text>
                                </VStack>

                                <VStack gap="$2" alignItems="center" flex={1}>
                                    <Text
                                        size="xs"
                                        color="$primaryDefault"
                                        textTransform="uppercase"
                                        fontWeight="$bold"
                                    >
                                        Novo
                                    </Text>
                                    <Text
                                        size="xl"
                                        fontWeight="$bold"
                                        color="$primaryDefault"
                                        textAlign="center"
                                    >
                                        {formatMoney(serverTotal)}
                                    </Text>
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
                            <Text
                                color="$gray600"
                                size="md"
                                fontWeight="$medium"
                            >
                                Agora não
                            </Text>
                        </Pressable>
                    </VStack>
                </VStack>
            </ActionsheetContent>
        </Actionsheet>
    );
};
