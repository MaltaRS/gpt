import { memo } from "react";

import { VStack, Box } from "@/gluestackComponents";

import  {Text, Caption, Heading, Label, Paragraph  } from "@/components/typography";


import LogoDimber from "@/assets/icons/LogoDimber.svg";

export const StepBasicFlowComplete = memo(() => {
    return (
        <VStack gap="$6" alignItems="center" justifyContent="center" flex={1}>
            <VStack gap="$4" alignItems="center">
                <Box>
                    <LogoDimber height={40} width={160} />
                </Box>
                <Heading size="3xl" textAlign="center" color="$black">
                    Tudo pronto!
                </Heading>

                <VStack gap="$3" alignItems="center">
                    <Text textAlign="center" size="md" lineHeight="$md">
                        Você completou seu{" "}
                        <Paragraph fontWeight="$bold" color="$textDark900">
                            cadastro básico
                        </Paragraph>{" "}
                        com sucesso e está pronto(a) para usar o{" "}
                        <Paragraph color="$primaryDefault" fontWeight="$bold">
                            Dimber
                        </Paragraph>
                        .
                    </Text>

                    <Text textAlign="center" size="md" lineHeight="$md">
                        Gostaria de continuar e completar o{" "}
                        <Text fontWeight="$bold" color="$textDark900">
                            cadastro avançado
                        </Text>
                        ?
                    </Text>

                    <Paragraph
                        textAlign="center"
                        color="$textDark600"
                        size="sm"
                        lineHeight="$sm"
                    >
                        Cadastros completos facilitam na hora de se conectar.
                        Ideal na hora de receber e enviar mensagens.
                    </Paragraph>
                </VStack>
            </VStack>
        </VStack>
    );
});

StepBasicFlowComplete.displayName = "StepBasicFlowComplete";
