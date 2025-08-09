import React, {
    memo,
    Dispatch,
    SetStateAction,
    useState,
    useEffect,
} from "react";


import { useMutation } from "@tanstack/react-query";

import { VerifyOtpCode } from "@/connection/auth/PendingUserConnection";

import { SecureStoreUnencrypted } from "@/utils/SecureStorage";

import { useFormContext } from "react-hook-form";

import OTPCodeInput from "@/components/signup/OtpCodeInput";

import  {Text, Caption, Heading, Label, Paragraph  } from "@/components/typography";


export const StepEmailCode = memo(
    ({
        setGlobalError,
        handleChangeStep,
        revalidateEmail,
    }: {
        setGlobalError?: Dispatch<SetStateAction<boolean>>;
        handleChangeStep?: () => void;
        revalidateEmail?: Dispatch<SetStateAction<boolean>>;
    }) => {
        const { watch } = useFormContext();

        const [disabled, setDisabled] = useState(false);
        const [code, setCode] = useState("");
        const [error, setError] = useState("");
        const [success, setSuccess] = useState(false);

        const { mutateAsync: verifyOtpCode } = useMutation({
            mutationFn: VerifyOtpCode,
        });

        useEffect(() => {
            if (setGlobalError) {
                setGlobalError(true);
            }
        }, []);

        const handleChangeCode = (code: string) => {
            setCode(code);
            if (code.length === 6) {
                checkOtpCode(code);
            }
        };

        const checkOtpCode = async (code: string) => {
            setDisabled(true);

            try {
                const response = await verifyOtpCode({
                    email: watch("email"),
                    code,
                });

                if (response.success) {
                    if (setGlobalError) setGlobalError(false);
                    setError("");
                    setSuccess(true);

                    SecureStoreUnencrypted.saveItem(
                        "verified_email",
                        watch("email"),
                    );

                    if (handleChangeStep && revalidateEmail) {
                        revalidateEmail(true);
                        handleChangeStep();
                    }
                } else {
                    setError(
                        response.message ??
                            "Erro ao verificar, tente novamente!",
                    );
                    setDisabled(false);
                }
            } catch (error: any) {
                console.error(error.request?._response);
                console.error("Erro ao verificar código: ", error);
                setError("Erro ao verificar código, tente novamente!");
                setDisabled(false);
            }
        };

        return (
            <>
                <Heading size="2xl">Confirme sua conta</Heading>
                <Paragraph size="md" mb="$3">
                    Enviamos um código de 6 digitos para o email{" "}
                    {watch("email")}. Verifique sua caixa de entrada.
                </Paragraph>
                <OTPCodeInput
                    code={code}
                    setCode={handleChangeCode}
                    numDigits={6}
                    disabled={disabled}
                />
                {success && (
                    <Text color="$positive" fontSize="$md" mt="$2">
                        Código verificado com sucesso!
                    </Text>
                )}
                {error && (
                    <Text color="$negative" fontSize="$md" mt="$2">
                        {error}
                    </Text>
                )}
            </>
        );
    },
);

StepEmailCode.displayName = "StepEmailCode";
