import React, { useState, useEffect } from "react";
import { HStack, VStack, Text} from "@/gluestackComponents";

import {
    View,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Modal,
    FlatList,
    Pressable,
} from "react-native";

import { X, ChevronDown, SlidersHorizontal } from "lucide-react-native";

import { Colors } from "@/constants/Colors";

import {
    countries,
    categories,
    subcategories,
    ages,
    genders,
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

const FilterTabs: React.FC<FilterTabsProps> = ({ onFiltersChange }) => {
    const [filters, setFilters] = useState<FilterState>({
        country: "BR", // Brasil como padrão
        category: "",
        subcategory: "",
        age: "",
        gender: "",
    });

    const [modalVisible, setModalVisible] = useState(false);
    const [currentFilterType, setCurrentFilterType] =
        useState<keyof FilterState>("country");
    const [activeFiltersCount, setActiveFiltersCount] = useState(1); // Brasil já está ativo

    useEffect(() => {
        // Contar filtros ativos (excluindo valores vazios)
        const count = Object.values(filters).filter(
            (value) => value !== "",
        ).length;
        setActiveFiltersCount(count);
        onFiltersChange(filters, count);
    }, [filters, onFiltersChange]);

    const getFilterLabel = (type: keyof FilterState, value: string) => {
        switch (type) {
            case "country":
                return countries.find((c) => c.value === value)?.label || "";
            case "category":
                return categories.find((c) => c.value === value)?.label || "";
            case "subcategory":
                return (
                    subcategories[filters.category]?.find(
                        (s) => s.value === value,
                    )?.label || ""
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
                return categories;
            case "subcategory":
                return subcategories[filters.category] || [];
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
            const newFilters = { ...prev, [currentFilterType]: value };

            // Se mudou a categoria, limpar subcategoria
            if (currentFilterType === "category") {
                newFilters.subcategory = "";
            }

            return newFilters;
        });
        setModalVisible(false);
    };

    const removeFilter = (type: keyof FilterState) => {
        setFilters((prev) => {
            const newFilters = { ...prev, [type]: "" };

            // Se removeu categoria, também remover subcategoria
            if (type === "category") {
                newFilters.subcategory = "";
            }

            return newFilters;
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
                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={(e) => {
                                e.stopPropagation();
                                removeFilter(type);
                            }}
                        >
                            <X size={14} color={Colors.primaryDefault} />
                        </TouchableOpacity>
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
                {renderFilterTab("country", "País")}
                {renderFilterTab("category", "Categoria")}
                {filters.category &&
                    renderFilterTab("subcategory", "Subcategoria")}
                {renderFilterTab("age", "Idade")}
                {renderFilterTab("gender", "Sexo")}
            </ScrollView>

            <HStack 
                w="100%"
                justifyContent="space-between"
                alignItems="center"
            >
                <View style={styles.headerLeft}>
                    <SlidersHorizontal marginRight={8}  size={18} color={Colors.gray600}  />
                    {activeFiltersCount > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>
                                {activeFiltersCount}
                            </Text>
                        </View>
                    )}
                    <Text fontSize="$md" fontFamily="$Inter_600SemiBold" color="$gray700">Filtros</Text>
                </View>
            </HStack>

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Selecionar{" "}
                                {currentFilterType === "country"
                                    ? "País"
                                    : currentFilterType === "category"
                                      ? "Categoria"
                                      : currentFilterType === "subcategory"
                                        ? "Subcategoria"
                                        : currentFilterType === "age"
                                          ? "Idade"
                                          : "Sexo"}
                            </Text>
                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                            >
                                <X size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        <FlatList
                            data={getFilterOptions(currentFilterType)}
                            keyExtractor={(item) => item.value}
                            renderItem={({ item }) => (
                                <Pressable
                                    style={[
                                        styles.optionItem,
                                        filters[currentFilterType] ===
                                            item.value &&
                                            styles.optionItemSelected,
                                    ]}
                                    onPress={() => selectFilter(item.value)}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            filters[currentFilterType] ===
                                                item.value &&
                                                styles.optionTextSelected,
                                        ]}
                                    >
                                        {item.label}
                                    </Text>
                                </Pressable>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </VStack>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#fff",
        paddingVertical: 0,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 0,
        marginBottom: 12,
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
       
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        marginLeft: 8,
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
        marginRight: 12,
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

        marginRight: 6,
    },
    filterTabTextActive: {
        color: Colors.primaryDefault,
        fontWeight: "500",
    },
    removeButton: {
        padding: 2,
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
