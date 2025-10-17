import React, { useMemo } from "react";
import { HStack, VStack, Box, Divider, useToken } from "@/gluestackComponents";
import { Label, SubTitle } from "@/components/typography";

import Answer from "@/assets/icons/appIcons/answer.svg";
import Config from "@/assets/icons/appIcons/config.svg";
import Refund from "@/assets/icons/appIcons/refund.svg";
import Schedule from "@/assets/icons/appIcons/schedule.svg";
import User from "@/assets/icons/appIcons/userAdd.svg";
import NewFeat from "@/assets/icons/appIcons/newFeat.svg";
import MessagePositive from "@/assets/icons/appIcons/messagePositive.svg";
import MessageNegative from "@/assets/icons/appIcons/messageNegative.svg";
import { Hand } from "lucide-react-native";

type NotificationKind =
  | "ANSWER" | "CONFIG" | "REFUND" | "SECURITY_ALERT" | "MESSAGE_EXPIRED"
  | "CONTACT" | "MESSAGE_POSITIVE" | "MESSAGE_NEGATIVE"
  | "PAYMENT_SUCCEEDED" | "PAYMENT_FAILED" | "FEATURE" | "WELCOME";

type NotificationCardProps = {
  title: string;
  description: string;
  type: NotificationKind;
  read: boolean;
};

function ColoredSvg({
  Comp,
  color,
  size = 18,
}: {
  Comp: React.ComponentType<any>;
  color: string;
  size?: number;
}) {
  return (
    <Comp
      width={size}
      height={size}
      color={color}
      stroke={color}
      fill={color}

    />
  );
}

export const NotificationCard = ({
  title,
  description,
  type,
  read,
}: NotificationCardProps) => {
  const iconColor = useToken("colors", "iconColor");
  const primaryDefault = useToken("colors", "primaryDefault");
  const primaryLight = useToken("colors", "primaryLight");


  const isUnread = !read;
  const currentIconColor = isUnread ? primaryDefault : iconColor;

  const typeIcons = useMemo(
    () => ({
      ANSWER: Answer,
      CONFIG: Config,
      REFUND: Refund,
      SECURITY_ALERT: Hand,         
      MESSAGE_EXPIRED: Schedule,
      CONTACT: User,
      MESSAGE_POSITIVE: MessagePositive,
      MESSAGE_NEGATIVE: MessageNegative,
      PAYMENT_SUCCEEDED: MessagePositive,
      PAYMENT_FAILED: MessageNegative,
      FEATURE: NewFeat,
      WELCOME: Hand,
    }),
    []
  );

  const SvgForType = (typeIcons[type] ?? Hand) as React.ComponentType<any>;

  return (
    <HStack
      gap="$4"
      alignItems="center"
      py="$2"
      px="$3"
      bg={isUnread ? "$background100" : "transparent"}
      borderWidth={isUnread ? 1 : 0}
      borderColor={isUnread ? "$primaryLight" : "transparent"}
      rounded="$md"
    >
      <Box width={28} height={28} alignItems="center" justifyContent="center">
        <ColoredSvg Comp={SvgForType} color={currentIconColor} size={20} />
      </Box>

      <VStack flex={1} gap="$1" mt="$2">
        <Label color={isUnread ? "$text900" : "$textPrimary"} fontWeight={isUnread ? "$bold" : "$normal"}>
          {title}
        </Label>
        <SubTitle size="sm" color={isUnread ? "$text800" : "$textSecondary"}>
          {description}
        </SubTitle>
        <Divider mt="$3" />
      </VStack>
    </HStack>
  );
};
