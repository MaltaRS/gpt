import { memo, useState, useEffect } from "react";

import { Title, Paragraph, Heading } from "@/components/typography";

import {
    VStack,
    HStack,
    Box,
    ScrollView,
    Pressable,
    Text,
} from "@/gluestackComponents";

import { useFormContext } from "react-hook-form";
import { useSignupStore } from "@/stores/signupStore";

import { useTranslation } from "react-i18next";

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
  "Moda",
  "Empresarial",
  "Gastronomia",
  "Marketing",
  "Jurídico",
  "Imobiliário",
  "Automotivo",
  "Games",
  "Fotografia",
  "Design",
  "Arquitetura",
  "Engenharia",
  "Construção Civil",
  "Agro",
  "Meio Ambiente",
  "Direitos Humanos",
  "Animais & Pets",
  "Ciência",
  "Inovação & Startups",
  "E-commerce",
  "Cinema & TV",
  "Música",
  "Logística",
  "Sustentabilidade & Energia",
  "Comunicação & Mídia",
  "Eventos",
  "Idiomas"
];


export const StepInterests = memo(() => {
    const {
        setValue,
        formState: { errors },
    } = useFormContext();
    const { t } = useTranslation();
    const { values: savedValues } = useSignupStore();
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        // Carregar dados salvos da store apenas uma vez na inicialização
        if (
            !isInitialized &&
            savedValues.interests &&
            savedValues.interests.length > 0
        ) {
            setSelectedInterests(savedValues.interests);
            setIsInitialized(true);
        }
    }, [savedValues.interests, isInitialized]);

    useEffect(() => {
        // Atualizar o form apenas quando necessário, com debounce
        const timeoutId = setTimeout(() => {
            setValue("interests", selectedInterests);
        }, 100);

        return () => clearTimeout(timeoutId);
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
                <Heading size="2xl">{t("Interesses")}</Heading>
                <Paragraph>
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
        </VStack>
    );
});

StepInterests.displayName = "StepInterests";
