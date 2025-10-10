import React from "react";
import { TouchableOpacity } from "react-native";
import {Text, VStack, Box, useToken} from "@/gluestackComponents";
import { Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { useTranslation } from "react-i18next";

interface EmptyTransactionsProps {
  title?: string;
  description?: string;
  showClearFilters?: boolean;
  onClearFilters?: () => void;
  titleKey?: string;
  descriptionKey?: string;
  clearFiltersKey?: string;
}

export const EmptyTransactions = ({
  title,
  description,
  showClearFilters = false,
  onClearFilters,
  titleKey = "alerts.emptyTransactions.title",
  descriptionKey = "alerts.emptyTransactions.description",
  clearFiltersKey = "alerts.actions.clearFilters",
}: EmptyTransactionsProps) => {
  const { t } = useTranslation();

  const resolvedTitle = title ?? t(titleKey);
  const resolvedDescription = description ?? t(descriptionKey);
  const resolvedClear = t(clearFiltersKey);

  return (
    <VStack
      alignItems="center"
      justifyContent="center"
      flex={1}
      mt="$0"
      gap="$4"
    >
      <Box
        bg="$gray100"
        borderRadius="$full"
        p="$4"
        mb="$2"
        alignItems="center"
        justifyContent="center"
        elevation={0}
      >
        <Feather name="inbox" size={28} color={Colors.gray400} />
      </Box>

      <VStack alignItems="center" gap="$2">
        <Text
          size="md"
          fontFamily="$Inter_600SemiBold"
          textAlign="center"
          color="$gray400"
        >
          {resolvedTitle}
        </Text>

        {resolvedDescription && (
          <Text
            size="sm"
            textAlign="center"
            color="$gray400"
            maxWidth={250}
            fontFamily="$Inter_400Regular"
          >
            {resolvedDescription}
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
            {resolvedClear}
          </Text>
        </TouchableOpacity>
      )}
    </VStack>
  );
};
