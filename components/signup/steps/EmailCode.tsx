import React, {
    memo,
    Dispatch,
    SetStateAction,
    useState,
    useEffect,
} from "react";

import { useTranslation } from "react-i18next"; 

import { useMutation } from "@tanstack/react-query";

import { VerifyOtpCode } from "@/connection/auth/PendingUserConnection";

import { SecureStoreUnencrypted } from "@/utils/SecureStorage";

import { useFormContext } from "react-hook-form";

import OTPCodeInput from "@/components/signup/OtpCodeInput";

import  {Text, Heading,  Paragraph  } from "@/components/typography";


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
        const email = watch("email");
        const { t } = useTranslation();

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
                    setError(response.message ?? t("stepEmailCode.defaultError"));
                    setDisabled(false);
                }
            } catch (error: any) {
                console.error(error.request?._response);
                console.error(t("stepEmailCode.console.errorVerifyingCode"), error);
                setError(t("stepEmailCode.codeError"));
                setDisabled(false);
            }
        };  

        return (
            <>
                <Heading size="2xl">{t("stepEmailCode.title")}</Heading>
                <Paragraph mb="$4">
                    {t("stepEmailCode.descriptionPrefix")} {email}. {t("stepEmailCode.descriptionSuffix")}
                </Paragraph>

                <OTPCodeInput
                    code={code}
                    setCode={handleChangeCode}
                    numDigits={6}
                    disabled={disabled}
                    inputProps={{ style: { color: "#ffffff" } }} // <- cor do dígito


                />
                {success && (
                    <Text color="$positive" fontSize="$md" mt="$2">
                       {t("stepEmailCode.successMessage")}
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

