import { TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Text, HStack, VStack, Box, Divider } from "@/gluestackComponents";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useToken } from "@gluestack-style/react";

const BalanceCard = ({
  amount,
  status,
  description,
  onPress,
}: {
  amount: string;
  status: string;
  description: string;
  onPress: () => void;
}) => {
  const getStatusColor = (status: string) => {
    const [text700, background100] = useToken("colors", ["text700", "background100"]);
    const lowerStatus = status.toLowerCase();
    if (lowerStatus === "disponível") return Colors.green500;
    if (lowerStatus === "vinculado") return Colors.yellow600;
    if (lowerStatus === "bloqueado") return Colors.red600;
    if (lowerStatus === "aguardando") return Colors.orange500;
    return Colors.gray500;
  };

  const getStatusIcon = (status: string) => {
    const lowerStatus = status.toLowerCase();
    if (lowerStatus === "disponível") return "checkmark-circle-outline";
    if (lowerStatus === "vinculado") return "time-outline";
    if (lowerStatus === "bloqueado") return "close-circle-outline";
    if (lowerStatus === "aguardando") return "hourglass-outline";
    return "alert-circle-outline";
  };

  return (
    <VStack>
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <Box
          backgroundColor="$backgroundCard"
          borderRadius="$lg"
          padding="$4"
          marginBottom="$4"
          shadowColor="#f8f8f8"
          elevation={0.1}
          shadowRadius={3}
        >
          <VStack space="xs">
            <Text
              size="lg"
              fontFamily="$Inter_700Bold"
              color="$gray800"
              lineHeight="xl"
            >
              {amount}
            </Text>

            <HStack alignItems="center" space="sm">
              <Ionicons
                name={getStatusIcon(status)}
                size={16}
                color={getStatusColor(status)}
              />
              <Text
                size="sm"
                color={getStatusColor(status)}
                fontFamily="$Inter_500Medium"
                lineHeight="$sm"
              >
                {status}
              </Text>
            </HStack>

            <Text
              size="xs"
              color="$gray500"
              fontFamily="$Inter_400Regular"
              lineHeight="$sm"
            >
              {description}
            </Text>
          </VStack>
        </Box>
      </TouchableOpacity>
      <Divider my="$2" />
    </VStack>
  );
};

export default function TotalBalanceScreen() {
  const router = useRouter();

  const handlePress = () => {
    router.push("/historicbalance");
  };

  return (
    <BaseContainer>
      <HeaderContainer title="Saldos" />

      <VStack space="lg" mt="$6">
        <Text
          size="md"
          fontFamily="$Inter_700Bold"
          color="$gray800"
          lineHeight="$lg"
          letterSpacing={0.5}
        >
          Quanto você quer sacar?
        </Text>

        <BalanceCard
          amount="R$ 1.400,00"
          status="Disponível"
          description="O valor total já foi liberado e está pronto para ser utilizado."
          onPress={handlePress}
        />

        <BalanceCard
          amount="R$ 800,00"
          status="Vinculado"
          description="Aguardando liberação. Este valor estará disponível em breve."
          onPress={handlePress}
        />

        <BalanceCard
          amount="R$ 300,00"
          status="Bloqueado"
          description="Valor retido devido a análise ou pendências."
          onPress={handlePress}
        />

        <BalanceCard
          amount="R$ 500,00"
          status="Aguardando"
          description="Pagamento em processamento. Aguarde confirmação."
          onPress={handlePress}
        />
      </VStack>
    </BaseContainer>
  );
}
