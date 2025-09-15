import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";

import {
    Box,
    ButtonIcon,
    ButtonText,
    HStack,
    Spinner,
    Text,
    VStack,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import { BackLeft } from "@/components/ui/BackArrow";
import { Button } from "@/components/ui/Button";

import { FormProvider, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
    StepEmailOrUsername,
    StepEmailCode,
    StepPassword,
} from "@/components/resetPassword/Steps";

import { Alert, Pressable } from "react-native";

import { z } from "zod";

import { useMutation } from "@tanstack/react-query";

import {
    PasswordReset,
    RequestPasswordReset,
} from "@/connection/auth/resetPasswordConnection";

const ResetPassword = () => {
    const { t } = useTranslation();
    const router = useRouter();

    const resetPasswordSchema = z
        .object({
            emailOrUsername: z
                .string({
                    message: t("resetPassword.validation.emailRequired"),
                })
                .min(1, t("resetPassword.validation.emailRequired"))
                .refine(
                    (value) =>
                        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
                        /^[a-zA-Z0-9_.-]+$/.test(value),
                    {
                        message: t("resetPassword.validation.emailInvalid"),
                    },
                ),
            password: z
                .string({ required_error: t("resetPassword.validation.passwordRequired") })
                .min(6, t("resetPassword.validation.passwordMinLength")),
            confirm_password: z.string({
                required_error: t("resetPassword.validation.confirmPasswordRequired"),
            }),
        })
        .refine((data) => data.password === data.confirm_password, {
            message: t("resetPassword.validation.passwordMismatch"),
        })
        .transform((data) => {
            return {
                emailOrUsername: data.emailOrUsername.trim(),
                password: data.password,
            };
        });

    type ResetPasswordSchema = z.infer<typeof resetPasswordSchema> & {
        confirm_password: string;
    };

    const [userEmail, setUserEmail] = useState<string | null>(null);

    const { mutateAsync: requestPasswordReset } = useMutation({
        mutationFn: RequestPasswordReset,
    });

    const { mutateAsync: passwordReset } = useMutation({
        mutationFn: PasswordReset,
    });

    const formProps = useForm<ResetPasswordSchema>({
        resolver: zodResolver(resetPasswordSchema),
        shouldUnregister: false,
        reValidateMode: "onBlur",
    });

    const { handleSubmit, getValues } = formProps;

    const [isGlobalLoading, setIsGlobalLoading] = useState(false);
    const [globalError, setGlobalError] = useState(false);

    const [steps, setSteps] = useState<{ steps: Step[]; activeStep: number }>({
        steps: [
            {
                component: <StepEmailOrUsername />,
                active: true,
                fields: ["emailOrUsername"],
            },
            {
                component: <StepEmailCode />,
                active: false,
                fields: [],
            },
            {
                component: <StepPassword />,
                active: false,
                fields: ["password"],
            },
        ],
        activeStep: 0,
    });

    // step email code timer

    const [timeLeft, setTimeLeft] = useState(0);

    useEffect(() => {
        if (timeLeft === 0) return;

        const timerId = setInterval(() => {
            setTimeLeft((prevTime) => prevTime - 1);
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft]);

    const sendVerificationEmail = useCallback(async (): Promise<boolean> => {
        setIsGlobalLoading(true);

        const emailOrUsername = getValues("emailOrUsername");

        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailOrUsername);

        const codeSended = await requestPasswordReset({
            ...(isEmail
                ? { email: emailOrUsername }
                : { username: emailOrUsername }),
        });

        if (!codeSended) {
            setIsGlobalLoading(false);

            formProps.setError("emailOrUsername", {
                type: "manual",
                message: t("resetPassword.validation.userNotFound"),
            });

            return false;
        }

        setUserEmail(codeSended.email);

        setIsGlobalLoading(false);

        setTimeLeft(300);

        return true;
    }, [requestPasswordReset, getValues, t]);

    const HandleChangeStep = useCallback(async () => {
        if (isGlobalLoading) return;

        const fields = steps.steps[steps.activeStep].fields;

        const isValid = await formProps.trigger(fields);

        if (!isValid) return;

        if (steps.activeStep === steps.steps.length - 1) {
            const password = getValues("password");
            const confirm_password = getValues("confirm_password");

            if (password !== confirm_password) {
                formProps.setError("confirm_password", {
                    type: "manual",
                    message: t("resetPassword.validation.passwordMismatch"),
                });
                return;
            }

            formProps.clearErrors("confirm_password");

            handleSubmit(OnSubmit)();

            return;
        }
        if (fields.includes("emailOrUsername")) {
            const success = await sendVerificationEmail();

            if (!success) return;
        } else if (fields.length === 0) {
            setTimeLeft(0);
        }

        const activeStep = steps.activeStep + 1;
        setSteps({
            steps: steps.steps.map((step, index) => ({
                ...step,
                active: index === activeStep,
            })),
            activeStep,
        });
    }, [
        formProps,
        getValues,
        handleSubmit,
        isGlobalLoading,
        sendVerificationEmail,
        steps.activeStep,
        steps.steps,
        t,
    ]);

    const OnSubmit = async (data: ResetPasswordSchema) => {
        setIsGlobalLoading(true);

        try {
            await passwordReset({
                email: userEmail ?? data.emailOrUsername,
                newPassword: data.password,
            });

            // @ts-ignore
            router.push("(auth)/");
        } catch (error: any) {
            console.error(error.request?._response);
            Alert.alert(
                t("resetPassword.error.title"),
                t("resetPassword.error.message", { error: error.toString() }),
            );
        } finally {
            setIsGlobalLoading(false);
        }
    };

    const resendCodeTiming = useMemo(
        () => (120 + (timeLeft - 300) <= 0 ? 0 : 120 + (timeLeft - 300)),
        [timeLeft],
    );

    return (
        <BaseContainer
            justifyContent="space-between"
            pb={
                steps.activeStep === 1 ||
                steps.activeStep === steps.steps.length - 1
                    ? "$6"
                    : "$4"
            }
        >
            <VStack gap="$4">
                <HStack alignItems="center" justifyContent="space-between">
                    <BackLeft step={steps.activeStep} setSteps={setSteps} />
                    <HStack gap="$1">
                        {steps.steps.map((step, index) => (
                            <Box
                                key={index}
                                bgColor={
                                    step.active ? "$primaryDefault" : "$gray300"
                                }
                                w={step.active ? "$3" : "$2"}
                                h="$2"
                                borderRadius={step.active ? "$lg" : "$full"}
                            />
                        ))}
                    </HStack>
                </HStack>
                <VStack gap="$4">
                    <FormProvider {...formProps}>
                        {steps.steps[steps.activeStep].fields.length === 0 ? (
                            <StepEmailCode
                                setGlobalError={setGlobalError}
                                handleChangeStep={HandleChangeStep}
                                userEmail={userEmail ?? ""}
                            />
                        ) : steps.steps[steps.activeStep].fields.length ===
                          2 ? (
                            <StepPassword setGlobalError={setGlobalError} />
                        ) : (
                            steps.steps[steps.activeStep].component
                        )}
                    </FormProvider>
                </VStack>
            </VStack>
            <VStack
                gap={
                    steps.activeStep === 1 ||
                    steps.activeStep === steps.steps.length - 1
                        ? "$5"
                        : "$3"
                }
            >
                <Button
                    mt="$4"
                    onPress={HandleChangeStep}
                    isDisabled={isGlobalLoading || globalError}
                >
                    {isGlobalLoading && (
                        <ButtonIcon>
                            <Spinner />
                        </ButtonIcon>
                    )}
                    {!isGlobalLoading && (
                        <ButtonText textAlign="center" size="md">
                            {steps.activeStep === steps.steps.length - 1
                                ? t("resetPassword.confirmButton")
                                : t("resetPassword.continueButton")}
                        </ButtonText>
                    )}
                </Button>
                {steps.activeStep === 1 && (
                    <Pressable
                        onPress={sendVerificationEmail}
                        disabled={resendCodeTiming !== 0}
                    >
                        <Text
                            textAlign="center"
                            color={
                                resendCodeTiming === 0
                                    ? "$primaryDefault"
                                    : "$gray400"
                            }
                            textDecorationColor="$primaryDefault"
                            textDecorationLine="underline"
                            disabled={resendCodeTiming !== 0}
                        >
                            {t("resetPassword.resendCode")}{" "}
                            {resendCodeTiming !== 0
                                ? t("resetPassword.resendTimer", { seconds: resendCodeTiming })
                                : ""}
                        </Text>
                    </Pressable>
                )}
            </VStack>
        </BaseContainer>
    );
};

export type Step = {
    component: JSX.Element;
    active: boolean;
    fields: (keyof any)[];
};

export default ResetPassword;