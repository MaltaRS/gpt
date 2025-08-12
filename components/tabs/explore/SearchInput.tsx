import { Fragment, useEffect, useRef, useState } from "react";
import { Colors } from "@/constants/Colors";
import TitleInfo from "@/components/ui/TitleInfo";

import { useRouter } from "expo-router";
import {
    HStack,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    ScrollView,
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

import { useQuery } from "@tanstack/react-query";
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
    const router = useRouter();
    const isKeyboardVisible = useKeyboardVisibility();
    const { socket } = useSocket();

    const [value, setValue] = useState("");
    const [debouncedValue, setDebouncedValue] = useState("");

    const inputRef = useRef<TextInput>(null);

    const { data: searchResults = [], isLoading } = useQuery({
        queryKey: ["search", debouncedValue],
        queryFn: () => SearchUsers(debouncedValue),
        enabled: debouncedValue.length > 0,
    });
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
                title="Limpar histórico"
                message="Você realmente deseja limpar o histórico de buscas?"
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
                        placeholder="Pesquisar"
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
                        <Spinner size="large" />
                    </VStack>
                ) : (
                    <VStack>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            style={{ marginBottom: 190 }}
                        >
                            <VStack gap="$4" w="$full" mt="$2">
                                {recentSearchs.length === 0 && value === "" ? (
                                    <Fragment></Fragment>
                                ) : value === "" ? (
                                    <HStack
                                        w="$full"
                                        gap="$2"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <TitleInfo title="Recentes" />

                                        <Text
                                            fontSize="$sm"
                                            fontFamily="$Inter_500Medium"
                                            letterSpacing="$xl"
                                            color="$primaryDefault"
                                            mr="$1"
                                            onPress={() =>
                                                setShowConfirmation(true)
                                            }
                                        >
                                            Limpar histórico
                                        </Text>
                                    </HStack>
                                ) : (
                                    <HStack
                                        w="$full"
                                        gap="$2"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <TitleInfo title="Resultado da pesquisa" />

                                        <Text
                                            fontSize="$sm"
                                            fontFamily="$Inter_500Medium"
                                            letterSpacing="$xl"
                                            color="$primaryDefault"
                                            mr="$1"
                                        ></Text>
                                    </HStack>
                                )}
                                {value === "" ? (
                                    recentSearchs.length === 0 ? (
                                        <Text
                                            textAlign="center"
                                            color="$gray500"
                                            mt="$1"
                                            px="$4"
                                            fontSize="$sm"
                                            fontFamily="$Inter_400Regular"
                                        >
                                            Tente buscar por nomes de usuários,
                                            emails, nomes completos ou apelidos.
                                        </Text>
                                    ) : (
                                        <VStack>
                                            {recentSearchs.map(
                                                (recentSearch, index) => (
                                                    <SavedSearchCard
                                                        id={String(
                                                            recentSearch.id,
                                                        )}
                                                        name={recentSearch.name}
                                                        icon={
                                                            recentSearch.icon ??
                                                            ""
                                                        }
                                                        index={index}
                                                        tags={
                                                            recentSearch.tags ??
                                                            []
                                                        }
                                                        ratingCount={
                                                            recentSearch.ratingCount ??
                                                            0
                                                        }
                                                        price={Number(
                                                            recentSearch.price ??
                                                                6000,
                                                        )}
                                                        averageRating={
                                                            (recentSearch.averageRating ??
                                                                0) / 2
                                                        }
                                                        isFavorited={
                                                            recentSearch.isFavorited ??
                                                            false
                                                        }
                                                        showFavorite={false}
                                                        liked={
                                                            recentSearch.isFavorited ??
                                                            false
                                                        }
                                                        onLike={async (
                                                            id,
                                                            newLikedState,
                                                        ) => {
                                                            onLike(
                                                                id,
                                                                newLikedState,
                                                            );
                                                        }}
                                                        onPress={() =>
                                                            HandleUserSelect(
                                                                recentSearch,
                                                            )
                                                        }
                                                        key={index}
                                                    />
                                                ),
                                            )}
                                        </VStack>
                                    )
                                ) : searchResults.length === 0 ? (
                                    <Text
                                        textAlign="center"
                                        fontSize="$sm"
                                        color="$gray500"
                                        mt="$2"
                                        px="$4"
                                    >
                                        Nenhum resultado encontrado, tente
                                        buscar por outra palavras-chave.
                                    </Text>
                                ) : (
                                    <VStack w="$full" gap="$3">
                                        {searchResults.map(
                                            (
                                                searchResult: ExploreUser,
                                                index: number,
                                            ) => (
                                                <SavedSearchCard
                                                    id={String(searchResult.id)}
                                                    name={searchResult.name}
                                                    icon={
                                                        searchResult.icon ?? ""
                                                    }
                                                    isFavorited={
                                                        searchResult.isFavorited ??
                                                        false
                                                    }
                                                    averageRating={
                                                        (searchResult.averageRating ??
                                                            0) / 2
                                                    }
                                                    ratingCount={
                                                        searchResult.ratingCount ??
                                                        0
                                                    }
                                                    price={Number(
                                                        searchResult.price ??
                                                            6000,
                                                    )}
                                                    tags={
                                                        searchResult.tags ?? []
                                                    }
                                                    createdAt={
                                                        searchResult.createdAt ??
                                                        ""
                                                    }
                                                    isChecked={
                                                        searchResult.verifiedAt !==
                                                        null
                                                    }
                                                    index={index}
                                                    showFavorite={true}
                                                    liked={
                                                        searchResult.isFavorited ??
                                                        false
                                                    }
                                                    onLike={async (
                                                        id,
                                                        newLikedState,
                                                    ) => {
                                                        onLike(
                                                            id,
                                                            newLikedState,
                                                        );
                                                    }}
                                                    onPress={() =>
                                                        HandleUserSelect(
                                                            searchResult,
                                                        )
                                                    }
                                                    key={index}
                                                />
                                            ),
                                        )}
                                    </VStack>
                                )}
                            </VStack>
                        </ScrollView>
                    </VStack>
                )
            ) : (
                <Fragment></Fragment>
            )}
            <Filter isOpen={filterOpen} onClose={() => setFilterOpen(false)} />
        </VStack>
    );
};
