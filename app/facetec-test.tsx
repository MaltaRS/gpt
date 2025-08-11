import { ButtonText, Text, VStack, Spinner } from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";

import { useFaceTecActions } from "@/FaceTec/useFaceTecActions";
import { useState } from "react";

const FaceTecTestScreen = () => {
    const {
        isInitialized,
        isLoading,
        error,
        startEnrollment,
        startVerification,
        cancelFaceScan,
    } = useFaceTecActions();
    const [status, setStatus] = useState<{
        message: string;
        isError: boolean;
    } | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleEnroll = () => {
        setStatus(null);
        setIsProcessing(true);
        startEnrollment(({ success, error }) => {
            setIsProcessing(false);
            if (success) {
                setStatus({
                    message: "Enrollment bem-sucedido!",
                    isError: false,
                });
            } else {
                setStatus({
                    message: `Erro no enrollment: ${error}`,
                    isError: true,
                });
            }
        });
    };

    const handleVerification = () => {
        setStatus(null);
        setIsProcessing(true);
        startVerification(({ success, verified, error }) => {
            setIsProcessing(false);
            if (success && verified) {
                setStatus({
                    message: "Verificação bem-sucedida!",
                    isError: false,
                });
            } else {
                setStatus({
                    message: `Erro na verificação: ${
                        error || "A face não corresponde."
                    }`,
                    isError: true,
                });
            }
        });
    };

    return (
        <BaseContainer>
            <HeaderContainer title="FaceTec Test" />
            <VStack space="md" mt="$4" alignItems="center">
                <Text fontSize="$lg" fontWeight="bold">
                    Status do SDK:
                </Text>
                <Text>Inicializado: {isInitialized ? "Sim" : "Não"}</Text>
                <Text>Carregando: {isLoading ? "Sim" : "Não"}</Text>
                {error && (
                    <Text color="$red600" fontSize="$sm">
                        Erro: {error}
                    </Text>
                )}

                {isProcessing && <Spinner size="large" mt="$4" />}

                {status && (
                    <Text
                        color={status.isError ? "$red600" : "$green600"}
                        fontSize="$sm"
                        mt="$2"
                        fontWeight="bold"
                    >
                        {status.message}
                    </Text>
                )}

                <Button
                    onPress={handleEnroll}
                    isDisabled={!isInitialized || isLoading || isProcessing}
                    mt="$4"
                >
                    <ButtonText>Fazer Enrollment</ButtonText>
                </Button>

                <Button
                    onPress={handleVerification}
                    isDisabled={!isInitialized || isLoading || isProcessing}
                    mt="$2"
                >
                    <ButtonText>Verificar</ButtonText>
                </Button>

                <Button
                    onPress={() => {
                        cancelFaceScan();
                        setIsProcessing(false);
                    }}
                    isDisabled={!isInitialized || isLoading}
                    variant="outline"
                    mt="$2"
                >
                    <ButtonText>Cancelar Scan</ButtonText>
                </Button>
            </VStack>
        </BaseContainer>
    );
};

export default FaceTecTestScreen;
