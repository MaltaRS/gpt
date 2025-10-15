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

import { Text, Heading, Paragraph, Title } from "@/components/typography";

import { CheckCircle, XCircle } from "lucide-react-native";

import { useTranslation } from "react-i18next";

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
        const { t } = useTranslation();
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
                            message: t("stepUsername.validation.inUse"),
                        });
                        if (setGlobalError) setGlobalError(true);
                    } else {
                        clearErrors("username");
                        if (setGlobalError) setGlobalError(false);
                    }

                    setIsAvailable(isUsernameAvailable);
                } catch (error: any) {
                    console.error(error.request?._response);
                    console.error(t("stepUsername.console.checkError"), error);
                    setIsAvailable(false);
                } finally {
                    setIsLoading(false);
                    if (setGlobalLoading) setGlobalLoading(false);
                }
            };
        }, [setGlobalLoading, setError, clearErrors, setGlobalError, t]);

        useEffect(() => {
            if (!username) return;

            if (username.length < 3) {
                setError("username", {
                    type: "manual",
                    message: t("stepUsername.validation.minLength"),
                });
                setIsAvailable(false);
                if (setGlobalError) setGlobalError(true);
                return;
            }

            if (!/^[a-z-]+$/.test(username)) {
                setError("username", {
                    type: "manual",
                    message: t("stepUsername.validation.format"),
                });
                setIsAvailable(false);
                if (setGlobalError) setGlobalError(true);
                return;
            }

            if (username.includes(" ")) {
                setError("username", {
                    type: "manual",
                    message: t("stepUsername.validation.noSpaces"),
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
            t,
        ]);

        return (
            <>
                <Title size="2xl">{t("stepUsername.title")}</Title>
                <Paragraph mb="$4">{t("stepUsername.description")}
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
                                placeholder={t("stepUsername.placeholder")}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                autoCapitalize="none"
                                pl="$4"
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
                    <Text color="$positive" fontSize="$md">
                       {t("stepUsername.available")}
                    </Text>
                )}
                {errors.username?.message &&
                    typeof errors.username.message === "string" && (
                        <Text color="$negative" fontSize="$md">
                            {errors.username.message}
                        </Text>
                    )}
            </>
        );
    },
);

StepUsername.displayName = "StepUsername";

