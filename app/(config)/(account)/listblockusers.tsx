import React, { Fragment, useEffect, useState } from "react";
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

  const { data: blockedUsers = [], isLoading, isFetching, refetch } = useBlockedUsers();
  const showSkeleton = isLoading || (isFetching && !isLoading);

  // 3) Delay para esconder o skeleton (evita flicker)
  const SKELETON_MIN_MS = 350; 
  const [showSkeletonDelayed, setShowSkeletonDelayed] = useState<boolean>(false);


  useEffect(() => {
    if (showSkeleton) {
      // Se entrou em loading/refetch, mostra imediatamente
      setShowSkeletonDelayed(true);
      return;
    }
    // Se parou de carregar, espera um pouco antes de esconder
    const timer = setTimeout(() => setShowSkeletonDelayed(false), SKELETON_MIN_MS);
    return () => clearTimeout(timer);
  }, [showSkeleton]);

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
      <VStack bgColor="$background0"  elevation={2}  gap="$4"   >   
          {[1, 2, 3].map((item) => (
            <HStack
              key={item}
                    
              alignItems="center"
              justifyContent="space-between"
            >                           

            
            <HStack alignItems="center">

              <SkeletonBox width={62} height={62}  borderRadius={500} />
              <VStack gap="$2" ml={15}>
                  <SkeletonBox width={100} height={18} />
                  <SkeletonBox width={50} height={16} />
              </VStack>
            </HStack>
 
              <SkeletonBox width={80} height={36} borderRadius={20}  />  
            </HStack>
          ))}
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

          {showSkeletonDelayed ? (
            <LoadingSkeleton />
          ) : filteredUsers.length === 0 ? (
            <VStack alignItems="center" py="$8">
              <Paragraph>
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
