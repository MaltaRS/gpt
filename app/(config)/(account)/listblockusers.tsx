import React, { Fragment, useState } from "react";
import { useRouter } from "expo-router";
import { Search, X } from "lucide-react-native";
import {
  FlatList,
  HStack,
  Input,
  InputField,
  InputIcon,
  InputSlot,
  Pressable,
  Text,
  VStack,
  Icon,
} from "@/gluestackComponents";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { useBlockedUsers } from "@/hooks/useBlockedUsers";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unblockUser } from "@/connection/auth/UserConnection";
import { toast } from "burnt";
import { useToken } from "@gluestack-style/react";
import { useTranslation } from "react-i18next";

import { SavedSearchCard } from "@/components/tabs/search/savedCard";

const ListBlockUsersScreen = () => {
  const [primaryDefault, gray400] = useToken("colors", [
    "primaryDefault",
    "gray400",
  ]);

  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const router = useRouter();
  const iconColor = useToken("colors", "iconColor");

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
      // eslint-disable-next-line no-console
      console.error("Erro ao desbloquear usuário:", error);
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
        <VStack bgColor="$white" pl="$4" borderRadius={20} elevation={2}>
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
    <BaseContainer >
      <VStack gap="$4" flex={1} >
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
            <InputSlot  alignItems="center">
              <InputIcon>
                <Search size={18} color={iconColor} />
              </InputIcon>
            </InputSlot>

            <InputField
              placeholder={t("blocked.searchPlaceholder")}
              onChangeText={setSearchTerm}
              value={searchTerm}
            />

            {searchTerm ? (
              <InputSlot pr="$3">
                <Pressable onPress={() => setSearchTerm("")}>
                  <Icon as={X} size="md" color="$gray500" />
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
            <VStack bgColor="$background0" borderRadius={20} elevation={2} flex={1}>
              <FlatList
                data={filteredUsers}
                keyExtractor={(item: any) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }: { item: any }) => (
                  <Fragment>
                    <SavedSearchCard
                      id={item.id}
                      icon={item.icon}
                      name={item.name}
                      tags={item.tags ?? []}              // fallback seguro
                      price={0}
                      averageRating={0}
                      ratingCount={0}
                      isChecked={Boolean(item.verifiedAt)}
                      gender={item.gender ?? null}
                      pronouns={item.pronouns ?? null}
                      liked={false}
                      onLike={async () => {}}
                      // tocar no card abre o perfil (mesma navegação de antes)
                      onPress={() =>
                        router.push(`/myprofile?userUuid=${item.uuid}`)
                      }
                      // ✅ CTA vira "Desbloquear"
                      ctaLabel={
                        isUnblocking === item.id
                          ? t("blocked.unblocking")
                          : t("blocked.unblock")
                      }
                      ctaLoading={isUnblocking === item.id}
                      onCtaPress={() => handleUnblock(item.id)}
                      // estilização opcional por tela
                      style={{ paddingHorizontal: 4 }}
                    />
                  </Fragment>
                )}
              />
            </VStack>
          )}
        </VStack>
      </VStack>
    </BaseContainer>
  );
};

export default ListBlockUsersScreen;
