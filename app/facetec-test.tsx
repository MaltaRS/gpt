import { ButtonText, Text, VStack } from "@/gluestackComponents";

import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import { Button } from "@/components/ui/Button";

import { useFaceTecActions } from "@/FaceTec/useFaceTecActions";

const FaceTecTestScreen = () => {
    const { isInitialized, isLoading, error, startLiveness, cancelFaceScan } =
        useFaceTecActions();

    return (
        <BaseContainer>
            <HeaderContainer title="FaceTec Test" />
            <VStack space="md" mt="$4">
                <Text fontSize="$lg" fontWeight="bold">
                    Status do SDK:
                </Text>
                <Text>Inicializado: {isInitialized ? "Sim" : "Não"}</Text>
                <Text>Carregando: {isLoading ? "Sim" : "Não"}</Text>
                {error && (
                    <Text color="$negative" fontSize="$sm">
                        Erro: {error}
                    </Text>
                )}

                <Button
                    onPress={startLiveness}
                    isDisabled={!isInitialized || isLoading}
                    mt="$4"
                >
                    <ButtonText>Iniciar Liveness</ButtonText>
                </Button>

                <Button
                    onPress={cancelFaceScan}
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
