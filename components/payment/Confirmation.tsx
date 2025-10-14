import {
    Dispatch,
    Fragment,
    SetStateAction,
    useMemo,
    useState,
    useEffect,
    useCallback,
} from "react";

import { Dimensions, Modal, InteractionManager } from "react-native";
import { useTranslation } from "react-i18next";

import * as Clipboard from "expo-clipboard";

import {Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetItem, ButtonText, Divider, HStack, ScrollView, VStack, Box, Spinner, Pressable, useToken} from "@/gluestackComponents";
import { Button } from "../ui/Button";

import { PaymentItems } from "@/app/(conversations)/[conversationId]";

import { useAuth, User } from "@/Context/AuthProvider";

import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";

import {
    createPaymentIntent,
    findTransactionById,
    isConfirmationResponse,
    isSuccessResponse,
} from "@/connection/stripe/StripeConnection";
import { getPaymentMethods } from "@/connection/wallet/WalletConnection";

import { useBalance } from "@/providers/BalanceProvider";

import { GoBack } from "../ui/GoBack";

import { PaymentSheetComponent } from ".";
import { Receipt } from "./Receipt";
import {
    PaymentMethodSelection,
    PaymentMethods,
} from "./PaymentMethodSelection";

import { CardSelection } from "./CardSelection";
import { PaymentMethodsDetails } from "./PaymentMethodsDetails";
import { PixPaymentCard } from "./PixPaymentCard";
import { PriceMismatchModal } from "./PriceMismatchModal";

import { toast } from "burnt";

import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useSocket } from "@/Context/SocketProvider";
import { useRouter } from "expo-router";
import { HeaderModal } from "../ui/HeaderModal";
import { Description, Label, Paragraph, Title } from "../typography";

type ConfirmationProps = {
    conversationId: string;
    contact: User | undefined;
    paymentItems: PaymentItems;
    setSendToPayment: Dispatch<SetStateAction<boolean>>;
};

