import React, { useState, useEffect } from "react";
import { HStack, VStack, Text } from "@/gluestackComponents";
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
import { X, ChevronDown, SlidersHorizontal } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Colors } from "@/constants/Colors";
import { useQuery } from "@tanstack/react-query";
import FrancaLogo from "@/assets/icons/franca.svg";
import BrasilLogo from "@/assets/icons/brasil.svg";
import MexicoLogo from "@/assets/icons/mexico.svg";
import ItaliaLogo from "@/assets/icons/italia.svg";
import EuaLogo from "@/assets/icons/eua.svg";
import PortugalLogo from "@/assets/icons/portugal.svg";
import SpanhaLogo from "@/assets/icons/spanha.svg";

import {
    fetchCategories,
    Category,
    Subcategory,
} from "@/connection/category/CategoryConnection";
import {
    countries,
    ages,
    genders,
    categories,
    subcategories,
} from "@/components/tabs/explore/simulatedData";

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

// Componente para exibir a bandeira do país como uma bola
const CountryFlagBall: React.FC<{
    countryCode: string;
    onPress: () => void;
}> = ({ countryCode, onPress }) => {
    const countryFlags: { [key: React.ReactNode]: React.ReactNode } = {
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
            style={styles.countryFlagBall}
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

    useEffect(() => {
        // Excluir o país da contagem de filtros ativos
        const count = Object.entries(filters).filter(
            ([key, value]) => key !== "country" && value !== "",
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
                return (
                    categoriesData?.find((c) => c.name === value)?.name || ""
                );
            case "subcategory":
                const selectedCategory = categoriesData?.find(
                    (c) => c.name === filters.category,
                );
                return (
                    selectedCategory?.subcategories.find(
                        (s) => s.name === value,
                    )?.name || ""
                );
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
                return (
                    categoriesData?.map((cat) => ({
                        label: cat.name,
                        value: cat.name,
                    })) || []
                );
            case "subcategory":
                const selectedCategory = categoriesData?.find(
                    (c) => c.name === filters.category,
                );
                return (
                    selectedCategory?.subcategories.map((sub) => ({
                        label: sub.name,
                        value: sub.name,
                    })) || []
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
            if (currentFilterType === "category") {
                updated.subcategory = "";
            }
            return updated;
        });
        setModalVisible(false);
    };

    // Atenção ao uso correto de stopPropagation com Pressable!
    const removeFilter = (
        type: keyof FilterState,
        e?: GestureResponderEvent,
    ) => {
        e?.stopPropagation?.();
        setFilters((prev) => {
            const updated = { ...prev, [type]: "" };
            if (type === "category") {
                updated.subcategory = "";
            }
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
                style={[styles.filterTab, hasValue && styles.filterTabActive]}
                onPress={() => openFilterModal(type)}
                activeOpacity={0.85}
            >
                <View style={styles.filterTabContent}>
                    <Text
                        fontSize="$xs"
                        color="$gray400"
                        style={[
                            styles.filterTabText,
                            hasValue && styles.filterTabTextActive,
                        ]}
                    >
                        {label}
                    </Text>
                    {hasValue ? (
                        <Pressable
                            style={styles.removeButton}
                            onPress={(e) => removeFilter(type, e)}
                            hitSlop={10}
                        >
                            <X size={14} color={Colors.primaryDefault} />
                        </Pressable>
                    ) : (
                        <ChevronDown size={16} color={Colors.gray400} />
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
                <CountryFlagBall
                    countryCode={filters.country}
                    onPress={() => openFilterModal("country")}
                />

                {/* Renderizar os outros filtros normalmente */}
                {!isLoadingCategories &&
                    renderFilterTab("category", t("Categoria"))}
                {!isLoadingCategories &&
                    filters.category &&
                    renderFilterTab("subcategory", t("Subcategoria"))}
                {renderFilterTab("age", t("Idade"))}
                {renderFilterTab("gender", t("Sexo"))}
            </ScrollView>

            <HStack w="100%" alignItems="center">
                <View style={{ flex: 1 }}>
                    {activeFiltersCount > 0 ? (
                        <View style={styles.headerLeft}>
                            <SlidersHorizontal
                                style={{ marginRight: 8 }}
                                size={18}
                                color={Colors.gray600}
                            />
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>
                                    {activeFiltersCount}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={clearFilters}
                                style={styles.clearButton}
                                activeOpacity={0.8}
                            >
                                <Text
                                    fontSize="$md"
                                    fontFamily="$Inter_600SemiBold"
                                    color="$primaryDefault"
                                >
                                    {t("Limpar filtros")}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.headerRight}>
                            <Text
                                fontFamily="$Inter_700Bold"
                                fontSize="$lg"
                                color="$gray800"
                                lineHeight={18}
                                letterSpacing={0.2}
                            >
                                {t("Explore Dimber")}
                            </Text>
                        </View>
                    )}
                </View>
            </HStack>

            <Modal
                            visible={modalVisible}
                            transparent
                            animationType="slide"
                            onRequestClose={() => setModalVisible(false)}
                        >
                 
                            <VStack flex={1} backgroundColor="rgba(0, 0, 0, 0.5)" justifyContent="flex-end" >
                                <VStack 
                                  backgroundColor="white" 
                                  paddingTop={20} 
                                  borderTopLeftRadius={20} 
                                  borderTopRightRadius={20} 
                                  maxHeight="70%" 
                                  >
                                    <VStack style={styles.modalHeader} 
                                        flexDirection="row"
                                        alignItems="center"
                                        justifyContent="space-between"
                                        paddingHorizontal={20}
                                        paddingBottom={20}
                                        borderBottomWidth={1}
                                        borderBottomColor="#e0e0e0"
            
                                          >
                                        <Text color="$gray800" size="md" fontFamily="$Inter_600SemiBold" >
                                            {t("Selecionar")}{" "}
                                            {t(
                                                currentFilterType === "country"
                                                    ? "País"
                                                    : currentFilterType === "category"
                                                      ? "Categoria"
                                                      : currentFilterType === "subcategory"
                                                        ? "Subcategoria"
                                                        : currentFilterType === "age"
                                                          ? "Idade"
                                                          : "Sexo",
                                            )}
                                        </Text>
                                        <TouchableOpacity
                                            onPress={() => setModalVisible(false)}
                                            activeOpacity={0.8}
                                        >
                                            <X size={24} color="#333" />
                                        </TouchableOpacity>
                                    </VStack>
                                    {isLoadingCategories &&
                                    (currentFilterType === "category" ||
                                        currentFilterType === "subcategory") ? (
                                        <VStack
                                            alignItems="center"
                                            justifyContent="center"
                                            py="$8"
                                        >
                                            <Text color="$gray500">Carregando...</Text>
                                        </VStack>
                                    ) : (
                                        <FlatList
                                            data={getFilterOptions(currentFilterType)}
                                            keyExtractor={(item) => item.value}
                                            renderItem={({ item }) => {
                                                // Verifica se o filtro atual é de país e se o item tem a propriedade da bandeira
                                                const isCountryFilter = currentFilterType === "country" && item.flagComponent;
                                        
                                                return (
                                                    <Pressable
                                                        style={[
                                                            styles.optionItem,
                                                            filters[currentFilterType] === item.value && styles.optionItemSelected,
                                                        ]}
                                                        onPress={() => selectFilter(item.value)}
                                                    >
                                                        {/* Container para alinhar bandeira e texto */}
                                                        <HStack alignItems="center" gap="$4">
                                                            {isCountryFilter && (
                                                                <View style={styles.flagContainer}>
                                                                    {item.flagComponent}
                                                                </View>
                                                            )}
                                                            <Text
                                                                style={[
                                                                    styles.optionText,
                                                                    filters[currentFilterType] === item.value && styles.optionTextSelected,
                                                                ]}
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
        marginTop: 4.5,
    },
    badge: {
        backgroundColor: Colors.primaryDefault,
        borderRadius: 12,
        minWidth: 16,
        height: 16,
        alignItems: "center",
        justifyContent: "center",
        marginLeft: -16,
        marginTop: -8,
    },
    badgeText: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "600",
    },
    scrollView: {
        paddingLeft: 0,
    },
    scrollContent: {
        paddingRight: 16,
    },
    filterTab: {
        backgroundColor: Colors.gray100,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        marginRight: 8,
        borderWidth: 0.5,
        borderColor: Colors.gray200,
    },
    filterTabActive: {
        backgroundColor: "#00a8ff10",
        borderColor: Colors.primaryDefault,
    },
    filterTabContent: {
        flexDirection: "row",
        alignItems: "center",
    },
    filterTabText: {
        marginRight: 4,
    },
    filterTabTextActive: {
        color: Colors.primaryDefault,
        fontWeight: "500",
    },
    removeButton: {
        padding: 2,
    },
    clearButton: {
        paddingHorizontal: 4,
        marginLeft: 2,
    },
    // Novos estilos para a bola da bandeira
    countryFlagBall: {
        width: 28,
        height: 28,
        borderRadius: 15,
        backgroundColor: Colors.gray50,
        borderColor: Colors.gray200,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
        shadowColor: "#f5f5f5",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    flagEmoji: {
        fontSize: 15,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: "70%",
        paddingTop: 20,
    },
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#333",
    },
    optionItem: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    optionItemSelected: {
        backgroundColor: "#e3f2fd",
    },
    optionText: {
        fontSize: 16,
        color: "#333",
    },
    optionTextSelected: {
        color: "#007AFF",
        fontWeight: "500",
    },
});

export default FilterTabs;