import { memo } from "react";

import { VStack, Heading, Text, Box } from "@/gluestackComponents";
import { useTranslation } from "react-i18next";

import LogoDimber from "@/assets/icons/LogoDimber.svg";

export const StepBasicFlowComplete = memo(() => {
    const { t } = useTranslation();

    return (
        <VStack gap="$6" alignItems="center" justifyContent="center" flex={1}>
            <VStack gap="$4" alignItems="center">
                <Box>
                    <LogoDimber height={40} width={160} />
                </Box>
                <Heading size="2xl" textAlign="center" color="$black">
                    {t("stepBasicFlowComplete.title")}
                </Heading>

                <VStack gap="$3" alignItems="center">
                    <Text textAlign="center" size="md" lineHeight="$md">
                        {t("stepBasicFlowComplete.successMessage.part1")}{" "}
                        <Text fontWeight="$bold" color="$textDark900">
                            {t("stepBasicFlowComplete.successMessage.basicRegistration")}
                        </Text>{" "}
                        {t("stepBasicFlowComplete.successMessage.part2")}{" "}
                        <Text color="$primaryDefault" fontWeight="$bold">
                            Dimber
                        </Text>
                        .
                    </Text>

                    <Text textAlign="center" size="md" lineHeight="$md">
                        {t("stepBasicFlowComplete.advancedQuestion.part1")}{" "}
                        <Text fontWeight="$bold" color="$textDark900">
                            {t("stepBasicFlowComplete.advancedQuestion.advancedRegistration")}
                        </Text>
                        ?
                    </Text>

                    <Text
                        textAlign="center"
                        color="$textDark600"
                        size="sm"
                        lineHeight="$sm"
                    >
                        {t("stepBasicFlowComplete.description")}
                    </Text>
                </VStack>
            </VStack>
        </VStack>
    );
});

StepBasicFlowComplete.displayName = "StepBasicFlowComplete";

