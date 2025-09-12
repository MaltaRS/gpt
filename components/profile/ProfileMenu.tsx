import { Text } from "@/gluestackComponents";
import { Colors } from "@/constants/Colors";
import { MoreVertical } from "lucide-react-native";

import AddCard from "@/assets/icons/appIcons/newCard.svg";
import Report from "@/assets/icons/appIcons/report.svg";
import { Octicons } from "@expo/vector-icons";

import { useBlockedUsers } from "@/hooks/useBlockedUsers";
import { ActionMenu, ActionMenuItem } from "@/components/ui/ActionMenu";

type ProfileMenuProps = {
  userId: string;
  isBlocked?: boolean;
  onBlock: () => void;
  onPayments: () => void;
  onReport: () => void;
};

export const ProfileMenu = ({
  userId,
  isBlocked: initialIsBlocked,
  onBlock,
  onPayments,
  onReport,
}: ProfileMenuProps) => {
  const { data: blockedUsers = [] } = useBlockedUsers();

  const isBlocked =
    blockedUsers.some((user) => user.id === userId) || initialIsBlocked;

  const items: ActionMenuItem[] = [
    {
      key: "payments",
      label: "Pagamentos",
      icon: <AddCard width={16} height={16} />,
      onPress: onPayments,
    },
    {
      key: "report",
      label: "Denunciar",
      icon: <Report width={17} height={17} />,
      onPress: onReport,
      danger: true,
    },
    {
      key: "block",
      label: isBlocked ? "Desbloquear" : "Bloquear",
      icon: (
        <Octicons
          name="circle-slash"
          size={14}
          color={isBlocked ? "#00A8FF" : "#D32F2F"}
        />
      ),
      onPress: onBlock,
      danger: !isBlocked, 
    },
  ];

  return (
    <ActionMenu
      placement="bottom right"
      items={items}
      triggerIcon={<MoreVertical size={18} color={Colors.gray800} />}
    />
  );
};