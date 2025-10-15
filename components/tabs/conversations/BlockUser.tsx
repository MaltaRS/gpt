import { Fragment, useEffect, useState } from "react";
import { SearchInput } from "@/components/ui/SearchInput";

import {Actionsheet, ActionsheetBackdrop, ActionsheetContent, ButtonIcon, ButtonText, Pressable, Spinner, Text, VStack, Box, useToken} from "@/gluestackComponents";

import { Button } from "@/components/ui/Button";
import { useTranslation } from "react-i18next";

import {
  Paragraph,
  Title,
} from "@/components/typography";

import Octicons from "@expo/vector-icons/Octicons";

import { useBlockUser } from "@/hooks/BlockUser";
import { isUserBlocked } from "@/connection/auth/UserConnection";
import { useQueryClient } from "@tanstack/react-query";
import { HeaderModal } from "@/components/ui/HeaderModal";

type BlockUserProps = {
  blockedId: string;
  blockedName: string;
  onClose: () => void;
  onBlock?: () => void;
  isBlocked?: boolean;
  showTrigger?: boolean;
  isOpen?: boolean;
};

export const BlockUser = ({
  blockedId,
  blockedName,
  onClose,
  onBlock,
  isBlocked: initialIsBlocked,
  showTrigger = true,
  isOpen: controlledIsOpen,
}: BlockUserProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [isOpen, setIsOpen] = useState(false);
  const [isBlocked, setIsBlocked] = useState<boolean | null>(null);

  const { block, unblock } = useBlockUser();

  useEffect(() => {
    const checkIfBlocked = async () => {
      if (initialIsBlocked !== undefined) {
        setIsBlocked(initialIsBlocked);
        return;
      }
      const blockedStatus = await isUserBlocked(blockedId);
      setIsBlocked(blockedStatus);
    };

    checkIfBlocked();
  }, [blockedId, initialIsBlocked]);

  const handleAction = () => {
    if (onBlock) {
      onBlock();
      return;
    }

    if (isBlocked) {
      unblock.mutate(blockedId, {
        onSuccess: () => {
          setIsBlocked(false);
          setIsOpen(false);
          onClose();
          queryClient.invalidateQueries({ queryKey: ["blockedUsers"] });
        },
      });
    } else {
      block.mutate(blockedId, {
        onSuccess: () => {
          setIsBlocked(true);
          setIsOpen(false);
          onClose();
          queryClient.invalidateQueries({ queryKey: ["blockedUsers"] });
        },
      });
    }
  };

  const modalOpen = controlledIsOpen !== undefined ? controlledIsOpen : isOpen;

  return (
    <Fragment>
      {showTrigger && (
        <Pressable onPress={() => setIsOpen(true)}>
          <VStack py="$3" px="$3">
            <Box flexDirection="row" alignItems="center" gap="$3">
              <Box width={16} ml="$1">
                <Octicons
                  name="circle-slash"
                  size={16}
                  color={isBlocked ? "$darkBlue500" : "$negative"}
                />
              </Box>
              <Paragraph color={isBlocked ? "$darkBlue500" : "$negative"}>
                {isBlocked
                  ? t("blockUser.trigger.unblock")
                  : t("blockUser.trigger.block")}
              </Paragraph>
            </Box>
          </VStack>
        </Pressable>
      )}

      <Actionsheet
        isOpen={modalOpen}
        onClose={() => {
          if (controlledIsOpen === undefined) setIsOpen(false);
          onClose();
        }}
      >
        <ActionsheetBackdrop />
        <ActionsheetContent  backgroundColor="$background0">

        <HeaderModal
            title={
                isBlocked
                ? t("blockUser.title.unblock", { name: blockedName })
                : t("blockUser.title.block", { name: blockedName })
            }
            titleAlign="left"
            reserveLeftSpace={false}
            titleSize="lg"
        />


          <VStack w="100%" px="$4" pt="$2" pb="$2" gap="$4">
            <Text fontSize="$sm" color="$gray600" fontFamily="Inter_400Regular">
              {isBlocked
                ? t("blockUser.description.unblock")
                : t("blockUser.description.block")}
            </Text>

            <VStack>
              <Button
                onPress={handleAction}
                isDisabled={block.isPending || unblock.isPending}
                bgColor={isBlocked ? "$primaryDefault" : "$negative"}
              >
                {block.isPending || unblock.isPending ? (
                  <ButtonIcon>
                    <Spinner color="white" />
                  </ButtonIcon>
                ) : (
                  <ButtonText>
                    {isBlocked
                      ? t("blockUser.action.unblock")
                      : t("blockUser.action.block")}
                  </ButtonText>
                )}
              </Button>

              <Pressable
                w="$full"
                mt="$3"
                p="$2"
                onPress={() => {
                  if (controlledIsOpen === undefined) setIsOpen(false);
                  onClose();
                }}
              >
                <ButtonText alignSelf="center" color="$text500">
                  {t("blockUser.cancel")}
                </ButtonText>
              </Pressable>
            </VStack>
          </VStack>
        </ActionsheetContent>
      </Actionsheet>
    </Fragment>
  );
};
