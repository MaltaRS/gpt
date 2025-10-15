import { memo, useState } from "react";

import {
    VStack,
    Input,
    InputField,
    InputSlot,
    InputIcon,
    useToken   
} from "@/gluestackComponents";

import  {Text, Caption, Heading, Label, Paragraph, Title  } from "@/components/typography";

import { EyeOff, Eye } from "lucide-react-native";

import { useFormContext, Controller } from "react-hook-form";

import { useTranslation } from "react-i18next";

export const StepPassword = memo(() => {
    const {
        control,
        formState: { errors },
    } = useFormContext();

    const { t } = useTranslation();
    const iconColor = useToken("colors", "iconColor");
    

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const PasswordShowIcon = showPassword ? EyeOff : Eye;
    const ConfirmPasswordShowIcon = showConfirmPassword ? EyeOff : Eye;

    return (
        <>
            <Title size="2xl">{t("stepPassword.title")}</Title>
            <Paragraph size="md" mb="$4">
                {t("stepPassword.description")}
            </Paragraph>
            <VStack gap="$4">
                <Controller
                    control={control}
                    name="password"
                    render={({ field: { onBlur, onChange, ref, value } }) => (
                        <Input
                            variant="underlined"
                            isInvalid={!!errors.password}
                        >
                            <InputField
                                type={showPassword ? "text" : "password"}
                                placeholder={t("stepPassword.passwordPlaceholder")}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                secureTextEntry={!showPassword}
                                pl="$4"
                            />
                            <InputSlot
                                pr="$3"
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <InputIcon>
                                    <PasswordShowIcon size={20} color={iconColor} />
                                </InputIcon>
                            </InputSlot>
                        </Input>
                    )}
                />
                {errors.password?.message &&
                    typeof errors.password.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.password.message}
                        </Text>
                    )}
                <Controller
                    control={control}
                    name="confirm_password"
                    render={({ field: { onBlur, onChange, ref, value } }) => (
                        <Input
                            variant="underlined"
                            isInvalid={!!errors.confirm_password}
                            $invalid-borderColor="$negative"
                        >
                            <InputField
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder={t("stepPassword.confirmPasswordPlaceholder")}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                secureTextEntry={!showConfirmPassword}
                                pl="$4"
                            />
                            <InputSlot
                                pr="$3"
                                onPress={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                            >
                                <InputIcon>
                                    <ConfirmPasswordShowIcon
                                        size={20}
                                        color={iconColor}
                                    />
                                </InputIcon>
                            </InputSlot>
                        </Input>
                    )}
                />
                {errors.confirm_password?.message &&
                    typeof errors.confirm_password.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.confirm_password.message}
                        </Text>
                    )}
            </VStack>
        </>
    );
});

StepPassword.displayName = "StepPassword";

