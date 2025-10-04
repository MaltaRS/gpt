/* eslint-disable prettier/prettier */
import React, { useState, useCallback } from "react";
import {
    VStack,
    HStack,
    Box,
    Spinner,
    ButtonText,
} from "@/gluestackComponents";

import { Button } from "@/components/ui/Button";
import { BackLeft } from "@/components/ui/BackArrow";

import { StepUsername } from "./steps/Username";
import { StepCategories } from "./steps/Categories";
import { StepInterests } from "./steps/Interests";
import { StepDocument } from "./steps/Document";
import { StepFaceValidation } from "./steps/FaceValidation";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useAuth } from "@/Context/AuthProvider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateUserAccountType } from "@/connection/auth/UserConnection";
import { toast } from "burnt";
import { validateDocument } from "@/utils/documentValidation";
import api from "@/utils/api";

const professionalOnboardingSchema = z.object({
    username: z
        .string()
        .min(3, "O nome de usuário deve ter no mínimo 3 caracteres.")
        .regex(
            /^[a-z-]+$/,
            "O nome de usuário deve conter apenas letras minusculas e hífens.",
        )
        .refine((username) => !username.includes(" "), {
            message: "O nome de usuário não deve conter espaços.",
        }),
    categories: z
        .array(z.number())
        .min(1, "Selecione pelo menos uma categoria."),
    interests: z.array(z.string()).min(3, "Selecione pelo menos 3 interesses."),
    document: z
        .string({ required_error: "O CPF é obrigatório." })
        .refine((cpf) => validateDocument(cpf), "CPF inválido"),
    faceValidation: z.boolean().optional(),
});

type ProfessionalOnboardingForm = z.infer<typeof professionalOnboardingSchema>;

type ProfessionalOnboardingFlowProps = {
    inviteCode?: string;
    onComplete: (inviteCode?: string) => void;
    onCancel: () => void;
};

const TOTAL_STEPS = 5;

