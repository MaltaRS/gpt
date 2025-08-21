import { Heading, Paragraph } from "@/components/typography";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";
import { ButtonText, VStack } from "@/gluestackComponents";
import { useAuth } from "@/Context/AuthProvider";
import { useRouter } from "expo-router";

const AwaitingApprovalScreen = () => {
    const { signOut } = useAuth();
    const router = useRouter();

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
                    aguardar aqui, navegar como usuário pessoal ou sair da conta
                    e voltar mais tarde.
                </Paragraph>
                <VStack gap="$3" w="100%" mt="$4">
                    <Button onPress={() => router.replace("/(tabs)/explore")}>
                        <ButtonText>Continuar navegando</ButtonText>
                    </Button>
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
