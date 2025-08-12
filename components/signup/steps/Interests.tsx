import { memo, useState, useEffect } from "react";

import  {Caption, Heading, Label, Paragraph  } from "@/components/typography";

import {
    VStack,
    HStack,
    Box,
    ScrollView,
    Pressable,
    Text,
} from "@/gluestackComponents";

import { useFormContext } from "react-hook-form";

const interests = [
    "Finanças e Economia",
    "Esportes",
    "Arte e Cultura",
    "Viagens",
    "Beleza",
    "Saúde e Bem estar",
    "Tecnologia",
    "Advocacia",
    "Religião",
    "Entretenimento",
];

export const StepInterests = memo(() => {
    const {
        setValue,
        formState: { errors },
    } = useFormContext();
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

    useEffect(() => {
        setValue("interests", selectedInterests);
    }, [selectedInterests, setValue]);

    const toggleInterest = (interest: string) => {
        setSelectedInterests((prev) =>
            prev.includes(interest)
                ? prev.filter((i) => i !== interest)
                : [...prev, interest],
        );
    };

    return (
        <VStack space="md" flex={1}>
            <VStack space="sm">
                <Heading size="2xl" fontFamily="$Inter_600SemiBold">
                    Interesses
                </Heading>
                <Paragraph size="md" color="$gray600">
                    Selecione pelo menos 3 interesses que melhor representam
                    você
                </Paragraph>
            </VStack>
            {errors.interests && (
                <Text size="sm" color="$red500" fontFamily="$Inter_400Regular">
                    {errors.interests?.message &&
                        typeof errors.interests.message === "string" && (
                            <Text color="$negative" fontSize="$md" mt="-$2">
                                {errors.interests.message}
                            </Text>
                        )}
                </Text>
            )}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
                flex={1}
            >
                <HStack flexWrap="wrap" gap="$3" justifyContent="space-between">
                    {interests.map((interest) => (
                        <Pressable
                            key={interest}
                            onPress={() => toggleInterest(interest)}
                            width="48%"
                            height="$24"
                        >
                            <Box
                                flex={1}
                                py="$3"
                                px="$3"
                                borderWidth={1}
                                borderColor={
                                    selectedInterests.includes(interest)
                                        ? "$primaryDefault"
                                        : "$gray300"
                                }
                                borderRadius="$xl"
                                justifyContent="flex-end"
                            >
                                <Paragraph
                                    size="md"
                                    color={
                                        selectedInterests.includes(interest)
                                            ? "$primaryDefault"
                                            : "$gray800"
                                    }
                                >
                                    {interest}
                                </Paragraph>
                            </Box>
                        </Pressable>
                    ))}
                </HStack>
            </ScrollView>

            {selectedInterests.length > 0 && (
                <VStack
                    bg="$gray100"
                    px="$4"
                    py="$1"
                    borderRadius="$lg"
                    mb="$2"
                >
                    <Paragraph size="sm" mb="$2">
                        Interesses selecionados ({selectedInterests.length}):
                    </Paragraph>
                    <VStack space="sm">
                        {selectedInterests.map((interest, index) => (
                            <HStack
                                key={interest}
                                justifyContent="space-between"
                                alignItems="center"
                            >
                                <Paragraph size="sm" >
                                    {index + 1} - {interest}
                                </Paragraph>
                                <Pressable
                                    onPress={() => toggleInterest(interest)}
                                >
                                    <Paragraph
                                        size="sm"
                                        color="$primaryDefault"
                                        fontFamily="$Inter_400Regular"

                                    >
                                        Remover
                                    </Paragraph>
                                </Pressable>
                            </HStack>
                        ))}
                    </VStack>
                </VStack>
            )}
        </VStack>
    );
});

StepInterests.displayName = "StepInterests";
