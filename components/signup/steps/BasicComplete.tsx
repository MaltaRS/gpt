import { memo } from "react";

import { VStack, Heading, Text, Box } from "@/gluestackComponents";
import { useTranslation } from "react-i18next";

import LogoDimber from "@/assets/icons/LogoDimber.svg";
import { Paragraph, Title } from "@/components/typography";

export const StepBasicFlowComplete = memo(() => {
    const { t } = useTranslation();

    return (
        <VStack gap="$6" alignItems="center" justifyContent="center" flex={1}>
            <VStack gap="$4" alignItems="center">
                <Box>
                    <LogoDimber height={40} width={160} />
                </Box>
                <Title size="2xl" textAlign="center" color="$textPrimary">
                    {t("stepBasicFlowComplete.title")}
                </Title>

                <VStack gap="$3" alignItems="center">
                    <Paragraph textAlign="center" size="md" >
                        {t("stepBasicFlowComplete.successMessage.part1")}{" "}
                        <Paragraph fontWeight="$bold" color="$textDark900">
                            {t("stepBasicFlowComplete.successMessage.basicRegistration")}
                        </Paragraph>{" "}
                        {t("stepBasicFlowComplete.successMessage.part2")}{" "}
                        <Paragraph color="$primaryDefault" fontWeight="$bold">
                            Dimber
                        </Paragraph>
                        .
                    </Paragraph>

                    <Paragraph textAlign="center" size="md" >
                        {t("stepBasicFlowComplete.advancedQuestion.part1")}{" "}
                        <Paragraph fontWeight="$bold" color="$textDark900">
                            {t("stepBasicFlowComplete.advancedQuestion.advancedRegistration")}
                        </Paragraph>
                        ?
                    </Paragraph>

                    <Paragraph
                        textAlign="center"
                        color="$bluePrimary"
                        size="sm"
                    >
                        {t("stepBasicFlowComplete.description")}
                    </Paragraph>
                </VStack>
            </VStack>
        </VStack>
    );
});

StepBasicFlowComplete.displayName = "StepBasicFlowComplete";

