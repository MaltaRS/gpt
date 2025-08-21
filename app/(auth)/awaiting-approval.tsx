import { Heading, Paragraph } from "@/components/typography";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";
import { ButtonText, VStack } from "@/gluestackComponents";
import { useAuth } from "@/Context/AuthProvider";

const AwaitingApprovalScreen = () => {
    const { signOut } = useAuth();

    return (
        <BaseContainer px="$4" py="$6">
            <VStack
                gap="$4"
                flex={1}
                alignItems="center"
                justifyContent="center"
            >
                <Heading level={1} textAlign="center">
                    Seu cadastro profissional está em análise
                </Heading>
                <Paragraph textAlign="center">
                    Em breve um administrador revisará seu cadastro. Você pode
                    aguardar aqui ou sair da conta e voltar mais tarde.
                </Paragraph>
                <VStack gap="$3" w="100%" mt="$4">
                    <Button
                        variant="outline"
                        bgColor="$white"
                        onPress={signOut}
                    >
                        <ButtonText>Sair da conta</ButtonText>
                    </Button>
                </VStack>
            </VStack>
        </BaseContainer>
    );
};

export default AwaitingApprovalScreen;
