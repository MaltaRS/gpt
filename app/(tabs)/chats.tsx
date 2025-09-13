import { useCallback, useEffect, useState } from "react";
import { Paragraph } from "@/components/typography";
import { SecureStoreUnencrypted } from "@/utils/SecureStorage";
import { NewConversationsModal } from "@/components/ui/NewConversationsModal";

import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";

import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Box,
    Divider,
    FlatList,
    HStack,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    Pressable,
    Text,
    VStack,
} from "@/gluestackComponents";

import { useNotifications } from "@/hooks/NotificationHook";

import { findConversations } from "@/connection/conversations/ConversationConnection";

import { Colors } from "@/constants/Colors";

import EmptyChats from "@/assets/icons/appIcons/emptyChat.svg";

import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

import { CircleUserRound, Search, X } from "lucide-react-native";

import { DeleteConversation } from "@/components/tabs/conversations/DeleteConversation";
import { ClearConversation } from "@/components/tabs/conversations/ClearConversation";
import { Category, CategoryTabs } from "@/components/tabs/explore/CategoryTabs";
import { BlockUser } from "@/components/tabs/conversations/BlockUser";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { ChatCard } from "@/components/chats/ChatCard";
import { MainTitle } from "@/components/ui/MainTitle";
import { ChatCardSkeleton } from "@/components/chats/ChatCardSkeleton";

import { useAuth } from "@/Context/AuthProvider";

