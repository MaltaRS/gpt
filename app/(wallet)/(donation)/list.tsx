import { useState, useEffect, useCallback, useRef } from "react";
import { TouchableOpacity } from "react-native";
import { Colors } from "@/constants/Colors";
import { Caption, Heading, Tag, Label, ProfileName, Paragraph, Title} from "@/components/typography";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Feather from '@expo/vector-icons/Feather';
import { FilePlus2, FolderOpen } from "lucide-react-native";
import Entypo from '@expo/vector-icons/Entypo';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTranslation } from "react-i18next";

import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { HeaderSupportMenu } from "@/components/ui/HeaderSupportMenu";
import { GoBack } from "@/components/ui/GoBack";


import {
  Text,
  VStack,
  HStack,
  Image,
  InputSlot,
  Input,
  InputField,
  InputIcon,
  FlatList,
  Divider,
  Box,
  MenuItem,
  Pressable
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { CategoryTabs } from "@/components/tabs/explore/CategoryTabs";

import { Search, X } from "lucide-react-native";

import {
  getInstitutions,
  Institution,
  getTabs,
  Tabs,
  InstitutionSearchParams,
} from "@/connection/wallet/InstitutionConnection";

export default function ListInstitution() {
  const router = useRouter();
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Geral");
  const [allInstitutions, setAllInstitutions] = useState<Institution[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const searchTimeoutRef = useRef<NodeJS.Timeout>();
  const ITEMS_PER_PAGE = 20;

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [search]);

  // Reset when search or category changes
  useEffect(() => {
    setAllInstitutions([]);
    setCurrentPage(0);
    setHasMore(true);
    setIsLoadingMore(false);
  }, [debouncedSearch, selectedCategory]);

  // Build current query parameters
  const queryParams: InstitutionSearchParams = {
    offset: currentPage * ITEMS_PER_PAGE,
    limit: ITEMS_PER_PAGE,
    search: debouncedSearch || undefined,
    tags: selectedCategory === "Geral" ? undefined : [selectedCategory],
  };

  // Main query for institutions
  const {
    data: institutionsResponse,
    isLoading,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["institutions", queryParams],
    queryFn: () => getInstitutions(queryParams),
    enabled: hasMore || currentPage === 0,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Handle response data
  useEffect(() => {
    if (institutionsResponse?.data) {
      const newInstitutions = institutionsResponse.data;

      if (currentPage === 0) {
        setAllInstitutions(newInstitutions);
      } else {
        setAllInstitutions((prev) => [...prev, ...newInstitutions]);
      }

      setHasMore(institutionsResponse.pagination.hasMore);
      setTotalItems(institutionsResponse.pagination.total);
      setIsLoadingMore(false);
    }
  }, [institutionsResponse, currentPage]);

  // Tabs query
  const {
    data: tabs = [],
    isLoading: tabsLoading,
    error: tabsError,
  } = useQuery<Tabs[]>({
    queryKey: ["institution-tabs"],
    queryFn: getTabs,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Load more function for pagination
  const loadMore = useCallback(() => {
    if (hasMore && !isFetching && !isLoadingMore && allInstitutions.length > 0) {
      setIsLoadingMore(true);
      setCurrentPage((prev) => prev + 1);
    }
  }, [hasMore, isFetching, isLoadingMore, allInstitutions.length]);

  // Handle category change
  const handleCategoryChange = useCallback((newCategory: string) => {
    setSelectedCategory(newCategory); 
  }, []);

  const formatTagForDisplay = (tag: string): string => {
    switch (tag) {
      case "CHILDREN":
        return t("donations.categories.children");
      case "ANIMALS":
        return t("donations.categories.animals");
      case "EDUCATION":
        return t("donations.categories.education");
      case "HEALTH":
        return t("donations.categories.health");
      case "ENVIRONMENT":
        return t("donations.categories.environment");
      case "OTHER":
        return t("donations.categories.other");
      default:
        return tag.charAt(0) + tag.slice(1).toLowerCase();
    }
  };


  const ItemListProfile = ({ institution }: { institution: Institution }) => (
    <TouchableOpacity
      onPress={() =>
        router.push({
          pathname: "/(wallet)/(donation)/profile",
          params: { id: institution.id },
        })
      }
      style={{ width: "100%" }}
    >
      <VStack>
        <HStack width="100%" alignItems="center" gap="$3">
          <Image
            source={{ uri: institution.image }}
            alt={institution.name}
            style={{ marginLeft: 1, height: 72, width: 72, borderRadius: 10, shadowColor: "#000000", shadowOpacity: 0.15, shadowRadius: 2, elevation: 2 }}
          />

          <VStack
            flex={1}
            justifyContent="center"
            borderBottomWidth={0.8}
            borderBottomColor="$gray200"
            py="$2"
          >
            <HStack alignItems="center" gap="$1">
              <ProfileName numberOfLines={1} maxWidth={260}>
                {institution.name}
              </ProfileName>
              <MaterialIcons
                name="verified"
                size={12}
                color={Colors.primaryDefault}
              />
            </HStack>

            <Tag>
              {institution.tags.length > 0
                ? institution.tags.map((tag) => formatTagForDisplay(tag)).join(", ")
                : ""}
            </Tag>
            <Paragraph size="2xs" color="$gray500">
              {institution.city}
              {institution.state ? ` - ${institution.state}` : ""}
            </Paragraph>
          </VStack>
        </HStack>
      </VStack>
    </TouchableOpacity>
  );

  const LocalHeaderContainer = () => (
    <HStack justifyContent="space-between" alignItems="center">
      <GoBack onPress={() => router.back()} />
      <Text
        flex={1}
        textAlign="center"
        fontFamily="$Inter_500Medium"
        fontSize={16}
        color={Colors.gray800}
        lineHeight={24}
      >
        {t("donations.title")}
      </Text>


         <Pressable 
        onPress={() =>
          router.push({
            pathname: "/(config)/(app)/help",
            params: { category:  t("donations.title") },
          })
        }>
            <MaterialCommunityIcons name="help-circle-outline" size={22} color={Colors.gray800} />
              
          </Pressable>
      
    </HStack>
  );

  const InlineSkeletonCard = () => (
    <VStack mt="$2">
      <HStack width="100%" alignItems="center" gap="$3">
        <Box height={72} width={72} borderRadius={10} backgroundColor="$gray200" />
        <VStack flex={1} justifyContent="center" mt="$1" gap="$2">
          <Box height={16} width="70%" backgroundColor="$gray200" borderRadius="$sm" />
          <Box height={12} width="90%" backgroundColor="$gray200" borderRadius="$sm" />
          <Box height={12} width="50%" backgroundColor="$gray200" borderRadius="$sm" mb="$2" />
          <Divider />
        </VStack>
      </HStack>
    </VStack>
  );

  // Determine loading states
  const isInitialLoading = isLoading && allInstitutions.length === 0;
  const isChangingFilters = isFetching && currentPage === 0 && allInstitutions.length > 0;
  const showLoadMoreIndicator =
    isLoadingMore && allInstitutions.length > 0 && !isChangingFilters;

  return (
    <BaseContainer>
      <LocalHeaderContainer />

      <VStack gap="$4" width="100%" pt="$6" flex={1}>
        <Input
          w="100%"
          variant="rounded"
          bgColor="$gray100"
          size="md"
          borderWidth={0}
          alignItems="center"
        >
          <InputSlot pl="$5" alignItems="center">
            <InputIcon>
              <Search size={18} color={Colors.gray400} />
            </InputIcon>
          </InputSlot>
          <InputField
            pl="$3"
            bgColor="$gray100"
            placeholder={t("donations.searchPlaceholder")}
            placeholderTextColor={Colors.gray400}
            size="md"
            value={search}
            onChangeText={setSearch}
          />
          {search.trim() !== "" && (
            <InputSlot bgColor="$gray100" pr="$3" pt="$1" onPress={() => setSearch("")}>
              <InputIcon>
                <X size={20} color="#62656b" />
              </InputIcon>
            </InputSlot>
          )}
        </Input>

        {tabsLoading ? (
          <Text color="$gray500">{t("donations.loading.categories")}</Text>
        ) : tabsError ? (
          <Text color="red">{t("donations.errors.categoriesError")}</Text>
        ) : (
          <CategoryTabs
            categories={tabs}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategoryChange}
            type="lightBlue"
          />
        )}

        {isInitialLoading || isChangingFilters ? (
          <FlatList
            data={Array(6).fill(null)}
            keyExtractor={(_, idx) => `skeleton-${idx}`}
            renderItem={() => <InlineSkeletonCard />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              gap: 16,
              marginTop: 8,
              marginLeft: 4,
              paddingBottom: 20,
            }}
          />
        ) : error ? (
          <Text color="red">{t("donations.errors.institutionsError")}</Text>
        ) : (
          <FlatList
            data={allInstitutions as any}
            keyExtractor={(item: any) => item.id.toString()}
            renderItem={({ item }: any) => <ItemListProfile institution={item as Institution} />}
            showsVerticalScrollIndicator={false}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={() =>
              showLoadMoreIndicator ? (
                <Box p="$4">
                  <Text color="$gray500" textAlign="center">
                    {t("donations.loading.loadingMore")}
                  </Text>
                </Box>
              ) : null
            }
            contentContainerStyle={{
              gap: 16,
              marginTop: 8,
              paddingBottom: 20,
            }}
          />
        )}
      </VStack>
    </BaseContainer>
  );
}
