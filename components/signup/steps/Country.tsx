import { memo } from "react";

import {
    VStack,
    HStack,
    Text,
    Heading,
    Box,
    ScrollView,
    Pressable,
} from "@/gluestackComponents";

import { useFormContext, Controller } from "react-hook-form";

export const StepCountry = memo(() => {
    const {
        control,
        formState: { errors },
    } = useFormContext();

    const countries = [
        { value: "BR", label: "Brasil" },
        { value: "AR", label: "Argentina" },
        { value: "CN", label: "China" },
        { value: "ES", label: "Espanha" },
        { value: "US", label: "Estados Unidos da América" },
        { value: "FR", label: "França" },
        { value: "IT", label: "Itália" },
        { value: "PT", label: "Portugal" },
    ];

    return (
        <>
            <Heading size="xl">Qual é o seu país de residência?</Heading>
            <Text fontFamily="$arialBody" lineHeight="$md" mb="$3">
                Selecione o país onde você mora, ele é essencial para facilitar
                pagamentos, recebimentos e verificação do seu cadastro.
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Controller
                    control={control}
                    name="country"
                    defaultValue="BR"
                    render={({ field: { onChange, value } }) => (
                        <VStack gap="$3" mt="$4">
                            {countries.map((country) => (
                                <Pressable
                                    key={country.value}
                                    onPress={() => onChange(country.value)}
                                >
                                    <HStack
                                        alignItems="center"
                                        justifyContent="space-between"
                                        py="$3"
                                    >
                                        <Text
                                            fontSize="$lg"
                                            color="$pureBlack"
                                            fontWeight={
                                                value === country.value
                                                    ? "$bold"
                                                    : "$normal"
                                            }
                                        >
                                            {country.label}
                                        </Text>
                                        <Box
                                            w="$5"
                                            h="$5"
                                            borderRadius="$full"
                                            borderWidth={2}
                                            borderColor={
                                                value === country.value
                                                    ? "$primaryDefault"
                                                    : "$gray400"
                                            }
                                            alignItems="center"
                                            justifyContent="center"
                                        >
                                            {value === country.value && (
                                                <Box
                                                    w="$3"
                                                    h="$3"
                                                    borderRadius="$full"
                                                    backgroundColor="$primaryDefault"
                                                />
                                            )}
                                        </Box>
                                    </HStack>
                                </Pressable>
                            ))}
                        </VStack>
                    )}
                />
            </ScrollView>
            {errors.country?.message &&
                typeof errors.country.message === "string" && (
                    <Text color="$negative" fontSize="$md" mt="$2">
                        {errors.country.message}
                    </Text>
                )}
        </>
    );
});

StepCountry.displayName = "StepCountry";
