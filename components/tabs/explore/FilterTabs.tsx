import React, { useState, useEffect } from "react";
import { HStack, VStack, Text, Icon as GSIcon } from "@/gluestackComponents";
import {
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  GestureResponderEvent,
} from "react-native";

import { Title, TabText } from "@/components/typography";
import { X, ChevronDown, SlidersHorizontal } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useToken } from "@/gluestackComponents";

import FrancaLogo from "@/assets/icons/franca.svg";
import BrasilLogo from "@/assets/icons/brasil.svg";
import MexicoLogo from "@/assets/icons/mexico.svg";
import ItaliaLogo from "@/assets/icons/italia.svg";
import EuaLogo from "@/assets/icons/eua.svg";
import PortugalLogo from "@/assets/icons/portugal.svg";
import SpanhaLogo from "@/assets/icons/spanha.svg";

import { fetchCategories } from "@/connection/category/CategoryConnection";
import { countries, ages, genders } from "@/components/tabs/explore/simulatedData";

export interface FilterState {
  country: string;
  category: string;
  subcategory: string;
  age: string;
  gender: string;
}

interface FilterTabsProps {
  onFiltersChange: (filters: FilterState, activeCount: number) => void;
}

// Componente para exibir a bandeira do país como uma bola (theme-aware)
const CountryFlagBall: React.FC<{ countryCode: string; onPress: () => void }> = ({
  countryCode,
  onPress,
}) => {
  const bgMuted = useToken("colors", "background50");
  const border200 = useToken("colors", "border200");
  const shadow = useToken("colors", "background100");

  const countryFlags: { [key: string]: React.ReactNode } = {
    BR: <BrasilLogo width={28} height={28} />,
    US: <EuaLogo width={28} height={28} />,
    FR: <FrancaLogo width={28} height={28} />,
    ES: <SpanhaLogo width={28} height={28} />,
    IT: <ItaliaLogo width={28} height={28} />,
    MX: <MexicoLogo width={28} height={28} />,
    PT: <PortugalLogo width={28} height={28} />,
  };

  const flag = countryFlags[countryCode] || "🌍";

  return (
    <TouchableOpacity
      style={[
        styles.countryFlagBall,
        { backgroundColor: bgMuted, borderColor: "$gray200", shadowColor: shadow },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={styles.flagEmoji}>{flag}</Text>
    </TouchableOpacity>
  );
};

const FilterTabs: React.FC<FilterTabsProps> = ({ onFiltersChange }) => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<FilterState>({
    country: "BR",
    category: "",
    subcategory: "",
    age: "",
    gender: "",
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [currentFilterType, setCurrentFilterType] =
    useState<keyof FilterState>("country");
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  const { data: categoriesData, isLoading: isLoadingCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  // tokens (hex) pra usar em estilos RN onde precisar
  const chipBg = useToken("colors", "backgroundMuted");
  const chipBorder = useToken("colors", "border200");
  const chipActiveBg = useToken("colors", "primaryLight");
  const primary = useToken("colors", "primaryDefault");
  const text900 = useToken("colors", "text900");
  const text400 = useToken("colors", "text400");
  const text700 = useToken("colors", "text700");
  const border300 = useToken("colors", "border300");
  const border200 = useToken("colors", "border200");
  const bg0 = useToken("colors", "background0");

  useEffect(() => {
    // Excluir o país da contagem de filtros ativos
    const count = Object.entries(filters).filter(
      ([key, value]) => key !== "country" && value !== ""
    ).length;
    setActiveFiltersCount(count);
    onFiltersChange(filters, count);
  }, [filters]);

  const clearFilters = () => {
    setFilters((prev) => ({
      ...prev,
      category: "",
      subcategory: "",
      age: "",
      gender: "",
    }));
  };

  const getFilterLabel = (type: keyof FilterState, value: string) => {
    switch (type) {
      case "country":
        return countries.find((c) => c.value === value)?.label || "";
      case "category":
        return categoriesData?.find((c) => c.name === value)?.name || "";
      case "subcategory":
        const selectedCategory = categoriesData?.find((c) => c.name === filters.category);
        return selectedCategory?.subcategories.find((s) => s.name === value)?.name || "";
      case "age":
        return ages.find((a) => a.value === value)?.label || "";
      case "gender":
        return genders.find((g) => g.value === value)?.label || "";
      default:
        return "";
    }
  };

  const getFilterOptions = (type: keyof FilterState) => {
    switch (type) {
      case "country":
        return countries;
      case "category":
        return categoriesData?.map((cat) => ({ label: cat.name, value: cat.name })) || [];
      case "subcategory":
        const selectedCategory = categoriesData?.find((c) => c.name === filters.category);
        return (
          selectedCategory?.subcategories.map((sub) => ({ label: sub.name, value: sub.name })) ||
          []
        );
      case "age":
        return ages;
      case "gender":
        return genders;
      default:
        return [];
    }
  };

  const openFilterModal = (type: keyof FilterState) => {
    setCurrentFilterType(type);
    setModalVisible(true);
  };

  const selectFilter = (value: string) => {
    setFilters((prev) => {
      const updated = { ...prev, [currentFilterType]: value };
      if (currentFilterType === "category") updated.subcategory = "";
      return updated;
    });
    setModalVisible(false);
  };

  const removeFilter = (type: keyof FilterState, e?: GestureResponderEvent) => {
    e?.stopPropagation?.();
    setFilters((prev) => {
      const updated = { ...prev, [type]: "" };
      if (type === "category") updated.subcategory = "";
      return updated;
    });
  };

  const renderFilterTab = (type: keyof FilterState, placeholder: string) => {
    const value = filters[type];
    const label = value ? getFilterLabel(type, value) : placeholder;
    const hasValue = value !== "";

    return (
      <TouchableOpacity
        key={type}
        style={[
          styles.filterTab,
          { backgroundColor: chipBg, borderColor: chipBorder },
          hasValue && [styles.filterTabActive, { backgroundColor: chipActiveBg, borderColor: primary }],
        ]}
        onPress={() => openFilterModal(type)}
        activeOpacity={0.85}
      >
        <View style={styles.filterTabContent}>
          <TabText
            style={[
              styles.filterTabText,
              hasValue && { color: primary, fontWeight: "500" },
            ]}
          >
            {label}
          </TabText>

          {hasValue ? (
            <Pressable style={styles.removeButton} onPress={(e) => removeFilter(type, e)} hitSlop={10}>
              <GSIcon as={X} size="xs" color="$primaryDefault" />
            </Pressable>
          ) : (
            <GSIcon as={ChevronDown} size="xs" color="$text700" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <VStack gap="$4" mb="-$1">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <CountryFlagBall countryCode={filters.country} onPress={() => openFilterModal("country")} />

        {!isLoadingCategories && renderFilterTab("category", t("common.category"))}
        {!isLoadingCategories && filters.category && renderFilterTab("subcategory", t("common.subcategory"))}
        {renderFilterTab("age", t("common.age"))}
        {renderFilterTab("gender", t("common.gender"))}
      </ScrollView>

      <HStack w="100%" alignItems="center">
        <View style={{ flex: 1 }}>
          {activeFiltersCount > 0 ? (
            <View style={styles.headerLeft}>
              <GSIcon as={SlidersHorizontal} size="xs" color="$text500" style={{ marginRight: 8 }} />
              <View style={[styles.badge, { backgroundColor: primary }]}>
                <Text color="$white" fontSize={10} fontWeight="$bold">
                  {activeFiltersCount}
                </Text>
              </View>
              <TouchableOpacity onPress={clearFilters} style={styles.clearButton} activeOpacity={0.8}>
                <Text size="md" fontFamily="$Inter_500Medium" color="$primaryDefault">
                  {t("common.clearFilters")}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.headerRight}>
              <Title>{t("explorer.title")}</Title>
            </View>
          )}
        </View>
      </HStack>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <VStack flex={1} backgroundColor="rgba(0, 0, 0, 0.5)" justifyContent="flex-end">
          <VStack backgroundColor="$background0" paddingTop={20} borderTopLeftRadius={20} borderTopRightRadius={20} maxHeight="70%">
            <VStack
              style={styles.modalHeader}
              flexDirection="row"
              alignItems="center"
              justifyContent="space-between"
              paddingHorizontal={20}
              paddingBottom={20}
              borderBottomWidth={1}
              // usa token em vez de #hex
              borderBottomColor="$border300"
            >
              <Text color="$text900" size="md" fontFamily="$Inter_600SemiBold">
                {t("common.select")}{" "}
                {t(
                  currentFilterType === "country"
                    ? "common.country"
                    : currentFilterType === "category"
                    ? "common.category"
                    : currentFilterType === "subcategory"
                    ? "common.subcategory"
                    : currentFilterType === "age"
                    ? "common.age"
                    : "common.gender"
                )}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} activeOpacity={0.8}>
                <GSIcon as={X} size="md" color="$text900" />
              </TouchableOpacity>
            </VStack>

            {isLoadingCategories &&
            (currentFilterType === "category" || currentFilterType === "subcategory") ? (
              <VStack alignItems="center" justifyContent="center" py="$8">
                <Text color="$text500">{t("common.loading")}</Text>
              </VStack>
            ) : (
              <FlatList
                data={getFilterOptions(currentFilterType)}
                keyExtractor={(item) => item.value}
                renderItem={({ item }: { item: any }) => {
                  const isCountryFilter = currentFilterType === "country" && item.flagComponent;
                  const selected = filters[currentFilterType] === item.value;

                  return (
                    <Pressable
                      style={[
                        styles.optionItem,
                        { borderBottomColor: border200, backgroundColor: bg0 },
                        selected && [styles.optionItemSelected, { backgroundColor: chipActiveBg }],
                      ]}
                      onPress={() => selectFilter(item.value)}
                    >
                      <HStack alignItems="center" gap="$4">
                        {isCountryFilter && <View>{item.flagComponent}</View>}
                        <Text
                          style={[styles.optionText, selected && { color: primary, fontWeight: "500" }]}
                        >
                          {item.label}
                        </Text>
                      </HStack>
                    </Pressable>
                  );
                }}
              />
            )}
          </VStack>
        </VStack>
      </Modal>
    </VStack>
  );
};

const styles = StyleSheet.create({
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  badge: {
    borderRadius: 12,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -16,
    marginTop: -8,
  },
  scrollView: {
    paddingLeft: 0,
  },
  scrollContent: {
    paddingRight: 16,
  },
  filterTab: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderWidth: 0.5,
  },
  filterTabActive: {},
  filterTabContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterTabText: {
    marginRight: 4,
  },
  removeButton: {
    padding: 2,
  },
  clearButton: {
    paddingHorizontal: 4,
    marginLeft: 2,
  },
  countryFlagBall: {
    width: 28,
    height: 28,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  flagEmoji: {
    fontSize: 15,
  },
  modalHeader: {
    // cores/bordas foram passadas via tokens no JSX
  },
  optionItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  optionItemSelected: {},
  optionText: {
    fontSize: 16,
  },
});

export default FilterTabs;
