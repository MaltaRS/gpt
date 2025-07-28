import React, { useCallback, useEffect, useMemo, useState } from "react";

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

import { BaseContainer } from "@/components/BaseContainer";

import { BackLeft } from "@/components/utils/BackArrow";

import { Button } from "@/components/ui/Button";

import { Terms } from "@/components/Terms";

import { FormProvider, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
    StepAccountType,
    StepBio,
    StepEmail,
    StepEmailCode,
    StepName,
    StepPassword,
    StepUsername,
    StepFaceValidation,
    StepCountry,
    StepBirthAndGender,
    StepBasicFlowComplete,
} from "@/components/signup/Steps";

import { Alert, Pressable } from "react-native";

import { z } from "zod";

import { useAuth } from "@/Context/AuthProvider";

import { useMutation } from "@tanstack/react-query";

import { CreatePendingUser } from "@/connection/auth/PendingUserConnection";

import { toast } from "burnt";

import { SecureStoreUnencrypted } from "@/utils/SecureStorage";

import { uploadImageToFirebase } from "@/utils/firebaseFunctions";

import api from "@/utils/api";

import { useGoogleAuth } from "@/Context/GoogleAuthProvider";

import { useExpoPushToken } from "@/utils/expoNotification";

const createUserFormSchema = z
    .object({
        email: z
            .string({ required_error: "O email é obrigatório." })
            .email("O email é inválido."),
        password: z
            .string({ required_error: "O senha é obrigatória." })
            .min(6, "A senha deve ter no mínimo 6 caracteres."),
        confirm_password: z.string({
            required_error: "A confirmação de senha é obrigatória.",
        }),
        name: z
            .string({ required_error: "O nome é obrigatório." })
            .refine((name) => name.trim().includes(" "), {
                message: "É obrigatório incluir pelo menos o nome e sobrenome.",
            }),
        country: z.string({ required_error: "O país é obrigatório." }),
        birthDate: z
            .string({ required_error: "A data de nascimento é obrigatória." })
            .refine(
                (date) => {
                    const birthDate = new Date(
                        date.split("/").reverse().join("-"),
                    );

                    const today = new Date();

                    const age = today.getFullYear() - birthDate.getFullYear();

                    return age >= 16;
                },
                {
                    message: "Você deve ter pelo menos 16 anos.",
                },
            ),
        gender: z.enum(
            ["MALE", "FEMALE", "TRANS_MALE", "TRANS_FEMALE", "NON_BINARY"],
            {
                required_error: "O sexo é obrigatório.",
            },
        ),
        pronouns: z.enum(["HE", "SHE"]).optional(),
        username: z
            .string()
            .min(3, "O nome de usuário deve ter no mínimo 3 caracteres.")
            .regex(
                /^[a-z-]+$/,

                "O nome de usuário deve conter apenas letras minusculas e hífens.",
            )
            .refine((username) => !username.includes(" "), {
                message: "O nome de usuário não deve conter espaços.",
            })
            .optional(),
        type: z.enum(["REGULAR", "PROFESSIONAL"]).default("REGULAR"),
        bio: z.string().optional(),
        icon: z.string().optional(),
        faceValidation: z.boolean().optional(),
    })
    .refine(
        (data) => {
            if (data.gender === "NON_BINARY" && !data.pronouns) {
                return false;
            }
            return true;
        },
        {
            message: "Selecione como gostaria de ser tratado(a).",
            path: ["pronouns"],
        },
    )
    .transform((data) => {
        return {
            email: data.email.trim().toLowerCase(),
            password: data.password,
            name: data.name.trim(),
            country: data.country,
            birthDate: data.birthDate,
            gender: data.gender,
            pronouns: data.pronouns,
            username: data.username?.trim().toLowerCase(),
            type: data.type,
            bio: data.bio?.trim() ?? "",
            icon: data.icon,
            faceValidation: data.faceValidation ?? false,
        };
    });

type CreateUserForm = z.infer<typeof createUserFormSchema> & {
    confirm_password: string;
};

type CreateUserApiData = {
    email: string;
    name: string;
    password: string;
    country: string;
    birthDate: string;
    gender: "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";
    pronouns?: "HE" | "SHE";
    username?: string;
    type: "REGULAR" | "PROFESSIONAL";
    bio?: string;
    icon?: string;
    expoPushToken?: string;
    faceValidation?: boolean;
};

export type Step = {
    component: JSX.Element;

    active: boolean;

    fields: (keyof CreateUserForm | "faceValidation")[];
};

