import { memo } from "react";

import { VStack, Heading, Text, Box } from "@/gluestackComponents";

import LogoDimber from "@/assets/icons/LogoDimber.svg";

export const StepBasicFlowComplete = memo(() => {
    return (
        <VStack gap="$6" alignItems="center" justifyContent="center" flex={1}>
            <VStack gap="$4" alignItems="center">
                <Box>
                    <LogoDimber height={40} width={160} />
                </Box>
                <Heading size="2xl" textAlign="center" color="$black">
                    Tudo pronto!
                </Heading>

                <VStack gap="$3" alignItems="center">
                    <Text textAlign="center" size="md" lineHeight="$md">
                        Você completou seu{" "}
                        <Text fontWeight="$bold" color="$textDark900">
                            cadastro básico
                        </Text>{" "}
                        com sucesso e está pronto(a) para usar o{" "}
                        <Text color="$primaryDefault" fontWeight="$bold">
                            Dimber
                        </Text>
                        .
                    </Text>

                    <Text textAlign="center" size="md" lineHeight="$md">
                        Gostaria de continuar e completar o{" "}
                        <Text fontWeight="$bold" color="$textDark900">
                            cadastro avançado
                        </Text>
                        ?
                    </Text>

                    <Text
                        textAlign="center"
                        color="$textDark600"
                        size="sm"
                        lineHeight="$sm"
                    >
                        Cadastros completos facilitam na hora de se conectar.
                        Ideal na hora de receber e enviar mensagens.
                    </Text>
                </VStack>
            </VStack>
        </VStack>
    );
});

StepBasicFlowComplete.displayName = "StepBasicFlowComplete";
