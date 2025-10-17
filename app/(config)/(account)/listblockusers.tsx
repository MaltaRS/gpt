import React, { Fragment, useState } from "react";
import { useToken } from "@gluestack-style/react";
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
import { SearchInput } from "@/components/ui/SearchInput";
import { Tag, ProfileName, Price, Paragraph } from "@/components/typography";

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
  const [text700, background100] = useToken("colors", ["text700", "background100"]);
  const { t } = useTranslation();
  const iconColor = useToken("colors", "primaryDefault");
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
      user.name.toLowerCase().includes(searchTerm.toLowerCase())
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
        <VStack bgColor="$background0" pl="$4" borderRadius={20} elevation={2}>
          {[1, 2, 3].map((item) => (
            <HStack
              key={item}
              py="$4"
              pr="$4"
              alignItems="center"
              justifyContent="space-between"
            >
              <SkeletonBox width={180} height={24} />
              <SkeletonBox width={80} height={32} borderRadius="$lg" />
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
          <SearchInput
            placeholder={t("blocked.searchPlaceholder")}
            onChangeText={setSearchTerm}
            value={searchTerm}
            debounceMs={400}
          />

          {isLoading ? (
            <LoadingSkeleton />
          ) : filteredUsers.length === 0 ? (
            <VStack alignItems="center" py="$8">
              <Paragraph
              >
                {searchTerm ? t("blocked.noSearchResults") : t("blocked.noBlockedUsers")}
              </Paragraph>
            </VStack>
          ) : (
            <VStack flex={1}>
              <FlatList
                data={filteredUsers}
                renderItem={({ item }: { item: any }) => (
                  <Fragment>
                    <HStack
                      w="100%"
                      alignItems="center"
                      justifyContent="space-between"
                      py="$2"
                    >
                      <HStack alignItems="center" gap="$3">
                        <Avatar>
                          <AvatarFallbackText>{item.name}</AvatarFallbackText>
                          <AvatarImage
                            source={{ uri: item.icon }}
                            alt={`Foto de perfil de ${item.name}`}
                          />
                        </Avatar>

                        <VStack gap={3}>
                          <HStack alignItems="center">
                            <ProfileName size="md">{item.name}</ProfileName>
                            {item.verifiedAt && (
                              <MaterialIcons
                                style={{ paddingLeft: 4 }}
                                name="verified"
                                size={14}
                                color={iconColor}
                              />
                            )}
                          </HStack>

                          <Paragraph>@{item.username}</Paragraph>
                        </VStack>
                      </HStack>

                      {/* Botão UNBLOCK agora dentro de um Pressable */}
                      <Pressable
                        onPress={() => handleUnblock(item.id)}
                        disabled={isUnblocking === item.id}
                      >
                        <HStack
                          alignItems="center"
                          justifyContent="center"
                          py="$2"
                          px="$3"
                          maxWidth={136}
                          w="$full"
                          bg="$primaryDefault"
                          borderRadius="$full"
                        >
                          <Price size="sm">
                            {isUnblocking === item.id
                              ? t("blocked.unblocking")
                              : t("blocked.unblock")}
                          </Price>
                        </HStack>
                      </Pressable>
                    </HStack>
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
