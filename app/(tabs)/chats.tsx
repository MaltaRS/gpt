import { useCallback, useEffect, useState } from "react";
import { Paragraph, ProfileName } from "@/components/typography";
import { SecureStoreUnencrypted } from "@/utils/SecureStorage";
import { NewConversationsModal } from "@/components/ui/NewConversationsModal";
import { useTranslation } from "react-i18next";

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
    let { category } = useLocalSearchParams<{ category: string }>();

    const router = useRouter();
    const { notificationsCount } = useNotifications();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const { t } = useTranslation();

    const categories: Category[] = [
        { name: t("chatsScreen.categories.new"), filterName: "new" },
        { name: t("chatsScreen.categories.waiting"), filterName: "waiting" },
        { name: t("chatsScreen.categories.read"), filterName: "read" },
        { name: t("chatsScreen.categories.unread"), filterName: "unread" },
        { name: t("chatsScreen.categories.expired"), filterName: "expired" },
        { name: t("chatsScreen.categories.finished"), filterName: "finished" },
        { name: t("chatsScreen.categories.archived"), filterName: "archived" },
    ];

    const fallbackCategory = categories[0].filterName;
    const activeCategory = category ?? fallbackCategory;

    const [selectedCategory, setSelectedCategory] =
        useState<string>(activeCategory);

    const {
        data: queryChats,
        fetchNextPage: fetchNextChats,
        isLoading,
    } = useInfiniteQuery({
        queryKey: ["conversations", selectedCategory ?? activeCategory],
        queryFn: ({ pageParam }) =>
            findConversations(pageParam, selectedCategory ?? activeCategory),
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
        if (filterName === "new" && user?.type === "PROFESSIONAL") {
            const dontShowAgain = SecureStoreUnencrypted.getItem(
                "dontShowNewConversationsModal",
            );
            if (dontShowAgain !== "true") {
                setShowNewConversationsModal(true);
            }
        }

        setSelectedCategory(
            categories.find((c) => c.filterName === filterName)?.filterName ??
                "",
        );
    };

    const fetchMoreConversations = async () => {
        if (!hasMore) return;
        fetchNextChats();
    };

    const handleCloseNewConversationsModal = () => {
        setShowNewConversationsModal(false);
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
        setSelectedCategory(activeCategory);
    }, [activeCategory]);

    useEffect(() => {
        if (selectedCategory === "new" && user?.type === "PROFESSIONAL") {
            const dontShowAgain = SecureStoreUnencrypted.getItem(
                "dontShowNewConversationsModal",
            );
            if (dontShowAgain !== "true") {
                setTimeout(() => {
                    setShowNewConversationsModal(true);
                }, 100);
            }
        }
    }, [selectedCategory, user?.type]);

    useFocusEffect(
        useCallback(() => {
            queryClient.invalidateQueries({
                queryKey: ["conversations", selectedCategory ?? activeCategory],
            });
        }, [queryClient, selectedCategory, activeCategory]),
    );

    return (
        <BaseContainer gap="$2" disableBottomSafePadding={true}>
            <MainTitle
                title={t("chatsScreen.title")}
                onPressNotifications={() => router.push("/notifications")}
                notificationsCount={notificationsCount}
                hide={true}
            />

            <Input
                mt="$2"
                mb="$2"
                variant="rounded"
                bgColor="$background100"
                size="md"
                borderWidth={0}
            >
                <InputSlot bgColor="$background100" pl="$5">
                    <InputIcon>
                        <Search size={18} color={Colors.gray400} />
                    </InputIcon>
                </InputSlot>
                <InputField
                    pl="$3"
                    bgColor="$background100"
                    placeholder={t("chatsScreen.searchPlaceholder")}
                    placeholderTextColor={Colors.gray400}
                    size="md"
                    onChangeText={(text) => handleSearch(text)}
                />
            </Input>

            <VStack gap="$2" flex={1}>
                <CategoryTabs
                    categories={categories}
                    selectedCategory={selectedCategory ?? activeCategory}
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
                                    {t("chatsScreen.emptyMessage")}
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
                <ActionsheetBackdrop />
                <ActionsheetContent bgColor="$background200">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator bgColor="$background0" />
                    </ActionsheetDragIndicatorWrapper>

                    <ActionsheetItem>
                        <HStack
                            gap="$2"
                            alignItems="center"
                            justifyContent="space-between"
                            w="$full"
                        >
                            <HStack
                                gap="$4"
                                alignItems="center"
                                justifyContent="center"
                            >
                                <Avatar ml="$2">
                                    <AvatarFallbackText>
                                        {selectedChat?.participant.name}
                                    </AvatarFallbackText>

                                    {selectedChat?.participant.icon && (
                                        <AvatarImage
                                            source={{
                                                uri: selectedChat?.participant
                                                    .icon,
                                            }}
                                            accessibilityLabel={t(
                                                "chatsScreen.profilePhotoAlt",
                                                {
                                                    name:
                                                        selectedChat
                                                            ?.participant
                                                            .name ?? "",
                                                },
                                            )}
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

                            <Pressable
                                bg="$background100"
                                p="$2"
                                rounded="$full"
                                onPress={() => setIdSelectedChat(null)}
                                accessibilityRole="button"
                                accessibilityLabel={t("chatsScreen.close")}
                            >
                                <X size={20} color="#000" />
                            </Pressable>
                        </HStack>
                    </ActionsheetItem>

                    <ActionsheetItem px="$3" mt="-$2" mb="$2">
                        <VStack
                            p="$2"
                            w="$full"
                            rounded={20}
                            bgColor="$background50"
                        >
                            <HStack
                                py="$3"
                                px="$3"
                                alignItems="center"
                                gap="$3"
                            >
                                <CircleUserRound size={20} color="#000" />
                                <Paragraph>
                                    {t("chatsScreen.viewProfile")}
                                </Paragraph>
                            </HStack>

                            <Divider />

                            <ClearConversation
                                conversationId={selectedChat?.id ?? ""}
                                conversationName={
                                    selectedChat?.participant.name ?? ""
                                }
                                onClose={() => setIdSelectedChat(null)}
                            />

                            <Divider />

                            <DeleteConversation
                                conversationId={selectedChat?.id ?? ""}
                                conversationName={
                                    selectedChat?.participant.name ?? ""
                                }
                                onClose={() => setIdSelectedChat(null)}
                            />

                            <Divider />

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
