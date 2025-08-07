import { memo, useState, useEffect } from "react";

import {
    VStack,
    HStack,
    Heading,
    Box,
    Text,
    ScrollView,
    Pressable,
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
                <Heading size="lg" fontFamily="$Inter_600SemiBold">
                    Interesses
                </Heading>
                <Text size="sm" color="$gray600">
                    Selecione pelo menos 3 interesses que melhor representam
                    você
                </Text>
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
                                <Text
                                    size="md"
                                    fontFamily="Inter_400Regular"
                                    color={
                                        selectedInterests.includes(interest)
                                            ? "$primaryDefault"
                                            : "$gray800"
                                    }
                                    textAlign="left"
                                >
                                    {interest}
                                </Text>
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
                    <Text size="sm" fontWeight="$Inter_600SemiBold" mb="$2">
                        Interesses selecionados ({selectedInterests.length}):
                    </Text>
                    <VStack space="sm">
                        {selectedInterests.map((interest, index) => (
                            <HStack
                                key={interest}
                                justifyContent="space-between"
                                alignItems="center"
                            >
                                <Text size="sm" fontWeight="$Inter_500Medium">
                                    {index + 1} - {interest}
                                </Text>
                                <Pressable
                                    onPress={() => toggleInterest(interest)}
                                >
                                    <Text
                                        size="sm"
                                        color="$primaryDefault"
                                        fontFamily="$Inter_400regular"
                                    >
                                        Remover
                                    </Text>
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
