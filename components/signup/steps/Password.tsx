import { memo, useState } from "react";

import {
    VStack,
    Input,
    InputField,
    InputSlot,
    InputIcon,

} from "@/gluestackComponents";

import  {Text, Caption, Heading, Label, Paragraph  } from "@/components/typography";

import { EyeOff, Eye } from "lucide-react-native";

import { useFormContext, Controller } from "react-hook-form";

export const StepPassword = memo(() => {
    const {
        control,
        formState: { errors },
    } = useFormContext();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const PasswordShowIcon = showPassword ? EyeOff : Eye;
    const ConfirmPasswordShowIcon = showConfirmPassword ? EyeOff : Eye;

    return (
        <>
            <Heading size="2xl">Crie uma senha</Heading>
            <Paragraph size="md" mb="$3">
                Escolha uma senha forte com pelo menos 6 caracteres, incluindo
                números e letras.
            </Paragraph>
            <VStack gap="$4">
                <Controller
                    control={control}
                    name="password"
                    render={({ field: { onBlur, onChange, ref, value } }) => (
                        <Input
                            variant="underlined"
                            size="lg"
                            isInvalid={!!errors.password}
                            $invalid-borderColor="$negative"
                        >
                            <InputField
                                type={showPassword ? "text" : "password"}
                                placeholder="Sua senha"
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                secureTextEntry={!showPassword}
                            />
                            <InputSlot
                                pr="$3"
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <InputIcon>
                                    <PasswordShowIcon size={20} color="black" />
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
                            size="lg"
                            isInvalid={!!errors.confirm_password}
                            $invalid-borderColor="$negative"
                        >
                            <InputField
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Digite novamente sua senha"
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                secureTextEntry={!showConfirmPassword}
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
                                        color="black"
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
