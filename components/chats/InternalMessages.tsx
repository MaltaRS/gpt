import { Dispatch, Fragment, SetStateAction, useEffect, useState, useRef } from "react";
import { Modal, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";

import { PaymentItems } from "@/app/(conversations)/[conversationId]";
import { MessagesPayload } from "@/connection/conversations/ConversationConnection";
import { useTranslation } from "react-i18next";

import {Actionsheet, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, ActionsheetBackdrop, ActionsheetContent, ActionsheetItem, ButtonText, Divider, HStack, Text, VStack, useToken} from "@/gluestackComponents";
import { toast } from "burnt";

import { ConversationPriority } from "@/Context/ChatProvider";
import { Button } from "../ui/Button";
import { formatMoney } from "@/utils/money";

import NewCard from "@/app/(wallet)/(card)/newcard";
import { Description, Paragraph, Title } from "../typography";

type InternalMessagesProps = {
  isLoading: boolean;
  sendToPayment: boolean;
  contactConversation: MessagesPayload;
  paymentItems: PaymentItems;
  contactName: string | undefined;
  needAnswerOpen?: boolean | undefined;
  shouldNotShowAnything?: boolean;
  changePriority: (priority: ConversationPriority) => void;
  handleSendToPayment: () => void;
  gaveRightAnswer: () => void;
  finishChat: () => void;
  likeToAnswer: (need: boolean) => void;
  setNeedAnswerOpen: Dispatch<SetStateAction<boolean | undefined>>;
};

type InternalMessage = {
  text: {
    title?: string;
    content?: string;
    color: any;
    fontSize: number;
    fontFamily?: string;
  };
  items?: { name: string; value: number }[];
  buttons: {
    type: "positive" | "negative";
    textColor?: string;
    text: string;
    action: () => void;
  }[];
  type: "actionSheet" | "floating";
  active: boolean;
};

export const InternalMessages = ({
  isLoading,
  sendToPayment,
  contactName,
  paymentItems,
  needAnswerOpen,
  contactConversation,
  shouldNotShowAnything,
  changePriority,
  finishChat,
  likeToAnswer,
  gaveRightAnswer,
  setNeedAnswerOpen,
  handleSendToPayment,
}: InternalMessagesProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  const [newCardOpen, setNewCardOpen] = useState(false);
  const navGuard = useRef(false);

  const openNewCard = () => {
    if (navGuard.current) return;
    navGuard.current = true;
    setNewCardOpen(true);
    setTimeout(() => (navGuard.current = false), 300);
  };

  const [answerNotNeeded, setAnswerNotNeeded] = useState<boolean | undefined>(undefined);

  const {
    isCreator,
    isFinished,
    needReply,
    answersCount,
    messages,
    isPresenting,
    contactAnswersCount,
    contactTotalAnswers,
    priority,
  } = contactConversation;

  const [internalMessages, setInternalMessages] = useState<InternalMessage[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const msgs: InternalMessage[] = [];

        const hasToPay =
            messages.every((message) => message.deliveredAt == null) &&
            isCreator;
        const askForNeedAnswer = !!!paymentItems.find(
            (items) => items.name === "Resposta",
        );

        if (needReply && !isCreator && needAnswerOpen === undefined) {
            setNeedAnswerOpen(true);
        } else if (!needReply && !isCreator && needAnswerOpen !== undefined) {
            setNeedAnswerOpen(undefined);
        }

    if (
      answerNotNeeded === undefined &&
      (isPresenting || (contactTotalAnswers > 1 && answersCount > 0)) &&
      !isCreator &&
      messages.length > 0
    ) {
      setAnswerNotNeeded(true);
    } else if (answerNotNeeded !== undefined && !isCreator && !isPresenting && answersCount <= 0) {
      setAnswerNotNeeded(undefined);
    }

    if (hasToPay) {
      if (askForNeedAnswer) {
        msgs.push({
          text: {
            title: "internalMessages.askGuarantee.title",
            content: "internalMessages.askGuarantee.content",
            color: "$gray700",
            fontSize: 16,
          },
          buttons: [
            { type: "positive", text: "internalMessages.askGuarantee.buttons.guarantee", action: () => likeToAnswer(true) },
            { type: "negative", textColor: "$primaryDefault", text: "internalMessages.askGuarantee.buttons.noGuarantee", action: () => likeToAnswer(false) },
          ],
          type: "actionSheet",
          active: true,
        });
      } else {
        msgs.push({
          text: {
            content: "internalMessages.paymentSummary.content",
            color: "$gray900",
            fontSize: 17,
          },
          items: paymentItems.map((item) => ({
            name: item.name,
            value: Number(((item.amount * item.quantity) / 100).toFixed(2)),
          })),
          buttons: [{ type: "positive", text: "internalMessages.paymentSummary.payNow", action: handleSendToPayment }],
          type: "actionSheet",
          active: true,
        });
      }
    } else if (isFinished) {
      if (!isCreator) {
        msgs.push({
          text: { content: "internalMessages.finished.archivedForUser", color: "$primaryDefault", fontSize: 17 },
          buttons: [],
          type: "floating",
          active: true,
        });
      } else {
        msgs.push({
          text: { content: "internalMessages.finished.conversationEnded", color: "$negative", fontSize: 17 },
          buttons: [],
          type: "floating",
          active: true,
        });
        msgs.push({
          text: { content: "internalMessages.finished.askToSendPaid", color: "$gray900", fontSize: 17 },
          buttons: [
            {
              type: "positive",
              text: "internalMessages.finished.sendNewPaid",
              action: () =>
                toast({
                  title: t("internalMessages.dev.toastTitle"),
                  shouldDismissByDrag: true,
                  duration: 3000,
                }),
            },
            { type: "negative", text: "common.exit", action: () => router.back() },
          ],
          type: "actionSheet",
          active: true,
        });
      }
    } else if (isPresenting && messages.length === 0) {
      msgs.push({
        text: { content: "internalMessages.waiting.presentation", color: "$primaryDefault", fontSize: 17 },
        buttons: [],
        type: "floating",
        active: !isCreator,
      });
    } else if (needReply) {
      msgs.push({
        text: {
          content: isCreator ? "internalMessages.waiting.reply" : "internalMessages.requiredReply.required",
          color: isCreator ? "$primaryDefault" : "$gray900",
          fontSize: 17,
        },
        buttons: isCreator
          ? []
          : [
              {
                type: "positive",
                text: "internalMessages.actions.reply",
                action: () => {
                  setNeedAnswerOpen(false);
                },
              },
            ],
        type: isCreator ? "floating" : "actionSheet",
        active: true,
      });
    } else if ((isPresenting || (contactTotalAnswers > 0 && answersCount > 0)) && !isCreator && messages.length > 0) {
      const isReplic = contactTotalAnswers > 0 && answersCount > 0;
      msgs.push({
        text: {
          title: "internalMessages.optionalReply.title",
          content: !isReplic
            ? "internalMessages.optionalReply.ask"
            : "internalMessages.optionalReply.replicasAsk",
          color: "$gray900",
          fontSize: 17,
        },
        buttons: [
          { type: "positive", text: "internalMessages.actions.reply", action: () => setAnswerNotNeeded(false) },
          { type: "negative", text: "internalMessages.actions.closeAndArchive", action: finishChat },
        ],
        type: "actionSheet",
        active: !isCreator,
      });
    } else if (answersCount <= 0 && isCreator) {
      msgs.push({
        text: { content: "internalMessages.waiting.reply", color: "$primaryDefault", fontSize: 17 },
        buttons: [],
        type: "floating",
        active: true,
      });
    } else if (
      (answerNotNeeded === undefined || answerNotNeeded === false) &&
      contactAnswersCount === 0 &&
      !isCreator &&
      contactTotalAnswers <= 2
    ) {
      msgs.push({
        text: {
          title: "internalMessages.grantReplica.title",
          content: "internalMessages.grantReplica.content",
          color: "$gray900",
          fontSize: 17,
        },
        buttons: [
          { type: "positive", text: "internalMessages.grantReplica.yesGrant", action: gaveRightAnswer },
          { type: "negative", text: "internalMessages.actions.closeAndArchive", action: finishChat },
        ],
        type: "actionSheet",
        active: true,
      });
    } else if (!isCreator && contactTotalAnswers > 2) {
      msgs.push({
        text: {
          content: "internalMessages.replicasLimitReached.content",
          color: "$gray900",
          fontSize: 17,
        },
        buttons: [{ type: "negative", text: "internalMessages.actions.closeAndArchive", action: finishChat }],
        type: "actionSheet",
        active: true,
      });
    } else if (!isCreator && priority === "LOW") {
      msgs.push({
        text: {
          title: "internalMessages.priority.title",
          content: "internalMessages.priority.question",
          color: "$gray900",
          fontSize: 17,
        },
        buttons: [
          { type: "positive", text: "internalMessages.priority.normal", action: () => changePriority("MEDIUM") },
          { type: "negative", text: "internalMessages.priority.high", textColor: "$warning", action: () => changePriority("HIGH") },
        ],
        type: "actionSheet",
        active: true,
      });
    } else if (answersCount <= 0 && !isCreator) {
      msgs.push({
        text: {
          content: "internalMessages.waiting.reply",
          color: priority === "HIGH" ? "$warning" : "$primaryDefault",
          fontSize: 17,
        },
        buttons: [],
        type: "floating",
        active: true,
      });
    } else if (msgs.length === 0) {
      msgs.push({
        text: { content: "", color: "$", fontSize: 17 },
        buttons: [],
        type: "floating",
        active: false,
      });
    }

    setInternalMessages(msgs);
  }, [
    contactName,
    needAnswerOpen,
    paymentItems,
    answerNotNeeded,
    priority,
    needReply,
    answersCount,
    messages,
    isPresenting,
    isCreator,
    isFinished,
    contactAnswersCount,
    contactTotalAnswers,
    shouldNotShowAnything,
    router,
    changePriority,
    gaveRightAnswer,
    finishChat,
    likeToAnswer,
    handleSendToPayment,
    setNeedAnswerOpen,
    setAnswerNotNeeded,
  ]);

  useEffect(() => {
    if (contactConversation && !isLoading) setIsReady(true);
  }, [contactConversation, isLoading]);

  return (
    <Fragment>
      {/* FLOATING */}
      {isReady &&
        !shouldNotShowAnything &&
        internalMessages
          .filter((msg) => msg.active && msg.type === "floating")
          .map((msg, index) => (
            <HStack key={index} w="$full" py="$6" justifyContent="center" alignContent="center">
              <VStack maxWidth="92%" bgColor="$background0" rounded={20} py={msg.buttons.length > 0 ? "$2" : "$3"} px="$4">
                {msg.text.title && (
                  <Text mt="$1" textAlign="center" fontWeight="$bold" fontSize={17} color="$black" mb="$1">
                    {t(msg.text.title, { firstName: contactName?.split(" ")[0] })}
                  </Text>
                )}
                {msg.text.content && (
                  <Text
                    textAlign="center"
                    fontWeight="$bold"
                    fontSize={msg.text.fontSize}
                    color={msg.text.color}
                    lineHeight={22}
                    mb={msg.buttons.length > 0 ? "$4" : "$0"}
                  >
                    {t(msg.text.content, { firstName: contactName?.split(" ")[0] })}
                  </Text>
                )}

                {msg.items && (
                  <Fragment>
                    <VStack gap="$2" >
                      {msg.items
                        .filter((item) => item.value > 0)
                        .map((item, i) => (
                          <HStack key={i} justifyContent="space-between">
                            <Text color="$gray600" fontSize={14}>
                              {item.name}
                            </Text>
                            <Text color="$gray600" fontSize={14}>
                              {formatMoney(item.value)}
                            </Text>
                          </HStack>
                        ))}
                    </VStack>
                    <Divider mt="$2" />
                    <HStack justifyContent="space-between" mt="$2" mb="$3">
                      <Title size="md">{t("common.total")}</Title>
                      <Text color="$black" fontSize={17} fontWeight="$bold">
                        {formatMoney(msg.items.reduce((acc, item) => acc + Number(item.value), 0))}
                      </Text>
                    </HStack>
                  </Fragment>
                )}

                <VStack gap="$2">
                  {msg.buttons.map((button, i) => (
                    <Button key={i} w={"$full"} bgColor="$gray100" rounded="$lg" height={36} onPress={button.action}>
                      <ButtonText
                        textAlign="center"
                        size="lg"
                        color={button.textColor ? button.textColor : button.type === "positive" ? "$primaryDefault" : "$negative"}
                      >
                        {t(button.text, { firstName: contactName?.split(" ")[0] })}
                      </ButtonText>
                    </Button>
                  ))}
                </VStack>
              </VStack>
            </HStack>
          ))}

      {/* ACTIONSHEET */}
      {isReady &&
        !shouldNotShowAnything &&
        internalMessages
          .filter((msg) => msg.active && msg.type === "actionSheet")
          .map((msg, index) => (
            <Actionsheet
              key={index}
              isOpen={sendToPayment === false ? (needAnswerOpen ?? answerNotNeeded ?? true) : false}
              onClose={() => {
                if (needAnswerOpen !== undefined) setNeedAnswerOpen(false);
                setAnswerNotNeeded(false);
              }}
              closeOnOverlayClick={false}
              zIndex={100}
            >
              <ActionsheetBackdrop />
              <ActionsheetContent backgroundColor="$background0">
                <ActionsheetDragIndicatorWrapper>
                  <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                <ActionsheetItem>
                  <VStack gap="$2" w="$full" >
                    {msg.text.title && <Title>{t(msg.text.title, { firstName: contactName?.split(" ")[0] })}</Title>}
                    {msg.text.content && <Paragraph mb={msg.buttons.length > 0 ? "$4" : "$0"}>{t(msg.text.content, { firstName: contactName?.split(" ")[0] })}</Paragraph>}

                    {msg.items && (
                      <Fragment>
                        <VStack gap="$2">
                          {msg.items
                            .filter((item) => item.value > 0)
                            .map((item, i) => (
                              <HStack key={i} justifyContent="space-between">
                                <Description>{item.name}:</Description>
                                <Description weight="semibold">{formatMoney(item.value)}</Description>
                              </HStack>
                            ))}
                        </VStack>
                        <Divider mt="$2" />
                        <HStack justifyContent="space-between" mt="$2" mb="$3">
                          <Title size="md">{t("common.total")}</Title>
                          <Title size="md">
                            {formatMoney(msg.items.reduce((acc, item) => acc + Number(item.value), 0))}
                          </Title>
                        </HStack>
                      </Fragment>
                    )}

                    <VStack gap="$2">
                      {msg.buttons.map((button, i) => (
                        <Button
                          key={i}
                          bgColor={button.type === "positive" ? "$primaryDefault" : "$transparent"}
                          onPress={button.action}
                        >
                          <ButtonText
                            textAlign="center"
                            color={
                              button.textColor
                                ? button.textColor
                                : button.type === "positive"
                                ? "$white"
                                : "$primaryDefault"
                            }
                          >
                            {t(button.text, { firstName: contactName?.split(" ")[0] })}
                          </ButtonText>
                        </Button>
                      ))}
                    </VStack>
                  </VStack>
                </ActionsheetItem>
              </ActionsheetContent>
            </Actionsheet>
          ))}

      {/* MODAL POR CIMA DO ACTIONSHEET */}
      <Modal
        visible={newCardOpen}
        animationType="slide"
        presentationStyle="overFullScreen"
        statusBarTranslucent
        onRequestClose={() => setNewCardOpen(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: "$white" }}>
          <NewCard onClose={() => setNewCardOpen(false)} />
        </SafeAreaView>
      </Modal>
    </Fragment>
  );
};
