import { Text, useToken } from "@/gluestackComponents";
import { Colors } from "@/constants/Colors";
import { MoreVertical } from "lucide-react-native";

import AddCard from "@/assets/icons/appIcons/newCard.svg";
import Report from "@/assets/icons/appIcons/report.svg";
import { Octicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation();
  const { data: blockedUsers = [] } = useBlockedUsers();

  const negative = useToken("colors", "negative" );
  const text800 = useToken("colors", "text800" );
  const primaryDefault = useToken("colors", "primaryDefault" );


  const isBlocked =
    blockedUsers.some((user) => user.id === userId) || initialIsBlocked;

  const items: ActionMenuItem[] = [
    {
      key: "payments",
      label:t("profile.menu.payments"),
      icon: <AddCard width={16} height={16} />,
      onPress: onPayments,
    },
    {
      key: "report",
      label: t("profile.menu.report"),
      icon: <Report width={17} height={17} />,
      onPress: onReport,
      danger: true,
    },
    {
      key: "block",
      label: isBlocked ? t("profile.menu.unblock") : t("profile.menu.block"),
      icon: (
        <Octicons
          name="circle-slash"
          size={14}
          color={isBlocked ? primaryDefault: negative }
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
      triggerIcon={<MoreVertical size={18} color={text800} />}
    />
  );
};