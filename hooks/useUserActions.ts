import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "burnt";
import { useBlockUser } from "./BlockUser";
import { complaintsService } from "@/connection/complaints/ComplaintsService";

interface UseUserActionsProps {
  userId: string;
  userUuid: string;
  userName: string;
  isBlocked: boolean;
  onBlockModalOpen?: () => void;
  onReportModalOpen?: () => void;
}

export const useUserActions = ({
  userId,
  userUuid,
  userName,
  isBlocked,
  onBlockModalOpen,
  onReportModalOpen,
}: UseUserActionsProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { block, unblock } = useBlockUser();

  const handleBlock = () => {
    if (!userId) return;
    const id = userId.toString();

    const onSuccess = () => {
      queryClient.setQueryData(
        ["isBlocked", userUuid],
        !isBlocked,
      );
      toast({
        title: isBlocked
          ? t("profile.unblockedSuccess")
          : t("profile.blockedSuccess"),
        haptic: "success",
      });
    };

    if (isBlocked) {
      unblock.mutate(id, { onSuccess });
    } else {
      onBlockModalOpen?.();
    }
  };

  const handleReport = () => {
    onReportModalOpen?.();
  };

  const submitBlock = () => {
    const id = userId.toString();
    const onSuccess = () => {
      queryClient.setQueryData(
        ["isBlocked", userUuid],
        true,
      );
      toast({
        title: t("profile.blockedSuccess"),
        haptic: "success",
      });
    };

    block.mutate(id, { onSuccess });
  };

  const submitReport = async (reason: string, description: string) => {
    try {
      await complaintsService.createComplaint({
        targetId: Number(userId),
        reason,
        description,
      });

      toast({
        title: t("report.success", "Denúncia enviada com sucesso!"),
        haptic: "success",
      });
    } catch (error) {
      console.error("Erro ao enviar denúncia:", error);
      toast({
        title: "Erro ao enviar denúncia",
        message: "Tente novamente",
        preset: "error",
      });
      throw error;
    }
  };

  return {
    handleBlock,
    handleReport,
    submitBlock,
    submitReport,
  };
};
