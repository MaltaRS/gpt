import React from "react";
import { TouchableOpacity } from "react-native";
import { Text, VStack, Box } from "@/gluestackComponents";
import { Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

interface EmptyTransactionsProps {
    title?: string;
    description?: string;
    showClearFilters?: boolean;
    onClearFilters?: () => void;
}

export const EmptyTransactions = ({
    title = "Nenhuma transação encontrada",
    description = "Não encontramos transações com os filtros selecionados",
    showClearFilters = false,
    onClearFilters,
}: EmptyTransactionsProps) => {
    return (
        <VStack
            alignItems="center"
            justifyContent="center"
            flex={1}
            mt="$48"
            gap="$4"
        >
            <Box
                width={56}
                height={56}
                borderRadius={40}
                backgroundColor="$gray100"
                alignItems="center"
                justifyContent="center"
            >
                <Feather name="inbox" size={28} color={Colors.gray900} />
            </Box>
            <VStack alignItems="center" gap="$2">
                <Text
                    size="md"
                    fontFamily="$Inter_600SemiBold"
                    textAlign="center"
                    color="$gray500"
                >
                    {title}
                </Text>
                {description && (
                    <Text
                        size="sm"
                        textAlign="center"
                        color="$gray500"
                        maxWidth={250}
                        fontFamily="$Inter_400Regular"
                    >
                        {description}
                    </Text>
                )}
            </VStack>
            {showClearFilters && onClearFilters && (
                <TouchableOpacity
                    onPress={onClearFilters}
                    style={{
                        paddingVertical: 4,
                        paddingHorizontal: 12,
                        borderRadius: 20,
                        borderWidth: 1,
                        borderColor: Colors.primaryDefault,
                        marginTop: 16,
                    }}
                >
                    <Text
                        color="$primaryDefault"
                        fontFamily="$Inter_500Medium"
                        size="sm"
                    >
                        Limpar filtros
                    </Text>
                </TouchableOpacity>
            )}
        </VStack>
    );
};
