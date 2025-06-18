import { VStack, Text, Box, ButtonText } from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import { CheckCircle, Shield, Award } from "lucide-react-native";
import { useRouter } from "expo-router";

interface ProfessionalWelcomeProps {
    userName: string;
    hasCompletedFaceValidation: boolean;
    onFinish: () => void;
}

export const ProfessionalWelcome = ({
    userName,
    hasCompletedFaceValidation,
    onFinish,
}: ProfessionalWelcomeProps) => {
    const handleContinue = () => {
        onFinish();
    };

    return (
        <VStack gap="$6" py="$8" alignItems="center">
            <VStack alignItems="center" gap="$4">
                <Box
                    bg="$green100"
                    borderRadius="$full"
                    p="$4"
                    alignItems="center"
                    justifyContent="center"
                >
                    <CheckCircle size={48} color="#10B981" />
                </Box>

                <VStack alignItems="center" gap="$2">
                    <Text
                        fontSize="$2xl"
                        fontWeight="$bold"
                        textAlign="center"
                        color="$gray900"
                    >
                        Bem-vindo, {userName.split(" ")[0]}! 🎉
                    </Text>
                    <Text fontSize="$lg" textAlign="center" color="$gray600">
                        Sua conta profissional foi criada com sucesso
                    </Text>
                </VStack>
            </VStack>

            <VStack gap="$4" w="$full">
                <Box
                    borderRadius="$2xl"
                    borderWidth="$1"
                    borderColor="$green200"
                    bg="$green50"
                    p="$4"
                >
                    <VStack gap="$3">
                        <VStack gap="$2">
                            <VStack alignItems="center" gap="$2">
                                <Shield size={20} color="#10B981" />
                                <Text
                                    fontSize="$md"
                                    fontWeight="$semibold"
                                    color="$green800"
                                >
                                    Verificação de Identidade
                                </Text>
                            </VStack>
                            <Text fontSize="$sm" color="$green700">
                                {hasCompletedFaceValidation
                                    ? "✅ Validação facial concluída com sucesso"
                                    : "⚠️ Validação facial pode ser feita posteriormente nas configurações"}
                            </Text>
                        </VStack>

                        <VStack gap="$2">
                            <VStack alignItems="center" gap="$2">
                                <Award size={20} color="#10B981" />
                                <Text
                                    fontSize="$md"
                                    fontWeight="$semibold"
                                    color="$green800"
                                >
                                    Benefícios da Conta Profissional
                                </Text>
                            </VStack>
                            <VStack gap="$1">
                                <Text fontSize="$sm" color="$green700">
                                    • Selo de verificação profissional
                                </Text>
                                <Text fontSize="$sm" color="$green700">
                                    • Maior visibilidade nos resultados
                                </Text>
                                <Text fontSize="$sm" color="$green700">
                                    • Ferramentas avançadas de negócio
                                </Text>
                                <Text fontSize="$sm" color="$green700">
                                    • Suporte prioritário
                                </Text>
                            </VStack>
                        </VStack>
                    </VStack>
                </Box>

                {!hasCompletedFaceValidation && (
                    <Box
                        borderRadius="$xl"
                        borderWidth="$1"
                        borderColor="$amber200"
                        bg="$amber50"
                        p="$4"
                    >
                        <VStack gap="$2">
                            <Text
                                fontSize="$sm"
                                fontWeight="$medium"
                                color="$amber800"
                            >
                                💡 Dica Importante
                            </Text>
                            <Text fontSize="$sm" color="$amber700">
                                Complete a validação facial nas configurações
                                para obter o selo de verificação completo e
                                aumentar a confiança dos seus clientes.
                            </Text>
                        </VStack>
                    </Box>
                )}
            </VStack>

            <VStack gap="$3" w="$full" mt="$4">
                <Button onPress={handleContinue} size="lg">
                    <ButtonText>Começar a Usar o Dimber</ButtonText>
                </Button>

                <Text fontSize="$sm" textAlign="center" color="$gray500">
                    Você pode configurar sua conta nas configurações a qualquer
                    momento
                </Text>
            </VStack>
        </VStack>
    );
};
