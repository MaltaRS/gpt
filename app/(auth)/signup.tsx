import React, { useCallback, useEffect, useMemo, useState } from "react";

import { Alert } from "react-native";

import { useRouter } from "expo-router";

import {
    Box,
    ButtonIcon,
    ButtonText,
    HStack,
    Spinner,
    Text,
    VStack,
    Pressable,
} from "@/gluestackComponents";

import { useMutation } from "@tanstack/react-query";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { set, z } from "zod";

import { useAuth } from "@/Context/AuthProvider";
import { useGoogleAuth } from "@/Context/GoogleAuthProvider";

import { CreatePendingUser } from "@/connection/auth/PendingUserConnection";

import { toast } from "burnt";

import { Heading, Paragraph } from "@/components/typography";

import { StepBasicFlowComplete } from "@/components/signup/steps/BasicComplete";
import { StepFaceValidation } from "@/components/signup/steps/FaceValidation";
import { StepBirthAndGender } from "@/components/signup/steps/BirthDate";
import { StepAccountType } from "@/components/signup/steps/AccountType";
import { StepCategories } from "@/components/signup/steps/Categories";
import { StepEmailCode } from "@/components/signup/steps/EmailCode";
import { StepInterests } from "@/components/signup/steps/Interests";
import { StepPassword } from "@/components/signup/steps/Password";
import { StepUsername } from "@/components/signup/steps/Username";
import { StepCountry } from "@/components/signup/steps/Country";
import { StepEmail } from "@/components/signup/steps/Email";
import { StepName } from "@/components/signup/steps/Name";
import { StepDocument } from "@/components/signup/steps/Document";
import { StepInvite } from "@/components/signup/steps/Invite";

import { BaseContainer } from "@/components/ui/BaseContainer";
import { BackLeft } from "@/components/ui/BackArrow";
import { Button } from "@/components/ui/Button";
import { Terms } from "@/components/ui/Terms";

import {
    SecureStoreUnencrypted,
    SecureStoreEncrypted,
} from "@/utils/SecureStorage";
import { useSignupStore } from "@/stores/signupStore";
import { useExpoPushToken } from "@/utils/expoNotification";
import { validateDocument } from "@/utils/documentValidation";
import api from "@/utils/api";
import { validateBirthDate } from "@/utils/dateValidation";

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
        nickname: z.string().optional(),
        useNickname: z.boolean().optional(),
        country: z.string({ required_error: "O país é obrigatório." }),
        birthDate: z
            .string({ required_error: "A data de nascimento é obrigatória." })
            .superRefine((value, ctx) => {
                const result = validateBirthDate(value);

                if (!result.valid) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: result.error || "Data de nascimento inválida.",
                    });
                }
            }),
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
        faceValidation: z.boolean().optional(),
        document: z
            .string({ required_error: "O CPF é obrigatório." })
            .refine((cpf) => validateDocument(cpf), "CPF inválido")
            .optional(),
        inviteCode: z.string().optional(),
        inviterId: z.number().optional(),
        proceedWithoutInvite: z.boolean().optional(),
        categories: z
            .array(z.number())
            .min(1, "Selecione pelo menos uma categoria.")
            .optional(),
        interests: z
            .array(z.string())
            .min(3, "Selecione pelo menos 3 interesses.")
            .optional(),
    })
    .refine(
        (data) => {
            // Se for profissional, convite é obrigatório a menos que opte por prosseguir sem convite
            if (data.type === "PROFESSIONAL" && !data.proceedWithoutInvite) {
                return Boolean(data.inviteCode) && Boolean(data.inviterId);
            }
            return true;
        },
        {
            message:
                "O código de convite é obrigatório para contas profissionais.",
            path: ["inviteCode"],
        },
    )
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
            nickname: data.nickname?.trim(),
            username: data.username?.trim().toLowerCase(),
            type: data.type,
            faceValidation: data.faceValidation ?? false,
            useNickname: data.useNickname ?? false,
            document: data.document,
            inviteCode: data.inviteCode,
            inviterId: data.inviterId,
            categories: data.categories,
            interests: data.interests,
            proceedWithoutInvite: data.proceedWithoutInvite ?? false,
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
    nickname?: string;
    username?: string;
    type: "REGULAR" | "PROFESSIONAL";
    expoPushToken?: string;
    faceValidation?: boolean;
    document?: string;
    inviteCode?: string;
    inviterId?: number;
    categories?: number[];
    interests?: string[];
};

