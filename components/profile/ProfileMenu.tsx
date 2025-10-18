import { useToken, Icon } from "@/gluestackComponents";
import { MoreVertical, CreditCard } from "lucide-react-native";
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

  // HEX para ícones
  const iconColorHex      = useToken("colors", "iconColor");
  const primaryDefaultHex = useToken("colors", "primaryDefault");
  const negativeHex       = useToken("colors", "negative");

  // tokens string (para texto dos itens)
  const primaryDefaultToken = "$primaryDefault";
  const negativeToken       = "$negative";

  const isBlocked =
    blockedUsers.some((user) => user.id === userId) || initialIsBlocked;

  const items: ActionMenuItem[] = [
    {
      key: "payments",
      label: t("profile.menu.payments"),
      icon: <Icon as={CreditCard} color={iconColorHex} />,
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
      labelColorToken: isBlocked ? "$primaryDefault" : "$negative", 
      icon: (
        <Octicons
          name="circle-slash"
          size={14}
          color={isBlocked ? primaryDefaultHex : negativeHex}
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
      triggerIcon={<MoreVertical size={18} color={iconColorHex} />}
    />
  );
};