const SignUp = () => {
    const router = useRouter();

    const { user } = useGoogleAuth();

    const expoPushToken = useExpoPushToken();

    const [revalidateEmail, setRevalidateEmail] = useState(false);

    const [faceValidated, setFaceValidated] = useState(false);

    let verifiedEmail = useMemo(() => {
        const manualEmailVerified =
            SecureStoreUnencrypted.getItem("verified_email");

        if (manualEmailVerified) {
            return manualEmailVerified;
        }

        if (user) {
            return user.email;
        }
    }, [revalidateEmail, user]);

    const { mutateAsync: createPendingUser } = useMutation({
        mutationFn: CreatePendingUser,
    });

    const formProps = useForm<CreateUserForm>({
        resolver: zodResolver(createUserFormSchema),

        shouldUnregister: false,

        reValidateMode: "onBlur",

        defaultValues: {
            email: verifiedEmail ?? "",

            type: "REGULAR",

            country: "BR",
        },
    });

    const { handleSubmit, getValues } = formProps;

    const [isGlobalLoading, setIsGlobalLoading] = useState(false);

    const [globalError, setGlobalError] = useState(false);

    const [previewImage, setPreviewImage] = useState("");

    const { signIn, isEnrollmentRequired } = useAuth();

    const [isBasicFlow, setIsBasicFlow] = useState(true);

    const [steps, setSteps] = useState<{ steps: Step[]; activeStep: number }>({
        steps: [],
        activeStep: verifiedEmail ? 2 : 0,
    });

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

        const email = getValues("email");

        const codeSended = await createPendingUser(email);

        if (!codeSended) {
            setIsGlobalLoading(false);

            toast({
                title: "Erro",
                message: "Ocorreu um erro ao enviar o código de verificação.",
                duration: 5000,
                haptic: "error",
                from: "top",
                preset: "error",
            });

            return false;
        }

        setIsGlobalLoading(false);

        setTimeLeft(300);

        return true;
    }, [createPendingUser, getValues]);

    const getNextStep = useCallback(
        () => steps.activeStep + 1,
        [steps.activeStep],
    );

    const HandleChangeStep = useCallback(async () => {
        if (isGlobalLoading) return;

        const fields = steps.steps[steps.activeStep].fields;

        const isValid = await formProps.trigger(fields);

        if (!isValid) return;

        if (fields.includes("password")) {
            const password = getValues("password");

            const confirm_password = getValues("confirm_password");

            if (password !== confirm_password) {
                formProps.setError("confirm_password", {
                    type: "manual",

                    message: "As senhas não coincidem.",
                });

                return;
            }

            formProps.clearErrors("confirm_password");
        } else if (fields.includes("email")) {
            const success = await sendVerificationEmail();

            if (!success) return;
        } else if (fields.length === 0) {
            setTimeLeft(0);
        }

        const activeStep = getNextStep();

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
        isGlobalLoading,
        sendVerificationEmail,
        steps.activeStep,
        steps.steps,
        getNextStep,
    ]);

    const OnSubmit = async (data: CreateUserForm) => {
        setIsGlobalLoading(true);

        try {
            let imageUrl = data.icon;

            if (data.icon) {
                imageUrl = await uploadImageToFirebase({
                    uri: data.icon,

                    storage_path: "profile_images/",
                });
            }

            const userDataToSend: CreateUserApiData = {
                email: data.email,
                name: data.name,
                password: data.password,
                country: data.country,
                birthDate: data.birthDate,
                gender: data.gender,
                pronouns: data.pronouns,
                type: data.type || "REGULAR",
                bio: data.bio,
                icon: imageUrl,
                ...(data.username && { username: data.username }),
                ...(expoPushToken && { expoPushToken }),
            };

            const { data: userData } = await api.post("/user", userDataToSend);

            await signIn({
                email: userData.email,

                password: data.password,
            });

            SecureStoreUnencrypted.deleteItem("verified_email");

            if (
                isBasicFlow &&
                steps.activeStep === getBasicFlowSteps().length - 1
            ) {
                router.replace("/signup-welcome");
            } else if (data.type === "PROFESSIONAL") {
                SecureStoreUnencrypted.saveItem("needsFaceValidation", "true");

                const nextStep = steps.steps.findIndex((step) =>
                    step.fields.includes("faceValidation"),
                );

                setSteps({
                    steps: steps.steps.map((step, index) => ({
                        ...step,
                        active: index === nextStep,
                    })),
                    activeStep: nextStep,
                });
            } else {
                router.replace("/signup-welcome");
            }
        } catch (error: any) {
            console.error(error.request?._response);

            Alert.alert(
                "Erro",

                `Ocorreu um erro ao criar o usuário. erro: ${error.response?.data?.message || error}`,
            );
        } finally {
            setIsGlobalLoading(false);
        }
    };

    const handleFaceValidationSuccess = useCallback(async () => {
        setIsGlobalLoading(true);

        try {
            setFaceValidated(true);

            SecureStoreUnencrypted.deleteItem("needsFaceValidation");

            router.replace("/signup-welcome");
        } catch (error: any) {
            Alert.alert(
                "Erro",

                `Ocorreu um erro após validação facial. erro: ${error.response?.data?.message || error}`,
            );
        } finally {
            setIsGlobalLoading(false);
        }
    }, [router, setIsGlobalLoading, setFaceValidated]);

    const resendCodeTiming = useMemo(
        () => (120 + (timeLeft - 300) <= 0 ? 0 : 120 + (timeLeft - 300)),

        [timeLeft],
    );

    const getBasicFlowSteps = useCallback(
        (): Step[] => [
            {
                component: (
                    <StepEmail
                        setGlobalLoading={setIsGlobalLoading}
                        setGlobalError={setGlobalError}
                    />
                ),
                active: false,
                fields: ["email"],
            },
            {
                component: (
                    <StepEmailCode
                        setGlobalError={setGlobalError}
                        handleChangeStep={HandleChangeStep}
                        revalidateEmail={setRevalidateEmail}
                    />
                ),
                active: false,
                fields: [],
            },
            {
                component: <StepPassword />,
                active: false,
                fields: ["password"],
            },
            {
                component: <StepName />,
                active: false,
                fields: ["name"],
            },
            {
                component: <StepCountry />,
                active: false,
                fields: ["country"],
            },
            {
                component: <StepBirthAndGender />,
                active: false,
                fields: ["birthDate", "gender", "pronouns"],
            },
            {
                component: <StepBasicFlowComplete />,
                active: false,
                fields: [],
            },
        ],

        [HandleChangeStep, setRevalidateEmail],
    );

    const getAdvancedFlowSteps = useCallback(
        (): Step[] => [
            ...getBasicFlowSteps(),
            {
                component: <StepAccountType />,
                active: false,
                fields: ["type"],
            },
            {
                component: (
                    <StepUsername
                        setGlobalLoading={setIsGlobalLoading}
                        setGlobalError={setGlobalError}
                    />
                ),
                active: false,
                fields: ["username"],
            },
            {
                component: (
                    <StepBio
                        setPreviewImage={setPreviewImage}
                        previewImage={previewImage}
                    />
                ),
                active: false,
                fields: ["bio", "icon"],
            },
            {
                component: (
                    <StepFaceValidation
                        onValidationComplete={handleFaceValidationSuccess}
                        setGlobalLoading={setIsGlobalLoading}
                        setGlobalError={setGlobalError}
                    />
                ),
                active: false,
                fields: ["faceValidation"],
            },
        ],

        [getBasicFlowSteps, handleFaceValidationSuccess, previewImage],
    );

    const switchToAdvancedFlow = () => {
        setIsBasicFlow(false);

        const advancedSteps = getAdvancedFlowSteps();
        const basicStepsLength = getBasicFlowSteps().length;

        const stepsWithoutLast = advancedSteps
            .slice(0, basicStepsLength - 1)
            .concat(advancedSteps.slice(basicStepsLength));

        setSteps({
            steps: stepsWithoutLast.map((step, index) => ({
                ...step,
                active: index === basicStepsLength - 1,
            })),
            activeStep: basicStepsLength - 1,
        });
    };

    const handleBasicFlowComplete = async () => {
        setIsGlobalLoading(true);

        try {
            const userDataToSend: CreateUserApiData = {
                email: getValues("email")!,
                name: getValues("name")!,
                password: getValues("password")!,
                country: getValues("country")!,
                birthDate: getValues("birthDate")!,
                gender: getValues("gender")!,
                pronouns: getValues("pronouns"),
                type: "REGULAR",
                ...(expoPushToken && { expoPushToken }),
            };

            const { data: userData } = await api.post("/user", userDataToSend);

            await signIn({
                email: userData.email,
                password: getValues("password")!,
            });

            SecureStoreUnencrypted.deleteItem("verified_email");

            router.replace("/signup-welcome");
        } catch (error: any) {
            console.error(error.response?.data);

            Alert.alert(
                "Erro",
                `Ocorreu um erro ao criar o usuário. erro: ${error.response?.data?.message || error}`,
            );
        } finally {
            setIsGlobalLoading(false);
        }
    };

    useEffect(() => {
        if (steps.steps.length === 0) {
            const basicSteps = getBasicFlowSteps();

            const activeStep = verifiedEmail ? 2 : 0;

            setSteps({
                steps: basicSteps.map((step, index) => ({
                    ...step,
                    active: index === activeStep,
                })),
                activeStep,
            });
        }
    }, [getBasicFlowSteps, verifiedEmail, steps.steps.length]);

    useEffect(() => {
        const needsFaceValidation = SecureStoreUnencrypted.getItem(
            "needsFaceValidation",
        );

        if (isEnrollmentRequired || needsFaceValidation === "true") {
            formProps.setValue("type", "PROFESSIONAL");

            setIsBasicFlow(false);

            const advancedSteps = getAdvancedFlowSteps();

            const faceStep = advancedSteps.findIndex((step) =>
                step.fields.includes("faceValidation"),
            );

            setSteps({
                steps: advancedSteps.map((step, idx) => ({
                    ...step,
                    active: idx === faceStep,
                })),
                activeStep: faceStep,
            });
        }
    }, []);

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
            <VStack gap="$4" flex={1}>
                <HStack alignItems="center" justifyContent="space-between">
                    {steps.steps.length > 0 &&
                    steps.steps[steps.activeStep] &&
                    !steps.steps[steps.activeStep].fields.includes(
                        "faceValidation",
                    ) ? (
                        <BackLeft
                            step={steps.activeStep}
                            setSteps={setSteps}
                            email={verifiedEmail}
                        />
                    ) : (
                        <VStack></VStack>
                    )}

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

                <VStack gap="$4" flex={1}>
                    <FormProvider {...formProps}>
                        {steps.steps.length > 0 &&
                        steps.steps[steps.activeStep] ? (
                            steps.activeStep === 1 ? (
                                <StepEmailCode
                                    setGlobalError={setGlobalError}
                                    handleChangeStep={HandleChangeStep}
                                    revalidateEmail={setRevalidateEmail}
                                />
                            ) : (
                                steps.steps[steps.activeStep].component
                            )
                        ) : null}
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
                {steps.activeStep === 0 && <Terms />}
                {((isBasicFlow &&
                    steps.steps.length > 0 &&
                    steps.activeStep === getBasicFlowSteps().length - 1) ||
                    (steps.steps.length > 0 &&
                        steps.steps[steps.activeStep] &&
                        steps.steps[steps.activeStep].fields.includes(
                            "bio",
                        ))) && (
                    <VStack gap="$3" mt="$8">
                        {isBasicFlow &&
                        steps.steps.length > 0 &&
                        steps.activeStep === getBasicFlowSteps().length - 1 ? (
                            <>
                                <Button
                                    onPress={switchToAdvancedFlow}
                                    isDisabled={isGlobalLoading || globalError}
                                >
                                    {isGlobalLoading && (
                                        <ButtonIcon>
                                            <Spinner />
                                        </ButtonIcon>
                                    )}

                                    {!isGlobalLoading && (
                                        <ButtonText
                                            textAlign="center"
                                            size="md"
                                        >
                                            CONTINUAR
                                        </ButtonText>
                                    )}
                                </Button>

                                <Pressable onPress={handleBasicFlowComplete}>
                                    <Text
                                        textAlign="center"
                                        color="$primaryDefault"
                                        size="md"
                                        textDecorationLine="underline"
                                    >
                                        Não, obrigado! Vou deixar para depois.
                                    </Text>
                                </Pressable>
                            </>
                        ) : (
                            <Button
                                onPress={handleSubmit(OnSubmit)}
                                isDisabled={isGlobalLoading || globalError}
                            >
                                {isGlobalLoading && (
                                    <ButtonIcon>
                                        <Spinner />
                                    </ButtonIcon>
                                )}

                                {!isGlobalLoading && (
                                    <ButtonText textAlign="center" size="md">
                                        FINALIZAR
                                    </ButtonText>
                                )}
                            </Button>
                        )}
                    </VStack>
                )}

                {steps.steps.length > 0 &&
                    steps.steps[steps.activeStep] &&
                    steps.steps[steps.activeStep].fields.length > 0 &&
                    !steps.steps[steps.activeStep].fields.includes(
                        "faceValidation",
                    ) &&
                    !steps.steps[steps.activeStep].fields.includes("bio") &&
                    !(
                        isBasicFlow &&
                        steps.activeStep === getBasicFlowSteps().length - 1
                    ) && (
                        <Button
                            mt="$6"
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
                                    CONTINUAR
                                </ButtonText>
                            )}
                        </Button>
                    )}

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
                            Reenviar código{" "}
                            {resendCodeTiming !== 0
                                ? `${resendCodeTiming}s`
                                : ""}
                        </Text>
                    </Pressable>
                )}
            </VStack>
        </BaseContainer>
    );
};

export default SignUp;