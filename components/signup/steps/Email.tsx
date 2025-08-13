import {
    memo,
    Dispatch,
    SetStateAction,
    useState,
    useMemo,
    useEffect,
} from "react";

import { useFormContext, Controller } from "react-hook-form";

import { CheckCircle, XCircle } from "lucide-react-native";
import { Text, Heading, Paragraph } from "@/components/typography";

import {
    Input,
    InputField,
    InputSlot,
    InputIcon,
    Spinner,
} from "@/gluestackComponents";

import api from "@/utils/api";

export const StepEmail = memo(
    ({
        setGlobalLoading,
        setGlobalError,
    }: {
        setGlobalLoading?: Dispatch<SetStateAction<boolean>>;
        setGlobalError?: Dispatch<SetStateAction<boolean>>;
    }) => {
        const {
            control,
            formState: { errors },
            watch,
            setError,
            clearErrors,
        } = useFormContext();

        const [isAvailable, setIsAvailable] = useState<null | boolean>(null);
        const [isLoading, setIsLoading] = useState(false);
        const [lastValueChecked, setLastValueChecked] = useState<string | null>(
            null,
        );

        const email = watch("email");

        const emailRegex = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/, []);

        const checkEmail = useMemo(() => {
            return async (email: string) => {
                email = email.toLowerCase();

                setLastValueChecked(email);
                setIsLoading(true);
                if (setGlobalLoading) setGlobalLoading(true);

                try {
                    const response = await api.get(`/user/email/${email}`);
                    const isEmailAvailable = response.data.available;

                    if (!isEmailAvailable) {
                        setError("email", {
                            type: "custom",
                            message: "Esse email já está em uso",
                        });
                        if (setGlobalError) setGlobalError(true);
                    } else {
                        clearErrors("email");
                        if (setGlobalError) setGlobalError(false);
                    }

                    setIsAvailable(isEmailAvailable);
                } catch (error: any) {
                    console.error(error.request?._response);
                    console.error("Erro ao verificar email de usuário", error);
                    setIsAvailable(false);
                } finally {
                    setIsLoading(false);
                    if (setGlobalLoading) setGlobalLoading(false);
                }
            };
        }, [setGlobalLoading, setError, clearErrors, setGlobalError]);

        useEffect(() => {
            if (!email) return;

            let delayDebounceFn: NodeJS.Timeout;
            if (emailRegex.test(email) && email !== lastValueChecked) {
                delayDebounceFn = setTimeout(() => {
                    checkEmail(email);
                }, 500);
            }

            return () => clearTimeout(delayDebounceFn);
        }, [email, checkEmail, setError, lastValueChecked, emailRegex]);

        return (
            <>
                <Heading size="2xl">Qual o seu email?</Heading>
                <Paragraph>
                    Insira seu email para contato. Ninguém terá acesso a essa
                    informação.
                </Paragraph>
                <Controller
                    control={control}
                    name="email"
                    render={({
                        field: { onBlur, onChange, ref, value, disabled },
                    }) => (
                        <Input
                            variant="underlined"
                            size="lg"
                            isDisabled={disabled}
                            isInvalid={
                                !!errors.email ||
                                (lastValueChecked != null && !isAvailable)
                            }
                            $invalid-borderColor="$negative"
                        >
                            <InputField
                                placeholder="Seu email"
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                textTransform="lowercase"
                            />
                            <InputSlot pr="$3">
                                <InputIcon>
                                    {isLoading ? (
                                        <Spinner size="small" color="gray" />
                                    ) : isAvailable ? (
                                        <CheckCircle size={20} color="green" />
                                    ) : lastValueChecked != null &&
                                      !isAvailable ? (
                                        <XCircle size={20} color="red" />
                                    ) : null}
                                </InputIcon>
                            </InputSlot>
                        </Input>
                    )}
                />
                {errors.email?.message &&
                    typeof errors.email.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.email.message}
                        </Text>
                    )}
            </>
        );
    },
);

StepEmail.displayName = "StepEmail";
