import React from "react";
import { TouchableOpacity } from "react-native";
import {Text, VStack, Box, useToken} from "@/gluestackComponents";
import { Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { useTranslation } from "react-i18next";

interface AlertMessageProps {
  title?: string;
  description?: string;
  showClearFilters?: boolean;
  onClearFilters?: () => void;
  icon?: React.ReactNode;
  clearFiltersLabel?: string;
  titleKey?: string;
  descriptionKey?: string;
  clearFiltersKey?: string;
}

export const AlertMessage = ({
  title,
  description,
  showClearFilters = false,
  onClearFilters,
  icon,
  clearFiltersLabel,
  titleKey = "alerts.emptyTransactions.title",
  descriptionKey = "alerts.emptyTransactions.description",
  clearFiltersKey = "alerts.actions.clearFilters",
}: AlertMessageProps) => {
  const { t } = useTranslation();

  const resolvedTitle = title ?? t(titleKey);
  const resolvedDescription = description ?? t(descriptionKey);
  const resolvedClear = clearFiltersLabel ?? t(clearFiltersKey);

  return (
    <VStack alignItems="center" justifyContent="center" flex={1} mt="$0" gap="$4">
      <Box
        width={56}
        height={56}
        borderRadius={40}
        backgroundColor="$gray100"
        alignItems="center"
        justifyContent="center"
      >
        {icon ?? <Feather name="inbox" size={28} color={Colors.gray400} />}
      </Box>

      <VStack alignItems="center" gap="$2">
        <Text
          size="md"
          fontFamily="$Inter_600SemiBold"
          textAlign="center"
          color="$gray400"
          accessibilityRole="header"
        >
          {resolvedTitle}
        </Text>

        {resolvedDescription ? (
          <Text
            size="sm"
            textAlign="center"
            color="$gray400"
            maxWidth={250}
            fontFamily="$Inter_400Regular"
          >
            {resolvedDescription}
          </Text>
        ) : null}
      </VStack>

      {showClearFilters && onClearFilters ? (
        <TouchableOpacity
          onPress={onClearFilters}
          accessibilityRole="button"
          accessibilityLabel={resolvedClear}
          style={{
            paddingVertical: 4,
            paddingHorizontal: 12,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: Colors.primaryDefault,
            marginTop: 16,
          }}
        >
          <Text color="$primaryDefault" fontFamily="$Inter_500Medium" size="sm">
            {resolvedClear}
          </Text>
        </TouchableOpacity>
      ) : null}
    </VStack>
  );
};
