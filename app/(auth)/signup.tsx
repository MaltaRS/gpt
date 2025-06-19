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
        username: z
            .string({
                required_error: "O nome de usuário é obrigatório.",
            })
            .min(3, "O nome de usuário deve ter no mínimo 3 caracteres.")
            .regex(
                /^[a-z-]+$/,
                "O nome de usuário deve conter apenas letras minusculas e hífens.",
            )
            .refine((username) => !username.includes(" "), {
                message: "O nome de usuário não deve conter espaços.",
            }),
        name: z
            .string({ required_error: "O nome é obrigatório." })
            .refine((name) => name.trim().includes(" "), {
                message: "É obrigatório incluir pelo menos o nome e sobrenome.",
            }),
        type: z.enum(["REGULAR", "PROFESSIONAL"]).default("REGULAR"),
        password: z
            .string({ required_error: "O senha é obrigatória." })
            .min(6, "A senha deve ter no mínimo 6 caracteres."),
        confirm_password: z.string({
            required_error: "A confirmação de senha é obrigatória.",
        }),
        bio: z.string().optional(),
        icon: z.string().optional(),
        faceValidation: z.boolean().optional(),
    })
    .transform((data) => {
        return {
            email: data.email.trim().toLowerCase(),
            username: data.username.trim().toLowerCase(),
            name: data.name.trim(),
            type: data.type,
            password: data.password,
            bio: data.bio?.trim() ?? "",
            icon: data.icon,
            faceValidation: data.faceValidation ?? false,
        };
    });

type CreateUserForm = z.infer<typeof createUserFormSchema> & {
    confirm_password: string;
};

// Tipo específico para os dados que devem ser enviados para a API
type CreateUserApiData = {
    email: string;
    username: string;
    name: string;
    password: string;
    type: "REGULAR" | "PROFESSIONAL";
    bio?: string;
    icon?: string;
    expoPushToken?: string;
};

export type Step = {
    component: JSX.Element;
    active: boolean;
    fields: (keyof CreateUserForm | "faceValidation")[];
};

// Função utilitária para retry de login
async function tryLogin(
    email: string,
    password: string,
    retries = 3,
    delay = 500,
) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await api.post("/auth/token", { email, password });
            return response.data;
        } catch (err) {
            if (i === retries - 1) throw err;
            await new Promise((res) => setTimeout(res, delay));
        }
    }
}

