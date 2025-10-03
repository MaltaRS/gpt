import { Fragment, useEffect, useRef, useState } from "react";
import { Colors } from "@/constants/Colors";
import { Paragraph, Title } from "@/components/typography";
import { useTranslation } from "react-i18next";

import { useRouter } from "expo-router";
import { FlatList as RNFlatList } from "react-native";
import {
    HStack,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    Spinner,
    Text,
    VStack,
} from "@/gluestackComponents";

import { useSocket } from "@/Context/SocketProvider";
import { Search, SlidersHorizontal, X } from "lucide-react-native";

import { SavedSearchCard } from "../search/savedCard";
import { Filter } from "./Filter";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

import { SecureStoreUnencrypted } from "@/utils/SecureStorage";
import {
    SearchUsers,
    ExploreUser,
} from "@/connection/explore/ExploreConnection";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useKeyboardVisibility } from "@/hooks/KeyboardVisibilityHook";
import { TextInput } from "react-native";

type ExtendedUser = ExploreUser;

type SearchInputProps = {
    isSearching: boolean;
    hasFilters: boolean;
    onFocus: () => void;
    onCancel: () => void;
    onLike: (id: string, newLikedState: boolean) => void;
};

export const SearchInput = ({
    isSearching,
    hasFilters,
    onFocus,
    onCancel,
    onLike,
}: SearchInputProps) => {
    const { t } = useTranslation();
    const router = useRouter();
    const isKeyboardVisible = useKeyboardVisibility();
    const { socket } = useSocket();

    const [value, setValue] = useState("");
    const [debouncedValue, setDebouncedValue] = useState("");

    const inputRef = useRef<TextInput>(null);

    const {
        data: searchData,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["search", debouncedValue],
        queryFn: ({ pageParam }) =>
            SearchUsers({ query: debouncedValue, pageParam }),
        enabled: debouncedValue.length > 0,
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextPage,
    });

    const searchResults =
        searchData?.pages.flatMap((page) => page.users || []) || [];
    const [recentSearchs, setRecentSearchs] = useState<ExtendedUser[]>([]);

    const [showConfirmation, setShowConfirmation] = useState(false);

    const [filterOpen, setFilterOpen] = useState(false);

    const GetRecentSearchs = () => {
        const recentSearchs = SecureStoreUnencrypted.getItem("recentSearchs");

        if (recentSearchs) {
            setRecentSearchs(JSON.parse(recentSearchs).reverse());
        }
    };

    const DeleteAllRecentSearchs = () => {
        SecureStoreUnencrypted.deleteItem("recentSearchs");
        setRecentSearchs([]);
    };

    const SaveRecentUserSearch = (user: ExtendedUser) => {
        let recentSearchsSaved =
            SecureStoreUnencrypted.getItem("recentSearchs");

        let recentSearchs: ExtendedUser[] = [];

        if (recentSearchsSaved) {
            recentSearchs = JSON.parse(recentSearchsSaved);

            const userExists = recentSearchs.some(
                (recentUser) => recentUser.id === user.id,
            );

            if (userExists) {
                return;
            }
        }

        recentSearchs.push(user);

        SecureStoreUnencrypted.saveItem(
            "recentSearchs",
            JSON.stringify(recentSearchs),
        );

        setRecentSearchs(recentSearchs);
    };

    const HandleUserSelect = async (user: ExtendedUser) => {
        if (!socket) return;

        SaveRecentUserSearch(user);

        router.push(`/(profile)/${user.uuid}?search=true`);
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (value !== debouncedValue) {
                setDebouncedValue(value);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [value, debouncedValue]);

    useEffect(() => {
        GetRecentSearchs();
    }, []);

    return (
        <VStack gap="$2" zIndex={9999} mt="$2">
            <ConfirmationModal
                isOpen={showConfirmation}
                onClose={() => setShowConfirmation(false)}
                onConfirm={() => {
                    DeleteAllRecentSearchs();
                    setShowConfirmation(false);
                }}
                title={t("search.clearHistoryTitle")}
                message={t("search.clearHistoryMessage")}
            />
            <HStack gap="$2" alignItems="center" bg="#fff">
                <Input
                    w={isSearching ? "100%" : "$full"}
                    variant="rounded"
                    bgColor="$gray100"
                    size="md"
                    borderWidth={0}
                    alignItems="center"
                    ref={inputRef as any}
                    zIndex={9999}
                >
                    <InputSlot bgColor="$gray100" pl="$5" pt="$0">
                        <InputIcon>
                            <Search size={18} color={Colors.gray400} />
                        </InputIcon>
                    </InputSlot>
                    <InputField
                        pl="$3"
                        bgColor="$gray100"
                        placeholder={t("search.placeholder")}
                        placeholderTextColor={Colors.gray400}
                        size="md"
                        value={value}
                        onChangeText={setValue}
                        onFocus={onFocus}
                        onPress={() => {
                            if (!isKeyboardVisible) {
                                inputRef.current?.focus();
                            }
                        }}
                    />
                    {!isSearching && hasFilters ? (
                        <InputSlot
                            bgColor="$gray100"
                            pr="$3"
                            pt="$1"
                            onPress={() => {
                                setFilterOpen(true);
                            }}
                        >
                            <InputIcon>
                                <SlidersHorizontal size={20} color="#62656b" />
                            </InputIcon>
                        </InputSlot>
                    ) : (
                        value.trim() !== "" && (
                            <InputSlot
                                bgColor="$gray100"
                                pr="$4"
                                pb="$1"
                                onPress={() => {
                                    setValue("");
                                    setDebouncedValue("");
                                }}
                            >
                                <InputIcon>
                                    <X size={20} color={Colors.gray600} />
                                </InputIcon>
                            </InputSlot>
                        )
                    )}
                </Input>
            </HStack>
            {isSearching ? (
                isLoading ? (
                    <VStack
                        gap="$2"
                        alignItems="center"
                        justifyContent="center"
                    >
                        <Spinner size="large" style={{ marginTop: 190 }} />
                    </VStack>
                ) : (
                    <VStack>
                        <RNFlatList<ExtendedUser>
                            showsVerticalScrollIndicator={false}
                            style={{ marginBottom: 190 }}
                            data={value === "" ? recentSearchs : searchResults}
                            keyExtractor={(item, index) =>
                                `${item.id}-${index}`
                            }
                            onEndReached={() => {
                                if (
                                    hasNextPage &&
                                    !isFetchingNextPage &&
                                    value !== ""
                                ) {
                                    fetchNextPage();
                                }
                            }}
                            onEndReachedThreshold={0.5}
                            ListHeaderComponent={() => (
                                <VStack gap="$4" w="$full" mt="$2">
                                    {recentSearchs.length === 0 &&
                                    value === "" ? (
                                        <Fragment></Fragment>
                                    ) : value === "" ? (
                                        <HStack
                                            w="$full"
                                            gap="$2"
                                            justifyContent="space-between"
                                            alignItems="center"
                                        >
                                            <Title>
                                                {t("search.recentTitle")}
                                            </Title>

                                            <Text
                                                fontSize="$sm"
                                                fontFamily="$Inter_500Medium"
                                                color="$primaryDefault"
                                                mr="$1"
                                                onPress={() =>
                                                    setShowConfirmation(true)
                                                }
                                            >
                                                {t("search.clearHistoryButton")}
                                            </Text>
                                        </HStack>
                                    ) : (
                                        <HStack
                                            w="$full"
                                            gap="$2"
                                            justifyContent="space-between"
                                            alignItems="center"
                                        >
                                            <Title>
                                                {t("search.searchResultTitle")}
                                            </Title>

                                            <Text
                                                fontSize="$sm"
                                                fontFamily="$Inter_500Medium"
                                                color="$primaryDefault"
                                                mr="$1"
                                            ></Text>
                                        </HStack>
                                    )}
                                    {value === "" ? (
                                        recentSearchs.length === 0 ? (
                                            <Paragraph
                                                textAlign="center"
                                                color="$gray500"
                                                mt="$1"
                                                px="$4"
                                                size="sm"
                                            >
                                                {t("search.searchHint")}
                                            </Paragraph>
                                        ) : null
                                    ) : searchResults.length === 0 ? (
                                        <Text
                                            textAlign="center"
                                            fontSize="$sm"
                                            color="$gray500"
                                            mt="$2"
                                            px="$4"
                                        >
                                            {t("search.noResultsFound")}
                                        </Text>
                                    ) : null}
                                </VStack>
                            )}
                            renderItem={({ item, index }) => (
                                <SavedSearchCard
                                    id={String(item.id)}
                                    name={item.name}
                                    icon={item.icon ?? ""}
                                    isFavorited={item.isFavorited ?? false}
                                    averageRating={
                                        (item.averageRating ?? 0) / 2
                                    }
                                    ratingCount={item.ratingCount ?? 0}
                                    price={Number(item.price ?? 6000)}
                                    tags={item.tags ?? []}
                                    createdAt={item.createdAt ?? ""}
                                    isChecked={item.verifiedAt !== null}
                                    index={index}
                                    showFavorite={value !== ""}
                                    liked={item.isFavorited ?? false}
                                    onLike={async (id, newLikedState) => {
                                        onLike(id, newLikedState);
                                    }}
                                    onPress={() => HandleUserSelect(item)}
                                />
                            )}
                            ListFooterComponent={() =>
                                isFetchingNextPage && value !== "" ? (
                                    <VStack alignItems="center" py="$4">
                                        <Spinner size="small" />
                                    </VStack>
                                ) : null
                            }
                        />
                    </VStack>
                )
            ) : (
                <Fragment></Fragment>
            )}
            <Filter isOpen={filterOpen} onClose={() => setFilterOpen(false)} />
        </VStack>
    );
};
