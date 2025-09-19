import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Notice } from "@/components/ui/Notice";
import { Paragraph, Title, Label, Description } from "@/components/typography";

import { useStripe, CardField } from "@stripe/stripe-react-native";
import {
    Box,
    Input,
    InputField,
    ButtonText,
    ScrollView,
    VStack,
} from "@/gluestackComponents";

import MaskInput from "react-native-mask-input";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";

import { z } from "zod";

import {
    validateDocument,
    getDocumentMask,
    getDocumentPlaceholder,
} from "@/utils/documentValidation";

import { useKeyboardVisibility } from "@/hooks/KeyboardVisibilityHook";
import { savePaymentMethod } from "@/connection/wallet/WalletConnection";
import { toast } from "burnt";
import { Colors } from "@/constants/Colors";

type NewCardData = z.infer<typeof NewCardSchema>;

export default function NewCard() {
    const { t } = useTranslation();
    const router = useRouter();
    const queryClient = useQueryClient();
    const { createPaymentMethod } = useStripe();
    const [isProcessing, setIsProcessing] = useState(false);

    const NewCardSchema = useMemo(() => z.object({
        document: z.string().refine((val) => validateDocument(val), {
            message: t("newCard.invalidDocument"),
        }),
        name: z.string().min(3, t("newCard.nameMinLength")),
        nickname: z.string().min(3, t("newCard.nicknameMinLength")),
    }), [t]);

    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm<NewCardData>({
        resolver: zodResolver(NewCardSchema),
    });

    const { mutate: saveCard, isPending } = useMutation({
        mutationFn: savePaymentMethod,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
            router.back();
        },
        onError: (error) => {
            console.error(error);
            toast({
                title: t("newCard.saveError"),
                haptic: "error",
                duration: 3000,
                preset: "error",
                from: "top",
            });
        },
    });

    const isKeyboardVisible = useKeyboardVisibility();
    const document = watch("document") ?? "";
    const documentMask = useMemo(() => getDocumentMask(document), [document]);
    const documentPlaceholder = useMemo(
        () => getDocumentPlaceholder(document),
        [document],
    );

    const onSubmit = async (data: NewCardData) => {
        try {
            setIsProcessing(true);
            const { paymentMethod, error } = await createPaymentMethod({
                paymentMethodType: "Card",
                paymentMethodData: {
                    billingDetails: {
                        name: data.name,
                        address: { country: "BR" },
                    },
                },
            });

            if (error) {
                toast({
                    title: t("newCard.processError"),
                    message: error.message,
                    preset: "error",
                    haptic: "error",
                });
            } else {
                saveCard({
                    token: paymentMethod.id,
                    document: data.document,
                    name: data.name,
                    nickname: data.nickname,
                });
            }
        } catch (error) {
            console.error(error);
            toast({
                title: t("newCard.processError"),
                preset: "error",
                haptic: "error",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <BaseContainer gap="$4">
            <HeaderContainer title={t("newCard.headerTitle")} />
            <VStack space="xs" mt="$2">
                <Title>{t("newCard.title")}</Title>

                <Description>
                    {t("newCard.description")}
                </Description>
            </VStack>

            <ScrollView showsVerticalScrollIndicator={false}>
                <Label>{t("newCard.cardDataLabel")}</Label>

                <Box
                    mb="$4"
                    borderWidth={1}
                    borderRadius={10}
                    height={48}
                    alignItems="center"
                    borderColor={errors.name ? "$red400" : "$gray300"}
                    justifyContent="space-between"
                    marginTop={8}
                    overflow="hidden"
                >
                    <CardField
                        postalCodeEnabled={false}
                        style={{ width: "100%", height: 48 }}
                        onCardChange={(cardDetails) => {}}
                        onFocus={(focusedField) => {}}
                    />
                </Box>

                <Label>{t("newCard.cardNameLabel")}</Label>
                <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            mb="$4"
                            size="md"
                            borderWidth={1}
                            borderColor={errors.name ? "$red400" : "$gray300"}
                            borderRadius={10}
                            height={48}
                            alignItems="center"
                            justifyContent="space-between"
                            marginTop={8}
                        >
                            <InputField
                                size="md"
                                fontFamily="$Inter_400Regular"
                                placeholder={t("newCard.cardNamePlaceholder")}
                                placeholderTextColor="$gray400"
                                value={value}
                                onChangeText={onChange}
                                color={errors.name ? "$red500" : "$gray800"}
                                px="$4"
                            />
                        </Input>
                    )}
                />

                <Label>{t("newCard.documentLabel")}</Label>
                <Controller
                    control={control}
                    name="document"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            mb="$4"
                            size="md"
                            borderWidth={1}
                            borderColor={
                                errors.document ? "$red400" : "$gray300"
                            }
                            borderRadius="$lg"
                            height={56}
                            marginTop={8}
                            backgroundColor="$white"
                        >
                            <MaskInput
                                value={value}
                                onChangeText={onChange}
                                mask={documentMask}
                                placeholder={documentPlaceholder}
                                placeholderTextColor="#9ca3af"
                                keyboardType="numeric"
                                style={{
                                    fontSize: 16,
                                    fontFamily: "Inter_400Regular",
                                    flex: 1,
                                    paddingHorizontal: 16,
                                    color: errors.document
                                        ? "#ef4444"
                                        : "#111827",
                                    height: "100%",
                                }}
                            />
                        </Input>
                    )}
                />

                <Label>{t("newCard.nicknameLabel")}</Label>
                <Controller
                    control={control}
                    name="nickname"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            mb="$4"
                            size="md"
                            borderWidth={1}
                            borderColor={
                                errors.nickname ? "$red400" : "$gray300"
                            }
                            borderRadius="$lg"
                            height={56}
                            marginTop={8}
                            backgroundColor="$white"
                            shadowColor="$gray400"
                        >
                            <InputField
                                size="md"
                                fontFamily="$Inter_400Regular"
                                placeholder={t("newCard.nicknamePlaceholder")}
                                placeholderTextColor="$gray400"
                                value={value}
                                onChangeText={onChange}
                                color={errors.nickname ? "$red500" : "$gray800"}
                                px="$4"
                            />
                        </Input>
                    )}
                />
                <Notice
                    title={t("newCard.securityTitle")}
                    description={t("newCard.securityDescription")}
                    iconName="shield-checkmark"
                    iconColor={Colors.blue500}
                    borderLeftColor={Colors.blue400}
                    backgroundColor={Colors.blue50}
                />
            </ScrollView>

            {!isKeyboardVisible && (
                <Box mb="$2" justifyContent="flex-end" flex={1}>
                    <Button
                        onPress={handleSubmit(onSubmit)}
                        mb="$4"
                        disabled={isPending || isProcessing}
                    >
                        <ButtonText>
                            {isPending || isProcessing
                                ? t("newCard.processing")
                                : t("newCard.continue")}
                        </ButtonText>
                    </Button>
                </Box>
            )}
        </BaseContainer>
    );
}

