
import { memo } from "react";

import {
    VStack,
    Input,
    InputField,
    HStack,
    Pressable,
} from "@/gluestackComponents";

import Checkbox from "expo-checkbox";
import { ScrollView } from "react-native";
import  {Text, Caption, Heading, Label, Paragraph  } from "@/components/typography";

import { useTranslation } from "react-i18next";

import { useFormContext, Controller } from "react-hook-form";

import { Colors } from "@/constants/Colors";

export const StepName = memo(() => {
    const {
        control,
        formState: { errors },
        watch,
    } = useFormContext();

    const { t } = useTranslation();

    const useNickname = watch("useNickname");

    return (
        <ScrollView
            contentContainerStyle={{ gap: 16, flexGrow: 1 }}
            showsVerticalScrollIndicator={false} 
        >
            <Heading size="2xl" >{t("stepName.title")}</Heading>
            <Paragraph mb="$4" color={useNickname ? undefined : "$textLight400"}>
                {t("stepName.description")}
            </Paragraph>
            <VStack gap="$4" pb="$8">
                <Controller
                    control={control}
                    name="name"
                    render={({
                        field: { onBlur, onChange, ref, value, disabled },
                    }) => (
                        <Input
                            variant="underlined"
                            isDisabled={disabled}
                            isInvalid={!!errors.name}
                        >
                            <InputField
                                placeholder={t("stepName.namePlaceholder")}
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
                <VStack mt="$4">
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
                                    <Label color={useNickname ? undefined : "$gray400"} size="md" >
                                        {t("stepName.useNickname")}
                                    </Label>
                                </Pressable>
                            </HStack>
                        )}
                    />         
                    <Paragraph  color={useNickname ? undefined : "$gray400"} mt="$4">
                        {t("stepName.NicknameDescription")}
                    </Paragraph>
                </VStack>

                {useNickname && (
                    <VStack mt="$4">
                        <Controller
                            control={control}
                            name="nickname"
                            rules={{
                                required: useNickname ? t("stepName.nicknameRequired") : false,
                            }}
                            render={({
                                field: { onBlur, onChange, ref, value, disabled },
                            }) => (
                                <Input
                                    variant="underlined"
                                    size="md"
                                    mt="-$1"
                                    isDisabled={disabled}
                                    isInvalid={!!errors.nickname}
                                    $invalid-borderColor="$negative"
                                >
                                    <InputField
                                        placeholder={t("stepName.nicknamePlaceholder")}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        value={value}
                                        ref={ref}
                                    />
                                </Input>
                            )}
                        />
                    </VStack>    
                )}
                {useNickname &&
                    errors.nickname?.message &&
                    typeof errors.nickname.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.nickname.message}
                        </Text>
                    )}
            </VStack>
        </ScrollView>
    );
});

StepName.displayName = "StepName";


