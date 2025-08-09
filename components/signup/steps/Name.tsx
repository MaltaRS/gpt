import { memo } from "react";

import {
    VStack,
    Input,
    InputField,
    HStack,
    Pressable,
} from "@/gluestackComponents";

import Checkbox from "expo-checkbox";

import  {Text, Caption, Heading, Label, Paragraph  } from "@/components/typography";


import { useFormContext, Controller } from "react-hook-form";

import { Colors } from "@/constants/Colors";

export const StepName = memo(() => {
    const {
        control,
        formState: { errors },
        watch,
    } = useFormContext();

    const useNickname = watch("useNickname");

    return (
        <>
            <Heading size="2xl">Qual o seu nome?</Heading>
            <Paragraph size="md" mb="$3">
                Ele ficará visível para que outras pessoas possam encontrar
                você.
            </Paragraph>
            <VStack gap="$4">
                <Controller
                    control={control}
                    name="name"
                    render={({
                        field: { onBlur, onChange, ref, value, disabled },
                    }) => (
                        <Input
                            variant="underlined"
                            size="lg"
                            isDisabled={disabled}
                            isInvalid={!!errors.name}
                            $invalid-borderColor="$negative"
                        >
                            <InputField
                                placeholder="Seu nome"
                                onChangeText={onChange}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                            />
                        </Input>
                    )}
                />
                {errors.name?.message &&
                    typeof errors.name.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.name.message}
                        </Text>
                    )}

                <Controller
                    control={control}
                    name="useNickname"
                    render={({ field: { onChange, value } }) => (
                        <HStack gap="$2" alignItems="center">
                            <Checkbox
                                value={value}
                                onValueChange={onChange}
                                color={Colors.primaryDefault}
                            />
                            <Pressable onPress={() => onChange(!value)}>
                                <Paragraph size="md">
                                    Usar apelido?
                                </Paragraph>
                            </Pressable>
                        </HStack>
                    )}
                />

                {useNickname && (
                    <Controller
                        control={control}
                        name="nickname"
                        render={({
                            field: { onBlur, onChange, ref, value, disabled },
                        }) => (
                            <Input
                                variant="underlined"
                                size="lg"
                                mt="-$1"
                                isDisabled={disabled}
                                isInvalid={!!errors.nickname}
                                $invalid-borderColor="$negative"
                            >
                                <InputField
                                    placeholder="Seu apelido"
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    value={value}
                                    ref={ref}
                                />
                            </Input>
                        )}
                    />
                )}
                {useNickname &&
                    errors.nickname?.message &&
                    typeof errors.nickname.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.nickname.message}
                        </Text>
                    )}
            </VStack>
        </>
    );
});

StepName.displayName = "StepName";