const ChatsScreen = () => {
    const router = useRouter();
    const { notificationsCount } = useNotifications();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    let { category } = useLocalSearchParams<{
        category: string;
    }>();

    const categories: Category[] = [
        { name: "Novas", filterName: "new" },
        { name: "Lidas", filterName: "read" },
        { name: "Não lidas", filterName: "unread" },
        { name: "Expiradas", filterName: "expired" },
        { name: "Finalizadas", filterName: "finished" },
        { name: "Arquivadas", filterName: "archived" },
    ];

    const fallbackCategory = categories[0].filterName;

    const [selectedCategory, setSelectedCategory] = useState<string>(
        category ?? fallbackCategory,
    );

    const {
        data: queryChats,
        fetchNextPage: fetchNextChats,
        isLoading,
    } = useInfiniteQuery({
        queryKey: ["conversations", selectedCategory],
        queryFn: ({ pageParam }) =>
            findConversations(pageParam, selectedCategory),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextPage,
    });

    const chats =
        queryChats?.pages.map((page) => page.conversations).flat() ?? [];

    const [searchTerm, setSearchTerm] = useState("");

    const [idSelectedChat, setIdSelectedChat] = useState<string | null>(null);
    const [showNewConversationsModal, setShowNewConversationsModal] =
        useState(false);

    const selectedChat = chats?.find((chat) => chat.id === idSelectedChat);

    const hasMore =
        queryChats?.pages[queryChats.pages.length - 1].nextPage !== null;

    const handleSearch = (term: string) => {
        setSearchTerm(term);
    };

    const handleCategorySelect = (filterName: string) => {
        // Check if professional user clicked on "new" filter
        if (filterName === "new" && user?.type === "PROFESSIONAL") {
            const dontShowAgain = SecureStoreUnencrypted.getItem(
                "dontShowNewConversationsModal",
            );
            if (dontShowAgain !== "true") {
                setShowNewConversationsModal(true);
            }
        }

        setSelectedCategory(
            categories.find((category) => category.filterName === filterName)
                ?.filterName ?? "",
        );
    };

    const fetchMoreConversations = async () => {
        if (!hasMore) return;

        fetchNextChats();
    };

    const handleCloseNewConversationsModal = () => {
        setShowNewConversationsModal(false);
        // Remove o modal da pilha de navegação se estiver aberto
        if (showNewConversationsModal) {
            setShowNewConversationsModal(false);
        }
    };

    const handleDontShowNewConversationsModalAgain = () => {
        SecureStoreUnencrypted.saveItem(
            "dontShowNewConversationsModal",
            "true",
        );
        setShowNewConversationsModal(false);
    };

    const filteredChats =
        chats?.filter((chat) =>
            (chat?.participant?.name ?? "")
                .toLowerCase()
                .includes(searchTerm.toLowerCase()),
        ) ?? [];

    const onlineUsers = useOnlineUsersStore((state) => state.onlineUsers);

    useEffect(() => {
        setSelectedCategory(category ?? fallbackCategory);
    }, [category, fallbackCategory]);

    // Show modal when screen loads with "new" filter for professionals
    useEffect(() => {
        if (selectedCategory === "new" && user?.type === "PROFESSIONAL") {
            const dontShowAgain = SecureStoreUnencrypted.getItem(
                "dontShowNewConversationsModal",
            );
            if (dontShowAgain !== "true") {
                // Add small delay to ensure component is mounted
                setTimeout(() => {
                    setShowNewConversationsModal(true);
                }, 100);
            }
        }
    }, [selectedCategory, user?.type]);

    useFocusEffect(
        useCallback(() => {
            queryClient.invalidateQueries({
                queryKey: ["conversations"],
            });
        }, [queryClient]),
    );

    return (
        <BaseContainer gap="$2">
            <MainTitle
                title="Conversas"
                onPressNotifications={() => router.push("/notifications")}
                notificationsCount={notificationsCount}
                hide={true}
            />
            <Input
                mt="$2"
                mb="$2"
                variant="rounded"
                bgColor="$gray100"
                size="md"
                borderWidth={0}
            >
                <InputSlot bgColor="$gray100" pl="$5">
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
                    onChangeText={(text) => handleSearch(text)}
                />
            </Input>
            <VStack gap="$2" flex={1}>
                <CategoryTabs
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={handleCategorySelect}
                    type="lightBlue"
                />
                <Box flex={1}>
                    {filteredChats.length === 0 && !isLoading ? (
                        <VStack alignItems="center" flex={1} mt="$4">
                            <EmptyChats width={180} height={180} />
                            <Box>
                                <Paragraph
                                    size="md"
                                    textAlign="center"
                                    weight="medium"
                                >
                                    Envie uma mensagem e aguarde o início de uma
                                    nova conexão.
                                </Paragraph>
                            </Box>
                        </VStack>
                    ) : (
                        <FlatList
                            data={
                                isLoading ? Array(5).fill(null) : filteredChats
                            }
                            keyExtractor={(item: any, index) =>
                                item?.id?.toString() || index.toString()
                            }
                            renderItem={({ item }: any) => {
                                if (isLoading) {
                                    return <ChatCardSkeleton />;
                                }

                                const isOnline = onlineUsers.includes(
                                    Number(item.participant.id),
                                );

                                return (
                                    <ChatCard
                                        chat={item}
                                        name={item.participant.name}
                                        icon={item.participant.icon}
                                        isOnline={
                                            item.participant.id
                                                ? isOnline
                                                : false
                                        }
                                        isCreator={item.participant.isCreator}
                                        isProfessional={
                                            user?.type === "PROFESSIONAL"
                                        }
                                        onLongPress={() =>
                                            item.participant.id
                                                ? setIdSelectedChat(item.id)
                                                : undefined
                                        }
                                    />
                                );
                            }}
                            mb="$2"
                            onEndReached={fetchMoreConversations}
                            onEndReachedThreshold={0.5}
                            showsVerticalScrollIndicator={false}
                        />
                    )}
                </Box>
            </VStack>
            <Actionsheet
                isOpen={idSelectedChat !== null}
                onClose={() => setIdSelectedChat(null)}
            >
                <ActionsheetBackdrop backgroundColor="#000" />
                <ActionsheetContent bgColor="$gray200">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator bgColor="#000" />
                    </ActionsheetDragIndicatorWrapper>
                    <ActionsheetItem>
                        <HStack
                            gap="$2"
                            alignItems="center"
                            justifyContent="space-between"
                            w="$full"
                        >
                            <HStack
                                gap="$2"
                                alignItems="center"
                                justifyContent="center"
                            >
                                <Avatar width={80} height={40} ml="$2">
                                    <AvatarFallbackText rounded="$lg">
                                        {selectedChat?.participant.name}
                                    </AvatarFallbackText>
                                    {selectedChat?.participant.icon && (
                                        <AvatarImage
                                            rounded="$full"
                                            source={{
                                                uri: selectedChat?.participant
                                                    .icon,
                                            }}
                                            alt={`Foto de perfil de ${selectedChat?.participant.name}`}
                                        />
                                    )}
                                </Avatar>
                                <Text
                                    size="lg"
                                    fontFamily="$heading"
                                    color="$black"
                                >
                                    {selectedChat?.participant.name}
                                </Text>
                            </HStack>
                            <Pressable onPress={() => setIdSelectedChat(null)}>
                                <X size={20} color="#000" />
                            </Pressable>
                        </HStack>
                    </ActionsheetItem>
                    <ActionsheetItem px="$3" mt="-$2" mb="$2">
                        <VStack p="$2" w="$full" rounded={20} bgColor="$gray50">
                            <HStack
                                py="$3"
                                px="$3"
                                alignItems="center"
                                gap="$3"
                            >
                                <CircleUserRound size={20} color="#000" />
                                <Text
                                    fontFamily="$arialBody"
                                    color="$black"
                                    size="lg"
                                >
                                    Ver Perfil
                                </Text>
                            </HStack>
                            <Divider bgColor="$gray300" />
                            <ClearConversation
                                conversationId={selectedChat?.id ?? ""}
                                conversationName={
                                    selectedChat?.participant.name ?? ""
                                }
                                onClose={() => setIdSelectedChat(null)}
                            />
                            <Divider bgColor="$gray300" />
                            <DeleteConversation
                                conversationId={selectedChat?.id ?? ""}
                                conversationName={
                                    selectedChat?.participant.name ?? ""
                                }
                                onClose={() => setIdSelectedChat(null)}
                            />
                            <Divider bgColor="$gray300" />
                            <BlockUser
                                blockedId={selectedChat?.participant.id ?? ""}
                                blockedName={
                                    selectedChat?.participant.name ?? ""
                                }
                                onClose={() => setIdSelectedChat(null)}
                            />
                        </VStack>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>

            <NewConversationsModal
                isVisible={showNewConversationsModal}
                onClose={handleCloseNewConversationsModal}
                onDontShowAgain={handleDontShowNewConversationsModalAgain}
            />
        </BaseContainer>
    );
};

export default ChatsScreen;
