import { Fragment, useEffect, useRef, useState } from "react";
import { Colors } from "@/constants/Colors";
import { Paragraph, Title } from "@/components/typography";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";

import { FlatList as RNFlatList, TextInput } from "react-native";
import {
    HStack,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    Spinner,
    Text,
    VStack,
    Icon as GSIcon,
    useToken,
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

type ExtendedUser = ExploreUser;

type SearchInputProps = {
    isSearching: boolean;
    hasFilters: boolean;
    gender?: string | null;
    onFocus: () => void;
    onCancel: () => void;
    onLike: (id: string, newLikedState: boolean) => void;
    placeholderTextColor?: string;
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

    const searchResults = searchData?.pages.flatMap((p) => p.users || []) || [];
    const [recentSearchs, setRecentSearchs] = useState<ExtendedUser[]>([]);

    const [showConfirmation, setShowConfirmation] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);

    const GetRecentSearchs = () => {
        const raw = SecureStoreUnencrypted.getItem("recentSearchs");
        if (raw) {
            try {
                const parsed: ExtendedUser[] = JSON.parse(raw);
                setRecentSearchs(parsed.slice().reverse());
            } catch {
                setRecentSearchs([]);
            }
        }
    };

    const DeleteAllRecentSearchs = () => {
        SecureStoreUnencrypted.deleteItem("recentSearchs");
        setRecentSearchs([]);
    };

    const SaveRecentUserSearch = (user: ExtendedUser) => {
        const raw = SecureStoreUnencrypted.getItem("recentSearchs");
        let list: ExtendedUser[] = [];
        if (raw) {
            try {
                list = JSON.parse(raw);
                if (list.some((u) => u.id === user.id)) return;
            } catch {
                list = [];
            }
        }
        list.push(user);
        SecureStoreUnencrypted.saveItem("recentSearchs", JSON.stringify(list));
        setRecentSearchs(list);
    };

    const HandleUserSelect = async (user: ExtendedUser) => {
        if (!socket) return;
        SaveRecentUserSearch(user);
        router.push(`/(profile)/${user.uuid}?search=true`);
    };

    // Debounce do valor digitado
    useEffect(() => {
        const timeoutId = setTimeout(() => setDebouncedValue(value), 500);
        return () => clearTimeout(timeoutId);
    }, [value]);

    useEffect(() => {
        GetRecentSearchs();
    }, []);

    const placeholderColor = useToken("colors", "textSecondary");

    return (
        <VStack gap="$2" zIndex={9999} mt="$2" >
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

            <HStack gap="$2" alignItems="center" bg="$background0">
                <Input
                    w={isSearching ? "100%" : "$full"}
                    variant="rounded"
                    borderWidth={0}
                    alignItems="center"
                    ref={inputRef as any}
                    zIndex={9999}
                    pl="$4"
                >
                    <InputSlot>
                        <InputIcon>
                            <GSIcon as={Search}  />
                        </InputIcon>
                    </InputSlot>

                    <InputField
                        pl="$3"
                        placeholder={t("search.placeholder")}
                        placeholderTextColor={placeholderColor}
                        value={value}
                        onChangeText={setValue}
                        onFocus={onFocus}
                        onPress={() => {
                            if (!isKeyboardVisible) inputRef.current?.focus();
                        }}
                    />

                    {!isSearching && hasFilters ? (
                        <InputSlot
                            bgColor="$background100"
                            pr="$3"
                            pt="$1"
                            onPress={() => setFilterOpen(true)}
                        >
                            <InputIcon  >
                            <GSIcon as={SlidersHorizontal}  size="lg" color="$gray500" />
                            </InputIcon>
                        </InputSlot>
                    ) : (
                        value.trim() !== "" && (
                            <InputSlot
                                bgColor="$background100"
                                pr="$4"
                                pt="$1"
                                onPress={() => {
                                    setValue("");
                                    setDebouncedValue("");
                                }}
                            >
                                <InputIcon>
                                <GSIcon as={X}  size="lg" color="$gray500"  />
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
                                        <Fragment />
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
                                            />
                                        </HStack>
                                    )}

                                    {value === "" ? (
                                        recentSearchs.length === 0 ? (
                                            <Paragraph
                                                textAlign="center"
                                                color="$textSecondary"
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
                                            color="$textSecondary"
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
                                    gender={item.gender}
                                    pronouns={item.pronouns}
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
                <Fragment />
            )}

            <Filter isOpen={filterOpen} onClose={() => setFilterOpen(false)} />
        </VStack>
    );
};
