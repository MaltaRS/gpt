import React, { Fragment, useState } from "react";
import { useRouter } from "expo-router";
import { Search, X } from "lucide-react-native";
import {
    VStack,
    HStack,
    Text,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    FlatList,
    Pressable,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
} from "@/gluestackComponents";

import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { useBlockedUsers } from "@/hooks/useBlockedUsers";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unblockUser } from "@/connection/auth/UserConnection";
import { MaterialIcons } from "@expo/vector-icons";
import { toast } from "burnt";
import { useTranslation } from "react-i18next";
import { Colors } from "@/constants/Colors";

const ListBlockUsersScreen = () => {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const router = useRouter();

    const { data: blockedUsers = [], isLoading, refetch } = useBlockedUsers();

    const [searchTerm, setSearchTerm] = useState("");
    const [isUnblocking, setIsUnblocking] = useState<string | null>(null);

    const removeBlockedUserMutation = useMutation({
        mutationFn: unblockUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["blockedUsers"] });
        },
    });

    const filteredUsers = blockedUsers.filter(
        (user) =>
            user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    const handleUnblock = async (userId: string) => {
        setIsUnblocking(userId);
        try {
            await removeBlockedUserMutation.mutateAsync(userId);
            toast({
                title: t("blocked.successTitle"),
                message: t("blocked.successMessage"),
                haptic: "success",
            });
            refetch();
        } catch (error) {
            console.error("Erro ao desbloquear usuÃ¡rio:", error);
            toast({
                title: t("blocked.errorTitle"),
                message: t("blocked.errorMessage"),
                haptic: "error",
            });
        } finally {
            setIsUnblocking(null);
        }
    };

    const LoadingSkeleton = () => (
        <VStack gap="$4">
            <VStack gap="$2">
                <SkeletonBox width={220} height={28} />
                <VStack
                    bgColor="$white"
                    pl="$4"
                    borderRadius={20}
                    elevation={2}
                >
                    {[1, 2, 3].map((item) => (
                        <HStack
                            key={item}
                            py="$4"
                            pr="$4"
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <SkeletonBox width={180} height={24} />
                            <SkeletonBox
                                width={80}
                                height={32}
                                borderRadius="$lg"
                            />
                        </HStack>
                    ))}
                </VStack>
            </VStack>
        </VStack>
    );

    return (
        <BaseContainer>
            <VStack gap="$4" flex={1}>
                <HeaderContainer title={t("blocked.title")} />

                <VStack mt="$2" gap="$4" flex={1}>
                   <Input
                    w="100%"
                    variant="rounded"
                    bgColor="$background100"
                    size="md"
                    borderWidth={0}
                    alignItems="center"
                >
                    <InputSlot pl="$5" alignItems="center" >
                        <InputIcon>
                            <Search size={18} color={Colors.gray400} />
                        </InputIcon>
                    </InputSlot>
                        <InputField
                            pl="$3"
                            bgColor="$background100"
                            placeholder="Buscar por bloqueados"
                            placeholderTextColor={Colors.gray400}
                            size="md"
                            onChangeText={setSearchTerm}
                            value={searchTerm}
                        />
                        {searchTerm ? (
                            <InputSlot pr="$3">
                                <Pressable onPress={() => setSearchTerm("")}>
                                    <X size={20} color={Colors.gray500} />
                                </Pressable>
                            </InputSlot>
                        ) : null}
                    </Input>

                    {isLoading ? (
                        <LoadingSkeleton />
                    ) : filteredUsers.length === 0 ? (
                        <VStack alignItems="center" py="$8">
                            <Text
                                fontSize="$md"
                                color="$gray700"
                                textAlign="center"
                                fontFamily="Inter_400Regular"
                                
                            >
                                {searchTerm
                                    ? t("blocked.noSearchResults")
                                    : t("blocked.noBlockedUsers")}
                            </Text>
                        </VStack>
                    ) : (
                        <VStack
                            bgColor="$white"
                            borderRadius={20}
                            elevation={2}
                            flex={1}
                        >
                            <FlatList
                                data={filteredUsers}
                                renderItem={({ item }: { item: any }) => (
                                    <Fragment>
                                        <Pressable
                                            onPress={() =>
                                                router.push(
                                                    `/myprofile?userUuid=${item.uuid}`,
                                                )
                                            }
                                        >
                                            <HStack
                                                w="100%"
                                                alignItems="center"
                                                justifyContent="space-between"
                                                py="$2"
                                                px="$3"
                                            >
                                                <HStack
                                                    alignItems="center"
                                                    gap="$3"
                                                >
                                                    <Avatar
                                                        margin={3}
                                                        borderRadius={10}
                                                        width={60}
                                                        height={60}
                                                        rounded="$full"
                                                    >
                                                        <AvatarFallbackText
                                                            fontSize={30}
                                                        >
                                                            {item.name}
                                                        </AvatarFallbackText>
                                                        <AvatarImage
                                                            source={{
                                                                uri: item.icon,
                                                            }}
                                                            alt={`Foto de perfil de ${item.name}`}
                                                        />
                                                    </Avatar>

                                                    <VStack gap={3}>
                                                        <HStack alignItems="center">
                                                            <Text
                                                                bold
                                                                fontSize={18}
                                                            >
                                                                {item.name}
                                                            </Text>
                                                            {item.verifiedAt && (
                                                                <MaterialIcons
                                                                    style={{
                                                                        paddingLeft: 4,
                                                                    }}
                                                                    name="verified"
                                                                    size={14}
                                                                    color="#00A8FF"
                                                                />
                                                            )}
                                                        </HStack>
                                                        <Text
                                                            fontSize={16}
                                                            color="$gray500"
                                                        >
                                                            @{item.username}
                                                        </Text>
                                                    </VStack>
                                                </HStack>

                                                <Pressable
                                                    onPress={() =>
                                                        handleUnblock(item.id)
                                                    }
                                                    disabled={
                                                        isUnblocking === item.id
                                                    }
                                                >
                                                    <Text
                                                        fontSize={17}
                                                        color="$primaryDefault"
                                                    >
                                                        {isUnblocking ===
                                                        item.id
                                                            ? t(
                                                                  "blocked.unblocking",
                                                              )
                                                            : t(
                                                                  "blocked.unblock",
                                                              )}
                                                    </Text>
                                                </Pressable>
                                            </HStack>
                                        </Pressable>
                                    </Fragment>
                                )}
                                keyExtractor={(item: any) => item.id.toString()}
                                showsVerticalScrollIndicator={false}
                            />
                        </VStack>
                    )}
                </VStack>
            </VStack>
        </BaseContainer>
    );
};

export default ListBlockUsersScreen;