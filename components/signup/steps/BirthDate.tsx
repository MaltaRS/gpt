import React, { memo, useState } from "react";

import { Platform } from "react-native";

import {
    VStack,
    ScrollView,
    Pressable,
    Text,
} from "@/gluestackComponents";

import { MaskedInput } from "@/components/ui/MaskedInput";

import { CalendarIcon } from "lucide-react-native";

import { useFormContext, Controller } from "react-hook-form";

import  {Caption, Heading, Label, Paragraph  } from "@/components/typography";

import { Colors } from "@/constants/Colors";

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
        { value: "MALE", label: "Masculino", color: Colors.blue500 },
        { value: "FEMALE", label: "Feminino", color: Colors.pink500 },
        {
            value: "TRANS_MALE",
            label: "Trans Masculino",
            color: Colors.blue500,
        },
        {
            value: "TRANS_FEMALE",
            label: "Trans Feminino",
            color: Colors.pink500,
        },
        { value: "NON_BINARY", label: "Não Binário", color: Colors.gray500 },
    ];

    const openCalendar = (onChange: (date: string) => void) => {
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
            <Paragraph size="md" mb="$3">
                Precisamos de algumas informações para completar seu perfil.
            </Paragraph>

            <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 500 }}
            >
                <VStack gap="$4">
                    <VStack gap="$2">
                        <Heading size="md">Data de nascimento</Heading>
                        <Controller
                            control={control}
                            name="birthDate"
                            render={({ field: { onChange } }) => (
                                <VStack gap="$2">
                                    <MaskedInput
                                        mask={[
                                            /\d/,
                                            /\d/,
                                            "/",
                                            /\d/,
                                            /\d/,
                                            "/",
                                            /\d/,
                                            /\d/,
                                            /\d/,
                                            /\d/,
                                        ]}
                                        placeholder="DD/MM/AAAA"
                                        name="birthDate"
                                        keyboardType="numeric"
                                        rightElement={
                                            <Pressable
                                                mr="$2"
                                                onPress={() =>
                                                    openCalendar(onChange)
                                                }
                                            >
                                                <CalendarIcon
                                                    size={20}
                                                    color="gray"
                                                />
                                            </Pressable>
                                        }
                                    />
                                    <Pressable
                                        onPress={() => openCalendar(onChange)}
                                    >
                                        <Text
                                            color="$primaryDefault"
                                            fontSize="$sm"
                                            textAlign="center"
                                        >
                                            Ou toque aqui para selecionar no
                                            calendário
                                        </Text>
                                    </Pressable>
                                </VStack>
                            )}
                        />
                        {errors.birthDate?.message &&
                            typeof errors.birthDate.message === "string" && (
                                <Text color="$negative" fontSize="$md" mt="-$2">
                                    {errors.birthDate.message}
                                </Text>
                            )}
                    </VStack>

                    <VStack gap="$2">
                        <Heading size="md">Sexo</Heading>
                        <Controller
                            control={control}
                            name="gender"
                            render={({ field: { onChange, value } }) => (
                                <VStack gap="$2">
                                    {genderOptions.map((option) => (
                                        <Pressable
                                            key={option.value}
                                            onPress={() =>
                                                onChange(option.value)
                                            }
                                        >
                                            <VStack
                                                bg={
                                                    value === option.value
                                                        ? option.color
                                                        : "transparent"
                                                }
                                                p="$2"
                                                borderRadius={20}
                                                borderWidth={2}
                                                borderColor={
                                                    value === option.value
                                                        ? option.color
                                                        : option.color
                                                }
                                            >
                                                <Paragraph
                                                    color={
                                                        value === option.value
                                                            ? "$white"
                                                            : "$pureBlack"
                                                    }
                                                    textAlign="center"
                                                >
                                                    {option.label}
                                                </Paragraph>
                                            </VStack>
                                        </Pressable>
                                    ))}
                                </VStack>
                            )}
                        />
                        {errors.gender?.message &&
                            typeof errors.gender.message === "string" && (
                                <Text color="$negative" fontSize="$md" mt="-$2">
                                    {errors.gender.message}
                                </Text>
                            )}
                    </VStack>

                    {selectedGender === "NON_BINARY" && (
                        <VStack gap="$2">
                            <Heading size="md" fontWeight="$bold">
                                Como gostaria de ser tratado(a)?
                            </Heading>
                            <Controller
                                control={control}
                                name="pronouns"
                                render={({ field: { onChange, value } }) => (
                                    <VStack gap="$2">
                                        <Pressable
                                            onPress={() => onChange("HE")}
                                        >
                                            <VStack
                                                bg={
                                                    value === "HE"
                                                        ? "$primaryDefault"
                                                        : "transparent"
                                                }
                                                p="$2"
                                                borderRadius={20}
                                                borderWidth={1}
                                                borderColor={
                                                    value === "HE"
                                                        ? "$primaryDefault"
                                                        : "$gray300"
                                                }
                                            >
                                                <Text
                                                    color={
                                                        value === "HE"
                                                            ? "$white"
                                                            : "$pureBlack"
                                                    }
                                                    textAlign="center"
                                                >
                                                    Ele
                                                </Text>
                                            </VStack>
                                        </Pressable>
                                        <Pressable
                                            onPress={() => onChange("SHE")}
                                        >
                                            <VStack
                                                bg={
                                                    value === "SHE"
                                                        ? "$primaryDefault"
                                                        : "transparent"
                                                }
                                                p="$2"
                                                borderRadius={20}
                                                borderWidth={1}
                                                borderColor={
                                                    value === "SHE"
                                                        ? "$primaryDefault"
                                                        : "$gray300"
                                                }
                                            >
                                                <Text
                                                    color={
                                                        value === "SHE"
                                                            ? "$white"
                                                            : "$pureBlack"
                                                    }
                                                    textAlign="center"
                                                >
                                                    Ela
                                                </Text>
                                            </VStack>
                                        </Pressable>
                                    </VStack>
                                )}
                            />
                            {errors.pronouns?.message &&
                                typeof errors.pronouns.message === "string" && (
                                    <Text
                                        color="$negative"
                                        fontSize="$md"
                                        mt="-$2"
                                    >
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
                    maximumDate={
                        new Date(Date.now() - 16 * 365 * 24 * 60 * 60 * 1000)
                    } // 16 anos atrás
                    minimumDate={
                        new Date(Date.now() - 120 * 365 * 24 * 60 * 60 * 1000)
                    } // 120 anos atrás
                />
            )}
        </>
    );
});

StepBirthAndGender.displayName = "StepBirthAndGender";