export const ProfessionalOnboardingFlow = ({
    inviteCode,
    onComplete,
    onCancel,
}: ProfessionalOnboardingFlowProps) => {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const getInitialStep = (): number => {
        if (!user?.username) return 0;
        if (
            (!user?.subcategories &&
            user?.subcategories?.length === 0) &&
            (!user?.categories &&
            user?.categories?.length === 0)
        )
            return 1;
        if (!user?.interests || user.interests.length === 0) return 2;
        if (!(user as any)?.document) return 3;
        if (!user?.hasEnrollment) return 4;
        // Se o usuário já tem hasEnrollment, não precisa mostrar o passo de validação facial
        // Mas como o fluxo precisa ser completado, vamos manter no passo 4 mas o componente vai lidar com isso
        return 4;
    };

    const [currentStep, setCurrentStep] = useState(getInitialStep());
    const [isGlobalLoading, setIsGlobalLoading] = useState(false);
    const [globalError, setGlobalError] = useState(false);

    const getInitialValues = (): Partial<ProfessionalOnboardingForm> => {
        const initialValues: Partial<ProfessionalOnboardingForm> = {};

        if (user?.username) {
            initialValues.username = user.username;
        }

        if (user?.subcategories && user.subcategories.length > 0) {
            initialValues.categories = user.subcategories.map((cat) => cat.id);
        }

        if (user?.categories && user.categories.length > 0) {
            initialValues.categories = user.categories.map((cat) =>
                Number(cat),
            );
        }

        if (user?.interests && user.interests.length > 0) {
            initialValues.interests = user.interests;
        }

        if ((user as any)?.document) {
            initialValues.document = (user as any).document;
        }

        if (user?.hasEnrollment) {
            initialValues.faceValidation = true;
        }

        return initialValues;
    };

    const formProps = useForm<ProfessionalOnboardingForm>({
        resolver: zodResolver(professionalOnboardingSchema),
        shouldUnregister: false,
        reValidateMode: "onBlur",
        defaultValues: getInitialValues(),
    });

    const { trigger, getValues } = formProps;

    const { mutateAsync: updateAccountType } = useMutation({
        mutationFn: updateUserAccountType,
    });

    const handleFaceValidationSuccess = useCallback(async () => {
        try {
            await updateAccountType("PROFESSIONAL");

            const formData = getValues();
            const updatePayload: any = {};

            if (formData.username && formData.username !== user?.username) {
                updatePayload.username = formData.username;
            }

            if (formData.categories && formData.categories.length > 0) {
                const currentCategoryIds =
                    user?.subcategories?.map((cat) => cat.id) ||
                    user?.categories.map((cat) => Number(cat)) ||
                    [];
                const categoriesChanged =
                    formData.categories.length !== currentCategoryIds.length ||
                    !formData.categories.every((id) =>
                        currentCategoryIds.includes(id),
                    );

                if (categoriesChanged) {
                    updatePayload.categories = formData.categories;
                }
            }

            if (formData.interests && formData.interests.length > 0) {
                const interestsChanged =
                    formData.interests.length !== user?.interests?.length ||
                    !formData.interests.every((interest) =>
                        user?.interests?.includes(interest),
                    );

                if (interestsChanged) {
                    updatePayload.interests = formData.interests;
                }
            }

            if (
                formData.document &&
                formData.document !== (user as any)?.document
            ) {
                updatePayload.document = formData.document;
            }

            if (Object.keys(updatePayload).length > 0) {
                await api.put("/user", updatePayload);
            }

            queryClient.invalidateQueries({
                queryKey: ["authenticatedUser"],
            });

            toast({
                title: "Sucesso!",
                message: "Sua conta profissional foi ativada.",
                haptic: "success",
            });

            onComplete(inviteCode);
        } catch (error: any) {
            console.error(error);
            toast({
                title: "Erro",
                message: "Falha ao finalizar configuração profissional.",
                haptic: "error",
            });
        }
    }, [updateAccountType, getValues, queryClient, onComplete, user, inviteCode]);

    const handleNext = useCallback(async () => {
        if (currentStep < TOTAL_STEPS - 1) {
            const fieldsToValidate: (keyof ProfessionalOnboardingForm)[] = [];

            switch (currentStep) {
                case 0:
                    fieldsToValidate.push("username");
                    break;
                case 1:
                    fieldsToValidate.push("categories");
                    break;
                case 2:
                    fieldsToValidate.push("interests");
                    break;
                case 3:
                    fieldsToValidate.push("document");
                    break;
            }

            if (fieldsToValidate.length > 0) {
                const isValid = await trigger(fieldsToValidate);
                if (!isValid) return;
            }

            // Pular para a próxima etapa que precisa ser preenchida
            let nextStep = currentStep + 1;

            // Pular etapas já preenchidas
            while (nextStep < TOTAL_STEPS - 1) {
                // Não pular a última etapa (face validation)
                if (nextStep === 0 && user?.username) {
                    nextStep++; // Username já preenchido, pular
                } else if (
                    nextStep === 1 &&
                        (user?.subcategories &&
                        user.subcategories.length > 0) ||
                    (user?.categories && user.categories.length > 0)
                ) {
                    nextStep++; // Categorias já preenchidas, pular
                } else if (
                    nextStep === 2 &&
                    user?.interests &&
                    user.interests.length > 0
                ) {
                    nextStep++; // Interesses já preenchidos, pular
                } else if (nextStep === 3 && (user as any)?.document) {
                    nextStep++; // Documento já preenchido, pular
                } else {
                    break; // Esta etapa precisa ser preenchida
                }
            }

            if (nextStep < TOTAL_STEPS) {
                setCurrentStep(nextStep);
            }
        }
    }, [currentStep, trigger, user]);

    const handlePrevious = useCallback(() => {
        if (currentStep > 0) {
            let prevStep = currentStep - 1;

            // Permitir navegação para etapas anteriores, mesmo que fossem puladas
            // Isso permite que o usuário possa voltar e editar dados já preenchidos
            setCurrentStep(prevStep);
        } else {
            onCancel();
        }
    }, [currentStep, onCancel]);

    const renderStepIndicators = () => {
        return (
            <HStack justifyContent="center" space="sm" mb="$4">
                {Array.from({ length: TOTAL_STEPS }, (_, index) => (
                    <Box
                        key={index}
                        width={index === currentStep ? "$3" : "$2"}
                        height="$2"
                        bg={
                            index === currentStep
                                ? "$primaryDefault"
                                : "$gray300"
                        }
                        borderRadius={index === currentStep ? "$lg" : "$full"}
                    />
                ))}
            </HStack>
        );
    };
    const getCurrentStepComponent = () => {
        switch (currentStep) {
            case 0:
                return (
                    <StepUsername
                        setGlobalLoading={setIsGlobalLoading}
                        setGlobalError={setGlobalError}
                    />
                );
            case 1:
                return <StepCategories />;
            case 2:
                return <StepInterests />;
            case 3:
                return <StepDocument />;
            case 4:
                return (
                    <StepFaceValidation
                        onValidationComplete={handleFaceValidationSuccess}
                        setGlobalLoading={setIsGlobalLoading}
                        setGlobalError={setGlobalError}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <VStack flex={1}>
            <HStack alignItems="center" justifyContent="space-between" mb="$4">
                <BackLeft
                    step={currentStep}
                    setSteps={() => handlePrevious()}
                />
                {renderStepIndicators()}
            </HStack>

            <VStack flex={1}>
                <FormProvider {...formProps}>
                    <VStack flex={1}>{getCurrentStepComponent()}</VStack>
                </FormProvider>
            </VStack>

            {currentStep < TOTAL_STEPS - 1 && (
                <VStack pb="$4">
                    <Button
                        onPress={handleNext}
                        isDisabled={isGlobalLoading || globalError}
                    >
                        {isGlobalLoading ? (
                            <HStack alignItems="center" space="sm">
                                <Spinner color="white" />
                                <ButtonText>Processando...</ButtonText>
                            </HStack>
                        ) : (
                            <ButtonText>Continuar</ButtonText>
                        )}
                    </Button>
                </VStack>
            )}
        </VStack>
    );
};