export const Confirmation = ({
    conversationId,
    contact,
    paymentItems,
    setSendToPayment,
}: ConfirmationProps) => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const { socket } = useSocket();
    const router = useRouter();
    const { t } = useTranslation();

    const { data: paymentMethodsData } = useQuery({
        queryKey: ["paymentMethods"],
        queryFn: getPaymentMethods,
    });

    const { balance } = useBalance();

    const formattedBalance = balance
        ? (balance / 100).toFixed(2).replace(".", ",")
        : "0,00";

    const [showSummary, setShowSummary] = useState(false);

    const [showMethodSelection, setShowMethodSelection] = useState(true);

    const [showCardSelection, setShowCardSelection] = useState(false);

    const [selectedPaymentMethods, setSelectedPaymentMethods] =
        useState<PaymentMethods>({
            balance: false,
            useCard: false,
            cardId: null,
            pix: false,
        });

    const [selectedInstallments, setSelectedInstallments] = useState(1);

    const [showReceipt, setShowReceipt] = useState(false);

    const [clientSecret, setClientSecret] = useState<string | null>(null);

    const [transactionId, setTransactionId] = useState<string | null>(null);

    const [isPolling, setIsPolling] = useState(false);

    const [transactionInfo, setTransactionInfo] = useState<{
        cardBrand?: string;
        last4?: string;
        installments?: number;
        successfullAt?: string;
    }>({});

    const [pixData, setPixData] = useState<{
        pixKey: string;
    } | null>(null);

    const { width, height } = Dimensions.get("window");

    const [showDetailsExpanded, setShowDetailsExpanded] = useState(true);

    const cleanupModals = useCallback(() => {
        setShowMethodSelection(false);
        setShowCardSelection(false);
        setShowSummary(false);
        setShowReceipt(false);
        setSendToPayment(false);
        setIsPolling(false);
    }, [setSendToPayment]);

    const [pixConfirmed, setPixConfirmed] = useState(false);

    const [hasNoCards, setHasNoCards] = useState(false);

    const [showRedirectModal, setShowRedirectModal] = useState(false);

    const [isTransitioning, setIsTransitioning] = useState(false);

    const [showPriceMismatchModal, setShowPriceMismatchModal] = useState(false);
    const [priceMismatchData, setPriceMismatchData] = useState<{
        serverTotal: number;
        correctItems: {
            name: string;
            description?: string;
            amount: number;
            quantity: number;
        }[];
        clientTotal: number;
    } | null>(null);

    const [currentClientTotal, setCurrentClientTotal] = useState(0);

    const handleMethodsSelected = (methods: PaymentMethods) => {
        setSelectedPaymentMethods(methods);
    };

    const handleNoCardsAvailable = () => {
        setHasNoCards(true);
    };

    const handleNavigateToNewCard = () => {
        setShowRedirectModal(true);
        setIsTransitioning(true);
        cleanupModals();
        InteractionManager.runAfterInteractions(() => {
            setTimeout(() => {
                router.replace("/(wallet)/(card)/newcard");
            }, 100);
        });
    };

    const handleProceedToSummary = () => {
        const hasSelectedMethod = Object.values(selectedPaymentMethods).some(
            (value) => typeof value === "boolean" && value === true,
        );

        if (!hasSelectedMethod) {
            toast({
                title: "Selecione uma forma de pagamento",
                preset: "error",
            });
            return;
        }

        if (selectedPaymentMethods.useCard) {
            setShowMethodSelection(false);
            setShowCardSelection(true);
        } else {
            setShowMethodSelection(false);
            setShowSummary(true);
        }
    };

    const handleCardSelected = (cardId: number) => {
        setSelectedPaymentMethods((prev) => ({
            ...prev,
            cardId,
        }));
    };

    const handleInstallmentsSelected = (installments: number) => {
        setSelectedInstallments(installments);
    };

    const handleProceedFromCardSelection = () => {
        if (!selectedPaymentMethods.cardId) {
            toast({
                title: "Selecione um cartão",
                preset: "error",
            });
            return;
        }
        setShowCardSelection(false);
        setShowSummary(true);
    };

    const handleCloseSummary = ({ success = true }: { success?: boolean }) => {
        setShowSummary(false);
        setShowMethodSelection(false);
        setShowCardSelection(false);
        setSendToPayment(success);
    };

    const handleCloseReceipt = () => {
        setShowReceipt(false);
        setShowSummary(false);
        setSendToPayment(false);
    };

    const pollTransaction = async (id: string) => {
        setIsPolling(true);
        setShowSummary(false);
        let attempts = 0;
        const maxAttempts = 10;

        const intervalId = setInterval(async () => {
            attempts++;

            try {
                const transaction = await findTransactionById(id);
                if (transaction && transaction.status === "SUCCESS") {
                    clearInterval(intervalId);
                    setIsPolling(false);

                    const successEvent = Array.isArray(
                        transaction.statusHistory,
                    )
                        ? transaction.statusHistory.find(
                              (e: { event: string; at: string }) =>
                                  e.event === "payment_intent.succeeded" ||
                                  e.event === "balance_payment.succeeded",
                          )
                        : null;

                    setTransactionInfo({
                        cardBrand: transaction.cardBrand,
                        last4: transaction.last4,
                        installments: transaction.installments,
                        successfullAt: successEvent?.at,
                    });
                    queryClient.invalidateQueries({
                        queryKey: ["balance"],
                    });

                    queryClient.invalidateQueries({
                        queryKey: ["transactions"],
                    });

                    setShowReceipt(true);
                } else if (attempts >= maxAttempts) {
                    clearInterval(intervalId);
                    setIsPolling(false);
                    toast({
                        title: "Erro ao processar pagamento. Tente novamente.",
                        preset: "error",
                    });
                    handleCloseSummary({ success: false });
                }
            } catch (error) {
                console.error("Erro ao buscar transação:", error);
                if (attempts >= maxAttempts) {
                    clearInterval(intervalId);
                    setIsPolling(false);
                    toast({
                        title: "Erro ao processar pagamento. Tente novamente.",
                        preset: "error",
                    });
                    handleCloseSummary({ success: false });
                }
            }
        }, 1200);
    };

    const {
        mutate: handleCreatePaymentIntent,
        isPending: isCreatingPaymentIntent,
    } = useMutation({
        mutationFn: createPaymentIntent,
        onSuccess: async (data) => {
            if (isConfirmationResponse(data)) {
                setPriceMismatchData({
                    serverTotal: data.serverTotal,
                    correctItems: data.correctItems,
                    clientTotal:
                        currentClientTotal ||
                        paymentItems.reduce(
                            (acc, item) => acc + item.amount * item.quantity,
                            0,
                        ),
                });
                setShowPriceMismatchModal(true);
                return;
            }

            if (isSuccessResponse(data)) {
                if (
                    selectedPaymentMethods.pix &&
                    data.status === "pending" &&
                    data.pixKey
                ) {
                    setPixData({ pixKey: data.pixKey });
                    setTransactionId(data.transactionId);
                    return;
                } else if (data.status === "succeeded") {
                    setTransactionId(data.transactionId);
                    if (!selectedPaymentMethods.pix) {
                        pollTransaction(data.transactionId);
                    }
                    return;
                } else if (data.clientSecret) {
                    setClientSecret(data.clientSecret);
                    setTransactionId(data.transactionId);
                } else {
                    toast({
                        title: "Não foi possivel criar o pagamento!",
                        preset: "error",
                    });
                }
            }
        },
        onError: (err: any) => {
            console.error("Erro ao criar Payment Intent:", err.response.data);
            toast({
                title: "Não foi possivel criar o pagamento!",
                preset: "error",
            });
        },
    });

    const handleAcceptPriceMismatch = useCallback(() => {
        if (!priceMismatchData || !contact) return;

        setShowPriceMismatchModal(false);
        setPriceMismatchData(null);

        // Set a flag to indicate we should proceed with server amount
        setCurrentClientTotal(priceMismatchData.serverTotal);

        // Retry the original payment flow with server amount
        const items = paymentItems.filter((item) => item.quantity > 0);
        handleCreatePaymentIntent({
            items,
            contact,
            intention: "CHAT_APRESENTATION",
            metadata: { conversationId },
            paymentMethods: selectedPaymentMethods,
            installments: selectedInstallments,
            clientAmount: priceMismatchData.serverTotal,
            acceptServerAmount: true,
        });
    }, [
        priceMismatchData,
        contact,
        paymentItems,
        selectedPaymentMethods,
        selectedInstallments,
        conversationId,
        handleCreatePaymentIntent,
    ]);

    const handleCancelPriceMismatch = useCallback(() => {
        setShowPriceMismatchModal(false);
        setPriceMismatchData(null);
    }, []);

    const HandleCreatePaymentIntent = useCallback(() => {
        if (!contact) {
            toast({ title: "Usuário não encontrado!", preset: "error" });
            return;
        }
        const paymentItemsTotal = paymentItems.reduce(
            (acc, item) => acc + item.amount * item.quantity,
            0,
        );
        setCurrentClientTotal(paymentItemsTotal);
        const items = paymentItems.filter((item) => item.quantity > 0);
        handleCreatePaymentIntent({
            items,
            contact,
            intention: "CHAT_APRESENTATION",
            metadata: { conversationId },
            paymentMethods: selectedPaymentMethods,
            installments: selectedInstallments,
            clientAmount: paymentItemsTotal,
            acceptServerAmount: false,
        });
    }, [
        contact,
        paymentItems,
        selectedPaymentMethods,
        selectedInstallments,
        conversationId,
    ]);

    const handleSuccess = async () => {
        await queryClient.setQueryData(["conversations"], (oldData: any) => {
            if (!oldData) return;
            if (!oldData.pages) return;
            const conversations =
                oldData.pages[oldData.pages.length - 1].conversations;
            return {
                ...oldData,
                conversations: conversations.map((conversation: any) => {
                    if (conversation.id === conversationId) {
                        return {
                            ...conversation,
                            messages: conversation.messages.map(
                                (message: any) => {
                                    if (message.senderId === user?.id) {
                                        return {
                                            ...message,
                                            deliveredAt: new Date(),
                                        };
                                    }
                                    return message;
                                },
                            ),
                        };
                    }
                    return conversation;
                }),
            };
        });
        await queryClient.setQueryData(
            ["conversationMessage", conversationId],
            (oldData: any) => {
                if (!oldData) return;
                return {
                    ...oldData,
                    messages: oldData.messages.map((message: any) => {
                        if (message.senderId === user?.id) {
                            return { ...message, deliveredAt: new Date() };
                        }
                        return message;
                    }),
                };
            },
        );
    };

    const totalAmount = useMemo(() => {
        return (
            paymentItems.reduce(
                (acc, item) => acc + item.amount * item.quantity,
                0,
            ) / 100
        )
            .toFixed(2)
            .replace(".", ",");
    }, [paymentItems]);

    useEffect(() => {
        if (!socket || !user?.id) return;
        socket.emit("joinUserRoom", { userId: user.id });

        return () => {
            if (socket) {
                socket.off("pixPaymentConfirmed");
            }
            cleanupModals();
        };
    }, [socket, user?.id, cleanupModals]);

    useEffect(() => {
        return () => {
            cleanupModals();
        };
    }, [cleanupModals]);

    const handlePixPaymentConfirmed = useCallback(
        (data: any) => {
            setIsPolling(false);
            let successfullAt = undefined;
            if (Array.isArray(data.statusHistory)) {
                const successEvent = data.statusHistory.find(
                    (e: { event: string; at: string }) =>
                        e.event === "payment_intent.succeeded" ||
                        e.event === "balance_payment.succeeded",
                );
                successfullAt = successEvent?.at;
            }
            setTransactionInfo({
                successfullAt,
            });
            queryClient.invalidateQueries({ queryKey: ["balance"] });
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            setPixConfirmed(true);
            setTimeout(() => {
                setShowSummary(false);
                setShowReceipt(true);
            }, 3500);
        },
        [queryClient],
    );

    useEffect(() => {
        if (!socket) return;
        socket.on("pixPaymentConfirmed", handlePixPaymentConfirmed);
        return () => {
            socket.off("pixPaymentConfirmed", handlePixPaymentConfirmed);
        };
    }, [socket, handlePixPaymentConfirmed]);

    return (
        <Fragment  >
            {isPolling && (
                <Box
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width,
                        height,
                        backgroundColor: "$background0",
                    }}
                    justifyContent="center"
                    alignItems="center"
                    zIndex={2000}
                >
                    <Spinner size="large" />
                </Box>
            )}

            {/*  Modal Cartao de Credito - Selecionado */}
            <Actionsheet
                isOpen={showMethodSelection}
                onClose={() => handleCloseSummary({ success: false })}
            >
                <ActionsheetBackdrop />
                <ActionsheetContent zIndex={999} bgColor="$background0" >
                    <HeaderModal
                        title={t("confirmation.payment")}
                        leftIcon="arrow-left"
                        onLeftPress={() =>
                            handleCloseSummary({ success: false })
                        }
                    />

                    <ActionsheetItem>
                        <VStack pt="$2" w="$full">
                            <PaymentMethodSelection
                                totalAmount={totalAmount}
                                onMethodsSelected={handleMethodsSelected}
                            />
                            <Button mt="$4" onPress={handleProceedToSummary}>
                                <ButtonText textAlign="center">
                                    {t("common.continue")}
                                </ButtonText>
                            </Button>
                        </VStack>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>

            {/*  Modal Saldo na Carteira - Selecionado */}
            <Actionsheet
                isOpen={showCardSelection}
                onClose={() => handleCloseSummary({ success: false })}
            >
                <ActionsheetBackdrop />
                <ActionsheetContent zIndex={999} bgColor="$background0" >
                    <HeaderModal
                        title={t("confirmation.title")}
                        leftIcon="arrow-left"
                        onLeftPress={() => {
                            setShowCardSelection(false);
                            setShowMethodSelection(true);
                        }}
                    />

                    <ActionsheetItem>
                        <VStack pt="$2" w="$full" gap="$4">
                            <CardSelection
                                onCardSelected={handleCardSelected}
                                onInstallmentsSelected={
                                    handleInstallmentsSelected
                                }
                                selectedCardId={selectedPaymentMethods.cardId}
                                onNoCardsAvailable={handleNoCardsAvailable}
                            />
                            <Button
                                mt="$4"
                                onPress={
                                    hasNoCards
                                        ? handleNavigateToNewCard
                                        : handleProceedFromCardSelection
                                }
                            >
                                <ButtonText textAlign="center">
                                    {hasNoCards
                                        ? t("confirmation.register")
                                        : t("common.continue")}
                                </ButtonText>
                            </Button>
                        </VStack>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>

            {/*  Modal Pix - Selecionado */}
            <Actionsheet
                isOpen={showSummary}
                onClose={() => handleCloseSummary({ success: false })}
            >
                <ActionsheetBackdrop />
                <ActionsheetContent zIndex={999}  px="$0" bgColor="$background0">
                    <HeaderModal
                        title={t("confirmation.paymentSummary")}
                        leftIcon="arrow-left"
                        onLeftPress={() => {
                            setShowMethodSelection(true);
                            setShowSummary(false);
                        }}
                    />
                    <ActionsheetItem px="$0">
                        <ScrollView
                            style={{ flex: 1, maxHeight: height * 0.9 }}
                            contentContainerStyle={{ flexGrow: 1 }}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            <VStack pt="$2" px="$4" gap="$2" w="$full">
                                <Title pt="$4" pb="$4">
                                    {t("confirmation.sendingTo", {
                                        name: contact?.name,
                                    })}
                                </Title>

                                <VStack gap="$4">
                                    <Divider />

                                    <Pressable
                                        onPress={() =>
                                            setShowDetailsExpanded((v) => !v)
                                        }
                                    >
                                        <HStack
                                            alignItems="center"
                                            justifyContent="space-between"
                                        >
                                            <Label>
                                                {t("confirmation.sendDetails")}
                                            </Label>
                                            {showDetailsExpanded ? (
                                                <ChevronUp
                                                    size={20}
                                                    color="$black"
                                                />
                                            ) : (
                                                <ChevronDown
                                                    size={20}
                                                    color="$black"
                                                />
                                            )}
                                        </HStack>
                                    </Pressable>
                                    {showDetailsExpanded && (
                                        <VStack gap="$2">
                                            {paymentItems
                                                .filter(
                                                    (item: any) =>
                                                        Number(
                                                            item.amount *
                                                                item.quantity,
                                                        ) > 0,
                                                )
                                                .map(
                                                    (
                                                        item: any,
                                                        index: number,
                                                    ) => (
                                                        <HStack
                                                            key={index}
                                                            justifyContent="space-between"
                                                        >
                                                            <Description>
                                                                {t(
                                                                    "confirmation.itemName",
                                                                    {
                                                                        name: item.name,
                                                                    },
                                                                )}
                                                                :
                                                            </Description>
                                                            <Description weight="semibold">
                                                                R${" "}
                                                                {(
                                                                    (item.amount *
                                                                        item.quantity) /
                                                                    100
                                                                )
                                                                    .toFixed(2)
                                                                    .replace(
                                                                        ".",
                                                                        ",",
                                                                    )}
                                                            </Description>
                                                        </HStack>
                                                    ),
                                                )}
                                        </VStack>
                                    )}
                                </VStack>

                                <VStack marginVertical={10}>
                                    <Divider />
                                </VStack>

                                <VStack gap="$4">
                                    <PaymentMethodsDetails
                                        formattedBalance={formattedBalance}
                                        paymentMethodsData={paymentMethodsData}
                                        selectedPaymentMethods={
                                            selectedPaymentMethods
                                        }
                                        totalAmount={totalAmount}
                                        selectedInstallments={
                                            selectedInstallments
                                        }
                                    />
                                    {selectedPaymentMethods.pix && pixData && (
                                        <PixPaymentCard
                                            pixKey={pixData.pixKey}
                                            onCopy={() => {
                                                if (pixData.pixKey) {
                                                    Clipboard.setStringAsync(
                                                        pixData.pixKey,
                                                    );
                                                    toast({
                                                        title: t(
                                                            "confirmation.pix.copied",
                                                        ),
                                                        haptic: "success",
                                                    });
                                                }
                                            }}
                                            confirmed={pixConfirmed}
                                        />
                                    )}
                                </VStack>
                                <Button
                                    mt={pixData ? 0 : "$4"}
                                    onPress={
                                        pixData
                                            ? () => {
                                                  if (pixData.pixKey) {
                                                      Clipboard.setStringAsync(
                                                          pixData.pixKey,
                                                      );
                                                      toast({
                                                          title: t(
                                                              "confirmation.pix.copied",
                                                          ),
                                                          haptic: "success",
                                                      });
                                                  }
                                              }
                                            : HandleCreatePaymentIntent
                                    }
                                    disabled={isCreatingPaymentIntent}
                                    bgColor={
                                        pixData
                                            ? "transparent"
                                            : "$primaryDefault"
                                    }
                                >
                                    {isCreatingPaymentIntent ? (
                                        <Spinner size="small" color="white" />
                                    ) : (
                                        <ButtonText
                                            textAlign="center"
                                            size={pixData ? "md" : "md"}
                                            mb={pixData ? 4 : 0}
                                            color={
                                                pixData
                                                    ? "$primaryDefault"
                                                    : "white"
                                            }
                                        >
                                            {pixData
                                                ? t("confirmation.pix.copy")
                                                : t("confirmation.pix.confirm")}
                                        </ButtonText>
                                    )}
                                </Button>
                            </VStack>
                        </ScrollView>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>
            {clientSecret && (
                <PaymentSheetComponent
                    clientSecret={clientSecret}
                    autoPresent={true}
                    onSuccess={async () => {
                        await handleSuccess();
                        transactionId && pollTransaction(transactionId);
                    }}
                    onError={(err) => {
                        console.error("Erro ao processar pagamento:", err);
                        handleCloseSummary({ success: false });
                    }}
                />
            )}
            <Receipt
                showReceipt={showReceipt}
                handleCloseReceipt={handleCloseReceipt}
                paymentItems={paymentItems}
                contact={contact}
                totalAmount={totalAmount}
                transactionId={
                    transactionId ?? "Id da transação não encontrado"
                }
                selectedPaymentMethods={selectedPaymentMethods}
                paymentMethodsData={paymentMethodsData}
                formattedBalance={formattedBalance}
                selectedInstallments={selectedInstallments}
                successfullAt={transactionInfo.successfullAt}
            />
            <Modal
                transparent
                visible={showRedirectModal || isTransitioning}
                animationType="fade"
                statusBarTranslucent
            >
                <Box
                    position="absolute"
                    top={0}
                    left={0}
                    width="100%"
                    height="100%"
                    bgColor="rgba(0, 0, 0, 0.7)"
                    justifyContent="center"
                    alignItems="center"
                    pointerEvents="auto"
                >
                    <VStack
                        bgColor="white"
                        borderRadius={12}
                        padding={24}
                        alignItems="center"
                        minWidth={220}
                        space="md"
                    >
                        <HStack alignItems="center" gap="$3">
                            <Spinner size="large" />
                            <Paragraph textAlign="center">
                                {t("confirmation.redirecting")}
                            </Paragraph>
                        </HStack>
                    </VStack>
                </Box>
            </Modal>
            {priceMismatchData && (
                <PriceMismatchModal
                    isOpen={showPriceMismatchModal}
                    onClose={handleCancelPriceMismatch}
                    onAccept={handleAcceptPriceMismatch}
                    serverTotal={priceMismatchData.serverTotal}
                    correctItems={priceMismatchData.correctItems}
                    clientTotal={priceMismatchData.clientTotal}
                />
            )}
        </Fragment>
    );
};