const SignUp = () => {
    const router = useRouter();
    const { user } = useGoogleAuth();

    const expoPushToken = useExpoPushToken();

    const [revalidateEmail, setRevalidateEmail] = useState(false);
    const [createdUser, setCreatedUser] = useState<CreateUserApiData | null>(
        null,
    );
    const [createdUserPassword, setCreatedUserPassword] = useState<string>("");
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
        },
    });

    const { handleSubmit, getValues } = formProps;

    const [isGlobalLoading, setIsGlobalLoading] = useState(false);
    const [globalError, setGlobalError] = useState(false);

    const [previewImage, setPreviewImage] = useState("");

    const { signIn, user: loggedUser } = useAuth();

    const [steps, setSteps] = useState<{ steps: Step[]; activeStep: number }>({
        steps: [
            {
                component: <StepEmail />,
                active: verifiedEmail ? false : true,
                fields: ["email"],
            },
            {
                component: <StepEmailCode />,
                active: false,
                fields: [],
            },
            {
                component: <StepPassword />,
                active: verifiedEmail ? true : false,
                fields: ["password"],
            },
            {
                component: <StepName />,
                active: false,
                fields: ["name"],
            },
            {
                component: <StepAccountType />,
                active: false,
                fields: ["type"],
            },
            {
                component: <StepUsername />,
                active: false,
                fields: ["username"],
            },
            {
                component: <StepBio />,
                active: false,
                fields: ["bio", "icon"],
            },
            {
                component: (
                    <StepFaceValidation
                        onValidationComplete={() => {}}
                        setGlobalLoading={() => {}}
                        setGlobalError={() => {}}
                    />
                ),
                active: false,
                fields: ["faceValidation"],
            },
        ],
        activeStep: verifiedEmail ? 2 : 0,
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

    const shouldShowFaceValidation = useCallback(() => {
        const userType = getValues("type");
        return userType === "PROFESSIONAL";
    }, [getValues]);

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
                username: data.username,
                name: data.name,
                password: data.password,
                type: data.type,
                bio: data.bio,
                icon: imageUrl,
                ...(expoPushToken && { expoPushToken }),
            };

            const { data: userData } = await api.post("/user", userDataToSend);

            // Sempre faz login após criar o usuário
            const { access_token, refresh_token } = await tryLogin(
                userData.email,
                data.password,
            );
            await signIn(access_token, refresh_token);
            SecureStoreUnencrypted.deleteItem("verified_email");

            if (data.type === "REGULAR") {
                router.replace("/signup-welcome");
            } else {
                SecureStoreUnencrypted.saveItem("needsFaceValidation", "true");
                setCreatedUser(userDataToSend);
                setCreatedUserPassword(data.password);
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

    const handleFaceValidationSuccess = async () => {
        setIsGlobalLoading(true);
        try {
            setFaceValidated(true);
            SecureStoreUnencrypted.deleteItem("needsFaceValidation");
            // Avança para o step de boas-vindas
            router.replace("/signup-welcome");
        } catch (error: any) {
            Alert.alert(
                "Erro",
                `Ocorreu um erro após validação facial. erro: ${error.response?.data?.message || error}`,
            );
        } finally {
            setIsGlobalLoading(false);
        }
    };

    const resendCodeTiming = useMemo(
        () => (120 + (timeLeft - 300) <= 0 ? 0 : 120 + (timeLeft - 300)),
        [timeLeft],
    );

    // Função para montar steps dinamicamente
    const getSteps = (type: "REGULAR" | "PROFESSIONAL") => {
        const baseSteps: Step[] = [
            { component: <StepEmail />, active: false, fields: ["email"] },
            { component: <StepEmailCode />, active: false, fields: [] },
            {
                component: <StepPassword />,
                active: false,
                fields: ["password"],
            },
            { component: <StepName />, active: false, fields: ["name"] },
            { component: <StepAccountType />, active: false, fields: ["type"] },
            {
                component: <StepUsername />,
                active: false,
                fields: ["username"],
            },
            { component: <StepBio />, active: false, fields: ["bio", "icon"] },
        ];
        if (type === "PROFESSIONAL") {
            baseSteps.push({
                component: (
                    <StepFaceValidation
                        onValidationComplete={handleFaceValidationSuccess}
                        setGlobalLoading={setIsGlobalLoading}
                        setGlobalError={setGlobalError}
                    />
                ),
                active: false,
                fields: ["faceValidation"],
            });
        }
        return baseSteps;
    };

    // Estado para o tipo selecionado
    const [selectedType, setSelectedType] = useState<
        "REGULAR" | "PROFESSIONAL"
    >("REGULAR");

    // Atualiza steps dinamicamente quando o tipo muda
    useEffect(() => {
        const type = getValues("type") as "REGULAR" | "PROFESSIONAL";
        setSelectedType(type);
        setSteps((prev) => {
            const newSteps = getSteps(type);
            // Mantém o step ativo se possível
            let activeStep = prev.activeStep;
            if (activeStep >= newSteps.length) activeStep = 0;
            return {
                steps: newSteps.map((step, idx) => ({
                    ...step,
                    active: idx === activeStep,
                })),
                activeStep,
            };
        });
    }, [getValues("type"), faceValidated]);

    useEffect(() => {
        const needsFaceValidation = SecureStoreUnencrypted.getItem(
            "needsFaceValidation",
        );
        if (
            (loggedUser &&
                loggedUser.type === "PROFESSIONAL" &&
                !loggedUser.hasEnrollment) ||
            needsFaceValidation === "true"
        ) {
            formProps.setValue("type", "PROFESSIONAL");
            const stepsArr = getSteps("PROFESSIONAL");
            const faceStep = stepsArr.findIndex((step) =>
                step.fields.includes("faceValidation"),
            );
            setSteps({
                steps: stepsArr.map((step, idx) => ({
                    ...step,
                    active: idx === faceStep,
                })),
                activeStep: faceStep,
            });
            setSelectedType("PROFESSIONAL");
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
            <VStack gap="$4">
                <HStack alignItems="center" justifyContent="space-between">
                    {!(
                        shouldShowFaceValidation() &&
                        steps.steps[steps.activeStep].fields.includes(
                            "faceValidation",
                        )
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
                <VStack gap="$4">
                    <FormProvider {...formProps}>
                        {steps.steps[steps.activeStep].fields.includes(
                            "email",
                        ) ? (
                            <StepEmail
                                setGlobalLoading={setIsGlobalLoading}
                                setGlobalError={setGlobalError}
                            />
                        ) : steps.steps[steps.activeStep].fields.length ===
                          0 ? (
                            <StepEmailCode
                                setGlobalError={setGlobalError}
                                handleChangeStep={HandleChangeStep}
                                revalidateEmail={setRevalidateEmail}
                            />
                        ) : steps.steps[steps.activeStep].fields.includes(
                              "username",
                          ) ? (
                            <StepUsername
                                setGlobalLoading={setIsGlobalLoading}
                                setGlobalError={setGlobalError}
                            />
                        ) : steps.steps[steps.activeStep].fields.includes(
                              "bio",
                          ) ? (
                            <StepBio
                                setPreviewImage={setPreviewImage}
                                previewImage={previewImage}
                            />
                        ) : steps.steps[steps.activeStep].fields.includes(
                              "faceValidation",
                          ) ? (
                            <StepFaceValidation
                                onValidationComplete={
                                    handleFaceValidationSuccess
                                }
                                setGlobalLoading={setIsGlobalLoading}
                                setGlobalError={setGlobalError}
                            />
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
                {steps.activeStep === 0 && <Terms />}
                {steps.steps[steps.activeStep].fields.includes("bio") && (
                    <Button
                        mt="$4"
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
                                Finalizar
                            </ButtonText>
                        )}
                    </Button>
                )}
                {steps.steps[steps.activeStep].fields.length > 0 &&
                    !steps.steps[steps.activeStep].fields.includes(
                        "faceValidation",
                    ) &&
                    !steps.steps[steps.activeStep].fields.includes("bio") && (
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
                                    Continuar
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