export type Step = {
    component: JSX.Element;
    active: boolean;
    fields: (
        | keyof CreateUserForm
        | "faceValidation"
        | "document"
        | "inviteCode"
        | "inviterId"
    )[];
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
            useNickname: false,
        },
    });

    const { handleSubmit, getValues, reset, setValue } = formProps;

    const { isAwaitingApproval } = useAuth();

    const {
        values: savedValues,
        needsAdvancedSetup: storeNeedsAdvancedSetup,
        proceedWithoutInviteRequested,
        setValues: setStoreValues,
        setValue: setStoreValue,
        setNeedsAdvancedSetup,
        setSignupBasicComplete,
        setBasicUserCreated,
        setAwaitingApproval,
    } = useSignupStore();

    console.log(proceedWithoutInviteRequested);

    useEffect(() => {
        if (savedValues) {
            const { password, confirm_password, ...rest } = savedValues as any;
            reset({
                ...getValues(),
                ...rest,
                ...(password ? { password, confirm_password: password } : {}),
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (isAwaitingApproval) {
            setValue("proceedWithoutInvite", true);
        }
    }, [isAwaitingApproval, setValue]);

    useEffect(() => {
        const sub = formProps.watch((vals) => {
            const {
                password: watchedPassword,
                confirm_password: _ignored,
                ...rest
            } = (vals as any) || {};
            setStoreValues(rest);
            if (watchedPassword) {
                setStoreValue("password", watchedPassword);
            }
        });
        return () => sub.unsubscribe();
    }, [formProps, setStoreValues, setStoreValue]);

    const [isGlobalLoading, setIsGlobalLoading] = useState(false);

    const [globalError, setGlobalError] = useState(false);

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

        const nextStep = getNextStep();

        setSteps({
            steps: steps.steps.map((step, index) => ({
                ...step,
                active: index === nextStep,
            })),
            activeStep: nextStep,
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
            if (useSignupStore.getState().basicUserCreated) {
                const updatePayload: any = {
                    ...(data.useNickname && data.nickname
                        ? { nickname: data.nickname }
                        : {}),
                    ...(data.username ? { username: data.username } : {}),
                    ...(data.categories ? { categories: data.categories } : {}),
                    ...(data.interests ? { interests: data.interests } : {}),
                    ...(data.document ? { document: data.document } : {}),
                    ...(data.proceedWithoutInvite && {
                        isAwaitingApproval: true,
                    }),
                };

                if (Object.keys(updatePayload).length > 0) {
                    await api.put("/user", updatePayload);
                }

                if (data.inviteCode) {
                    await api.post("/invite/use", { code: data.inviteCode });
                }

                if (
                    data.type === "PROFESSIONAL" &&
                    !data.proceedWithoutInvite
                ) {
                    await api.put("/user/account-type", {
                        type: "PROFESSIONAL",
                    });
                }
            } else {
                const userDataToSend: CreateUserApiData = {
                    email: data.email,
                    name: data.name,
                    password: data.password,
                    country: data.country,
                    birthDate: data.birthDate,
                    gender: data.gender,
                    pronouns: data.pronouns,
                    type: data.type || "REGULAR",
                    nickname: data.useNickname ? data.nickname : undefined,
                    ...(data.username && { username: data.username }),
                    ...(expoPushToken && { expoPushToken }),
                    ...(data.document && { document: data.document }),
                    ...(data.inviteCode && { inviteCode: data.inviteCode }),
                    ...(data.inviterId && { inviterId: data.inviterId }),
                    ...(data.categories && { categories: data.categories }),
                    ...(data.interests && { interests: data.interests }),
                };

                const { data: userData } = await api.post(
                    "/user",
                    userDataToSend,
                );

                await signIn({
                    email: userData.email,
                    password: data.password,
                });
                setBasicUserCreated(true);
                setSignupBasicComplete(true);
                setNeedsAdvancedSetup(true);
            }

            SecureStoreUnencrypted.deleteItem("verified_email");

            useSignupStore.getState().resetAll();

            if (data.type === "PROFESSIONAL") {
                SecureStoreUnencrypted.saveItem("needsFaceValidation", "true");

                setIsBasicFlow(false);
                const advancedSteps = getProfessionalAdvancedFlowSteps();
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

                setNeedsAdvancedSetup(false);
            } else if (
                isBasicFlow &&
                steps.activeStep === getBasicFlowSteps().length - 1
            ) {
                console.log("basic flow complete");

                setSignupBasicComplete(true);
                router.replace("/signup-welcome");
            } else {
                console.log("basic flow not complete");

                setNeedsAdvancedSetup(false);
                setSignupBasicComplete(true);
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
            SecureStoreUnencrypted.deleteItem("needsAdvancedSetup");

            if (proceedWithoutInviteRequested) {
                setAwaitingApproval(true);
                router.replace("/(auth)/awaiting-approval");
            } else {
                router.replace("/signup-welcome");
            }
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
                fields: ["name", "nickname"],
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

    const handleAccountTypeSelection = useCallback(
        (accountType: "REGULAR" | "PROFESSIONAL") => {
            const basicStepsLength = getBasicFlowSteps().length;
            let advancedSteps: Step[];

            if (accountType === "PROFESSIONAL") {
                advancedSteps = getProfessionalAdvancedFlowSteps();
            } else {
                advancedSteps = getRegularAdvancedFlowSteps();
            }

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
        },
        [getBasicFlowSteps],
    );

    const getRegularAdvancedFlowSteps = useCallback(
        (): Step[] => [
            ...getBasicFlowSteps(),
            {
                component: (
                    <StepAccountType
                        onAccountTypeSelect={handleAccountTypeSelection}
                    />
                ),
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
                component: <StepCategories />,
                active: false,
                fields: ["categories"],
            },
            {
                component: <StepInterests />,
                active: false,
                fields: ["interests"],
            },
        ],
        [
            getBasicFlowSteps,
            setIsGlobalLoading,
            setGlobalError,
            handleAccountTypeSelection,
        ],
    );

    const getProfessionalAdvancedFlowSteps = useCallback(
        (): Step[] => [
            ...getBasicFlowSteps(),
            {
                component: (
                    <StepAccountType
                        onAccountTypeSelect={handleAccountTypeSelection}
                    />
                ),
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
                component: <StepCategories />,
                active: false,
                fields: ["categories"],
            },
            {
                component: <StepInterests />,
                active: false,
                fields: ["interests"],
            },
            {
                component: <StepDocument />,
                active: false,
                fields: ["document"],
            },
            {
                component: (
                    <StepInvite
                        onProceedWithoutInvite={async () => {
                            console.log("proceeding without invite");
                            await handleSubmit(OnSubmit)();
                        }}
                    />
                ),
                active: false,
                fields: ["inviteCode", "inviterId"],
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
        [
            getBasicFlowSteps,
            handleFaceValidationSuccess,
            setIsGlobalLoading,
            handleSubmit,
            setGlobalError,
            handleAccountTypeSelection,
        ],
    );

    const switchToAdvancedFlow = async () => {
        if (isGlobalLoading) return;
        setIsGlobalLoading(true);

        try {
            if (!useSignupStore.getState().basicUserCreated) {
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

                const { data: userData } = await api.post(
                    "/user",
                    userDataToSend,
                );

                await signIn({
                    email: userData.email,
                    password: getValues("password")!,
                });

                SecureStoreUnencrypted.deleteItem("verified_email");
                setBasicUserCreated(true);
                setSignupBasicComplete(true);
                setNeedsAdvancedSetup(true);
            }

            setIsBasicFlow(false);

            const accountType = getValues("type");
            const basicStepsLength = getBasicFlowSteps().length;

            let advancedSteps: Step[];

            if (accountType === "PROFESSIONAL") {
                advancedSteps = getProfessionalAdvancedFlowSteps();
            } else {
                advancedSteps = getRegularAdvancedFlowSteps();
            }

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
        } catch (error: any) {
            Alert.alert(
                "Erro",
                `Ocorreu um erro ao criar o usuário. erro: ${error.response?.data?.message || error}`,
            );
        } finally {
            setIsGlobalLoading(false);
        }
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
        if (storeNeedsAdvancedSetup) {
            setIsBasicFlow(true);

            const basicSteps = getBasicFlowSteps();
            const lastIndex = basicSteps.length - 1;

            setSteps({
                steps: basicSteps.map((step, index) => ({
                    ...step,
                    active: index === lastIndex,
                })),
                activeStep: lastIndex,
            });

            setBasicUserCreated(true);
            return;
        }

        const needsFaceValidation = SecureStoreUnencrypted.getItem(
            "needsFaceValidation",
        );

        if (isEnrollmentRequired || needsFaceValidation === "true") {
            formProps.setValue("type", "PROFESSIONAL");

            setIsBasicFlow(false);

            const advancedSteps = getProfessionalAdvancedFlowSteps();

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
                        <>
                            <BackLeft
                                step={steps.activeStep}
                                setSteps={setSteps}
                                email={verifiedEmail}
                                isAccountTypeStep={
                                    !isBasicFlow &&
                                    steps.steps[
                                        steps.activeStep
                                    ]?.fields?.includes("type")
                                }
                                onExitAdvanced={() => {
                                    // go to welcome without advanced
                                    setNeedsAdvancedSetup(false);
                                    router.replace("/signup-welcome");
                                }}
                            />
                            <HStack gap="$1">
                                {steps.steps.map((step, index) => (
                                    <Box
                                        key={index}
                                        bgColor={
                                            step.active
                                                ? "$primaryDefault"
                                                : "$gray300"
                                        }
                                        w={step.active ? "$3" : "$2"}
                                        h="$2"
                                        borderRadius={
                                            step.active ? "$lg" : "$full"
                                        }
                                    />
                                ))}
                            </HStack>
                        </>
                    ) : (
                        <></>
                    )}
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

            <VStack gap="$3">
                {steps.activeStep === 0 && <Terms />}

                {/* Basic Flow Complete */}
                {isBasicFlow &&
                    steps.steps.length > 0 &&
                    steps.activeStep === getBasicFlowSteps().length - 1 && (
                        <VStack gap="$3" mt="$1">
                            <Button
                                onPress={switchToAdvancedFlow}
                                isDisabled={isGlobalLoading || globalError}
                                mb="$2"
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

                            <Button
                                variant="outline"
                                bgColor="$white"
                                onPress={handleBasicFlowComplete}
                            >
                                <ButtonText color="$primaryDefault">
                                    Não, obrigado! Vou deixar para depois.
                                </ButtonText>
                            </Button>
                        </VStack>
                    )}

                {/* Advanced Flow Finalizar Button */}
                {!isBasicFlow &&
                    steps.steps.length > 0 &&
                    steps.steps[steps.activeStep] &&
                    (() => {
                        const isProfessionalFlow =
                            getValues("type") === "PROFESSIONAL";
                        const isLastStep =
                            steps.activeStep === steps.steps.length - 1;
                        const isPenultimateStep =
                            steps.activeStep === steps.steps.length - 2;

                        // For professional flow: show Finalizar on penultimate step
                        // For regular flow: show Finalizar on last step
                        const shouldShowFinalizar = isProfessionalFlow
                            ? isPenultimateStep
                            : isLastStep;

                        return shouldShowFinalizar ? (
                            <VStack gap="$3" mt="$1">
                                <Button
                                    onPress={handleSubmit(OnSubmit)}
                                    isDisabled={
                                        isGlobalLoading ||
                                        globalError ||
                                        (() => {
                                            const isInviteStep =
                                                steps.steps[
                                                    steps.activeStep
                                                ]?.fields?.includes(
                                                    "inviteCode",
                                                );
                                            if (isInviteStep) {
                                                const inviteCode =
                                                    getValues("inviteCode");
                                                const inviterId =
                                                    getValues("inviterId");
                                                const proceedWithoutInvite =
                                                    getValues(
                                                        "proceedWithoutInvite",
                                                    );
                                                const type = getValues("type");

                                                if (type === "PROFESSIONAL") {
                                                    const hasValidInvite =
                                                        inviteCode && inviterId;
                                                    const canProceedWithoutInvite =
                                                        proceedWithoutInvite;
                                                    return (
                                                        !hasValidInvite &&
                                                        !canProceedWithoutInvite
                                                    );
                                                }
                                            }
                                            return false;
                                        })()
                                    }
                                    mb="$0"
                                >
                                    {isGlobalLoading && (
                                        <ButtonIcon>
                                            <Spinner />
                                        </ButtonIcon>
                                    )}

                                    {!isGlobalLoading && (
                                        <ButtonText>Finalizar</ButtonText>
                                    )}
                                </Button>
                            </VStack>
                        ) : null;
                    })()}

                {/* Continuar Button */}
                {steps.steps.length > 0 &&
                    steps.steps[steps.activeStep] &&
                    steps.steps[steps.activeStep].fields.length > 0 &&
                    !steps.steps[steps.activeStep].fields.includes(
                        "faceValidation",
                    ) &&
                    (() => {
                        const isProfessionalFlow =
                            getValues("type") === "PROFESSIONAL";
                        const isLastStep =
                            steps.activeStep === steps.steps.length - 1;
                        const isPenultimateStep =
                            steps.activeStep === steps.steps.length - 2;

                        // For professional flow: show Continuar on all steps except penultimate and last
                        // For regular flow: show Continuar on all steps except last
                        const shouldShowContinuar = isProfessionalFlow
                            ? !isPenultimateStep && !isLastStep
                            : !isLastStep;

                        return (
                            shouldShowContinuar &&
                            !(
                                isBasicFlow &&
                                steps.activeStep ===
                                    getBasicFlowSteps().length - 1
                            )
                        );
                    })() && (
                        <Button
                            onPress={HandleChangeStep}
                            isDisabled={isGlobalLoading || globalError}
                            mb="$0"
                        >
                            {isGlobalLoading && (
                                <ButtonIcon>
                                    <Spinner />
                                </ButtonIcon>
                            )}

                            {!isGlobalLoading && (
                                <ButtonText>Continuar</ButtonText>
                            )}
                        </Button>
                    )}

                {steps.activeStep === 1 && (
                    <Pressable
                        onPress={sendVerificationEmail}
                        disabled={resendCodeTiming !== 0}
                    >
                        <Paragraph
                            color={
                                resendCodeTiming === 0
                                    ? "$primaryDefault"
                                    : "$gray400"
                            }
                            textDecorationColor="$primaryDefault"
                            textDecorationLine="underline"
                            textAlign="center"
                            disabled={resendCodeTiming !== 0}
                        >
                            Reenviar código{" "}
                            {resendCodeTiming !== 0
                                ? `${resendCodeTiming}s`
                                : ""}
                        </Paragraph>
                    </Pressable>
                )}
            </VStack>
        </BaseContainer>
    );
};

export default SignUp;
