import {
    memo,
    Dispatch,
    SetStateAction,
    useState,
    useMemo,
    useEffect,
} from "react";

import {
    Input,
    InputSlot,
    InputIcon,
    Spinner,
    InputField,
} from "@/gluestackComponents";

import  {Text, Caption, Heading, Label, Paragraph  } from "@/components/typography";

import { CheckCircle, XCircle } from "lucide-react-native";

import { useFormContext, Controller } from "react-hook-form";

import api from "@/utils/api";

export const StepUsername = memo(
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

        const username = watch("username");

        const checkUsername = useMemo(() => {
            return async (username: string) => {
                setLastValueChecked(username);
                setIsLoading(true);
                if (setGlobalLoading) setGlobalLoading(true);

                try {
                    const response = await api.get(
                        `/user/username/${username}`,
                    );
                    const isUsernameAvailable = response.data.available;

                    if (!isUsernameAvailable) {
                        setError("username", {
                            type: "custom",
                            message: "Nome de usuário já está em uso",
                        });
                        if (setGlobalError) setGlobalError(true);
                    } else {
                        clearErrors("username");
                        if (setGlobalError) setGlobalError(false);
                    }

                    setIsAvailable(isUsernameAvailable);
                } catch (error: any) {
                    console.error(error.request?._response);
                    console.error("Erro ao verificar nome de usuário", error);
                    setIsAvailable(false);
                } finally {
                    setIsLoading(false);
                    if (setGlobalLoading) setGlobalLoading(false);
                }
            };
        }, [setGlobalLoading, setError, clearErrors, setGlobalError]);

        useEffect(() => {
            if (!username) return;

            if (username.length < 3) {
                setError("username", {
                    type: "manual",
                    message: "Nome de usuário deve ter no mínimo 3 caracteres",
                });
                setIsAvailable(false);
                if (setGlobalError) setGlobalError(true);
                return;
            }

            if (!/^[a-z-]+$/.test(username)) {
                setError("username", {
                    type: "manual",
                    message:
                        "O nome de usuário deve conter apenas letras minusculas e hífens",
                });
                setIsAvailable(false);
                if (setGlobalError) setGlobalError(true);
                return;
            }

            if (username.includes(" ")) {
                setError("username", {
                    type: "manual",
                    message: "O nome de usuário não deve conter espaços",
                });
                setIsAvailable(false);
                if (setGlobalError) setGlobalError(true);
                return;
            }

            let delayDebounceFn: NodeJS.Timeout;
            if (username !== lastValueChecked) {
                delayDebounceFn = setTimeout(() => {
                    checkUsername(username);
                }, 500);
            }

            return () => clearTimeout(delayDebounceFn);
        }, [
            username,
            checkUsername,
            setError,
            lastValueChecked,
            setGlobalError,
        ]);

        return (
            <>
                <Heading size="2xl">Escolha um nome de usuário</Heading>
                <Paragraph size="md" mb="$3">
                    Escolha um nome de usuário que será usado para te
                    identificar.
                </Paragraph>
                <Controller
                    control={control}
                    name="username"
                    render={({
                        field: { onBlur, onChange, ref, value, disabled },
                    }) => (
                        <Input
                            variant="underlined"
                            size="lg"
                            isDisabled={disabled}
                            isInvalid={!!errors.username}
                            $invalid-borderColor="$negative"
                        >
                            <InputField
                                placeholder="Nome de usuário"
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                autoCapitalize="none"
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
                {isAvailable && (
                    <Text color="$positive" fontSize="$md" mt="-$2">
                        Nome de usuário disponível
                    </Text>
                )}
                {errors.username?.message &&
                    typeof errors.username.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.username.message}
                        </Text>
                    )}
            </>
        );
    },
);

StepUsername.displayName = "StepUsername";
