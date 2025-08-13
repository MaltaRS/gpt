import React, { memo, useState } from "react";
import { Platform } from "react-native";
import {
    VStack,
    ScrollView,
    Pressable,
    Text,
    HStack,
    Box,
} from "@/gluestackComponents";
import { MaskedInput } from "@/components/ui/MaskedInput";
import { CalendarIcon } from "lucide-react-native";
import { useFormContext, Controller } from "react-hook-form";
import { Heading, Paragraph } from "@/components/typography";
import DateTimePicker from "@react-native-community/datetimepicker";

export const StepBirthAndGender = memo(() => {
    const {
        control,
        formState: { errors },
        watch,
        setValue,
        trigger,
    } = useFormContext();

    const selectedGender = watch("gender");
    const [showDatePicker, setShowDatePicker] = useState(false);

    const genderOptions = [
        { value: "MALE", label: "Masculino" },
        { value: "FEMALE", label: "Feminino" },
        { value: "TRANS_MALE", label: "Trans Masculino" },
        { value: "TRANS_FEMALE", label: "Trans Feminino" },
        { value: "NON_BINARY", label: "Não Binário" },
    ];

    const pronounOptions = [
        { value: "HE", label: "Ele" },
        { value: "SHE", label: "Ela" },
    ];

    const openCalendar = () => {
        setShowDatePicker(true);
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === "ios");
        if (selectedDate) {
            const formattedDate = formatDate(selectedDate);
            setValue("birthDate", formattedDate);
            trigger("birthDate");
        }
    };

    const formatDate = (date: Date) => {
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const parseDate = (dateString: string) => {
        if (!dateString) return new Date();
        const [day, month, year] = dateString.split("/");
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    };

    return (
        <>
            <Heading size="2xl">Informações pessoais</Heading>
            <Paragraph  mb="$4" >
                Precisamos de algumas informações para completar seu perfil.
            </Paragraph>

            <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 500 }}
            >
                <VStack gap="$4">
                    {/* SEÇÃO DATA DE NASCIMENTO (INALTERADA) */}
                    <VStack gap="$2">
                        <Heading size="md">Data de nascimento</Heading>
                        <Controller
                            control={control}
                            name="birthDate"
                            render={({ field: { onChange } }) => (
                                <VStack gap="$2">
                                    <MaskedInput
                                        mask={[ /\d/, /\d/, "/", /\d/, /\d/, "/", /\d/, /\d/, /\d/, /\d/ ]}
                                        placeholder="DD/MM/AAAA"
                                        name="birthDate"
                                        keyboardType="numeric"
                                        rightElement={
                                            <Pressable mr="$2" onPress={openCalendar}>
                                                <CalendarIcon size={20} color="gray" />
                                            </Pressable>
                                        }
                                    />
                                    <Pressable onPress={openCalendar}>
                                        <Text color="$primaryDefault" fontSize="$sm" textAlign="center">
                                            Ou toque aqui para selecionar no calendário
                                        </Text>
                                    </Pressable>
                                </VStack>
                            )}
                        />
                        {errors.birthDate?.message && typeof errors.birthDate.message === "string" && (
                            <Text color="$negative" fontSize="$md" mt="-$2">
                                {errors.birthDate.message}
                            </Text>
                        )}
                    </VStack>

                    {/* SEÇÃO SEXO (ALTERADA) */}
                    <VStack gap="$2">
                        <Heading size="md">Sexo</Heading>
                        <Controller
                            control={control}
                            name="gender"
                            render={({ field: { onChange, value } }) => (
                                <VStack space="$0">
                                    {genderOptions.map((option, index) => (
                                        <Pressable
                                            key={option.value}
                                            onPress={() => onChange(option.value)}
                                            py="$4"
                                            borderBottomWidth={index === genderOptions.length - 1 ? 0 : 1}
                                            borderBottomColor="$gray100"
                                            $hover={{ bg: "$gray50" }}
                                        >
                                            <HStack justifyContent="space-between" alignItems="center">
                                                <Paragraph
                                                    size="md"
                                                    weight={value === option.value ? "semibold" : "normal"}
                                                >
                                                    {option.label}
                                                </Paragraph>
                                                <Box
                                                    width="$5"
                                                    height="$5"
                                                    borderRadius="$full"
                                                    borderWidth={2}
                                                    borderColor={value === option.value ? "$primaryDefault" : "$gray300"}
                                                    bg={value === option.value ? "$primaryDefault" : "transparent"}
                                                    alignItems="center"
                                                    justifyContent="center"
                                                >
                                                    {value === option.value && (
                                                        <Text color="white" size="xs">✓</Text>
                                                    )}
                                                </Box>
                                            </HStack>
                                        </Pressable>
                                    ))}
                                </VStack>
                            )}
                        />
                        {errors.gender?.message && typeof errors.gender.message === "string" && (
                            <Text color="$negative" fontSize="$md" mt="$2">
                                {errors.gender.message}
                            </Text>
                        )}
                    </VStack>

                    {/* SEÇÃO PRONOMES (ALTERADA) */}
                    {selectedGender === "NON_BINARY" && (
                        <VStack gap="$2">
                            <Heading size="md">Como gostaria de ser tratado(a)?</Heading>
                            <Controller
                                control={control}
                                name="pronouns"
                                render={({ field: { onChange, value } }) => (
                                    <VStack space="$0">
                                        {pronounOptions.map((option, index) => (
                                            <Pressable
                                                key={option.value}
                                                onPress={() => onChange(option.value)}
                                                py="$4"
                                                borderBottomWidth={index === pronounOptions.length - 1 ? 0 : 1}
                                                borderBottomColor="$gray100"
                                                $hover={{ bg: "$gray50" }}
                                            >
                                                <HStack justifyContent="space-between" alignItems="center">
                                                    <Paragraph
                                                        size="md"
                                                        weight={value === option.value ? "semibold" : "normal"}
                                                    >
                                                        {option.label}
                                                    </Paragraph>
                                                    <Box
                                                        width="$5"
                                                        height="$5"
                                                        borderRadius="$full"
                                                        borderWidth={2}
                                                        borderColor={value === option.value ? "$primaryDefault" : "$gray300"}
                                                        bg={value === option.value ? "$primaryDefault" : "transparent"}
                                                        alignItems="center"
                                                        justifyContent="center"
                                                    >
                                                        {value === option.value && (
                                                            <Text color="white" size="xs">✓</Text>
                                                        )}
                                                    </Box>
                                                </HStack>
                                            </Pressable>
                                        ))}
                                    </VStack>
                                )}
                            />
                            {errors.pronouns?.message && typeof errors.pronouns.message === "string" && (
                                <Text color="$negative" fontSize="$md" mt="$2">
                                    {errors.pronouns.message}
                                </Text>
                            )}
                        </VStack>
                    )}
                </VStack>
            </ScrollView>

            {showDatePicker && (
                <DateTimePicker
                    value={parseDate(watch("birthDate"))}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={onDateChange}
                    maximumDate={new Date(Date.now() - 16 * 365 * 24 * 60 * 60 * 1000)}
                    minimumDate={new Date(Date.now() - 120 * 365 * 24 * 60 * 60 * 1000)}
                />
            )}
        </>
    );s
});

StepBirthAndGender.displayName = "StepBirthAndGender";
