import { Text, VStack, HStack, Box as GlueBox, useToken, Icon } from "@/gluestackComponents";
import { useTranslation } from "react-i18next";
import TitleInfo from "@/components/ui/TitleInfo";
import {
  Star,
  MessageCircle,
  Eye,
  TrendingUp,
  TrendingDown,
  Heart,
} from "lucide-react-native";
import { Last7Days } from "@/connection/auth/UserConnection";
import { User } from "@/Context/AuthProvider";
import { formatDate } from "@/utils/formatters";
import { Description, Paragraph, Title } from "../typography";
import React, { useMemo } from "react";

type MetricCardProps = {
  title: string;
  number: string;
  change: string;
  icon: React.ElementType;     
  color?: string;               
  isPositive?: boolean;
};

const MetricCard = ({
  title,
  number,
  change,
  icon: IconCmp,
  color = "$error500",
  isPositive = true,
}: MetricCardProps) => {
  const tokenKey = color.startsWith("$") ? color.slice(1) : null;
  const [resolvedHex] = useToken("colors", [tokenKey ?? "transparent"]);
  const iconHex = tokenKey ? resolvedHex : color;
  const iconBgHex = iconHex && iconHex.startsWith("#") ? `${iconHex}26` : undefined;

  return (
    <GlueBox
      flex={1}
      bgColor="$background100"
      borderRadius={12}
      borderWidth={1}
      borderColor="$surface"
      py={16}
      px={16}
    >
      <HStack justifyContent="space-between" alignItems="flex-start">
        <VStack flex={1}>
          <Paragraph size="md" mb="$1">
            {title}
          </Paragraph>
          <Title fontSize={18}>{number}</Title>

          <HStack alignItems="center" space="xs" mt="$1">
            {isPositive ? (
              <Icon as={TrendingUp} size="xs" color="$green500" />
            ) : (
              <Icon as={TrendingDown} size="xs" color="$negative" />
            )}
            <Paragraph fontSize={11} color={isPositive ? "$green500" : "$negative"}>
              {change}%
            </Paragraph>
          </HStack>
        </VStack>

        <GlueBox
          w={36}
          h={36}
          borderRadius={18}
          alignItems="center"
          justifyContent="center"
          style={iconBgHex ? { backgroundColor: iconBgHex } : undefined}
        >
          <Icon as={IconCmp} />
        </GlueBox>
      </HStack>
    </GlueBox>
  );
};

const StatusCard = ({
  title,
  favorite,
  messages,
  score,
  t,
}: {
  title: string;
  favorite: string;
  messages: string;
  score: string;
  t: (key: string) => string;
}) => (
  <GlueBox
    bgColor="$background100"
    borderRadius={12}
    borderWidth={1}
    borderColor="$surface"
    py={16}
    px={16}
  >
    <Title size="sm" mb="$3">
      {title}
    </Title>

    <VStack space="sm">
      <HStack justifyContent="space-between" alignItems="center">
        <HStack alignItems="center" space="sm">
          <Icon as={Heart} />
          <Paragraph size="sm">{t("profileStatistics.favorited")}</Paragraph>
        </HStack>
        <Title size="sm">{favorite}</Title>
      </HStack>

      <HStack justifyContent="space-between" alignItems="center">
        <HStack alignItems="center" space="sm">
          <Icon as={MessageCircle} />
          <Paragraph size="sm">{t("profileStatistics.messages")}</Paragraph>
        </HStack>
        <Title size="sm">{messages}</Title>
      </HStack>

      <HStack justifyContent="space-between" alignItems="center">
        <HStack alignItems="center" space="sm">
          <Icon as={Star} />
          <Paragraph size="sm">{t("profileStatistics.rating")}</Paragraph>
        </HStack>
        <Title size="sm">{score}</Title>
      </HStack>
    </VStack>
  </GlueBox>
);

export const ProfileStatistics = ({
  last7Days,
  user,
}: {
  last7Days?: Last7Days;
  user: User;
}) => {
  const { t } = useTranslation();

  return (
    <VStack gap="$4">
      <TitleInfo title={t("profileStatistics.last7Days")} />

      <VStack space="sm">
        <HStack space="sm" justifyContent="space-between">
          <MetricCard
            title={t("profileStatistics.favorited")}
            number={last7Days?.favorites?.toString() ?? "0"}
            change={last7Days?.favoritesVariation?.toString() ?? "0"}
            icon={Heart}
            color="$error500"
            isPositive
          />
          <MetricCard
            title={t("profileStatistics.rating")}
            number={((last7Days?.rating ?? 0) / 2).toString()}
            change={last7Days?.ratingVariation?.toString() ?? "0"}
            icon={Star}
            color="$yellow400"
            isPositive
          />
        </HStack>

        <HStack space="sm" justifyContent="space-between">
          <MetricCard
            title={t("profileStatistics.views")}
            number={Math.round(last7Days?.views ?? 0).toString()}
            change={(last7Days?.viewsVariation ?? 0).toFixed(0)}
            icon={Eye}
            color="$green500"
            isPositive={false}
          />
          <MetricCard
            title={t("profileStatistics.messages")}
            number={last7Days?.messages?.toString() ?? "0"}
            change={last7Days?.messagesVariation?.toString() ?? "0"}
            icon={MessageCircle}
            color="$darkBlue500"
            isPositive
          />
        </HStack>
      </VStack>

      <TitleInfo title={t("profileStatistics.general")} />
      <VStack space="sm">
        <StatusCard
          title={t("profileStatistics.metricsSince", { date: formatDate(user.createdAt) })}
          favorite={user.favoriteCount?.toString() ?? "0"}
          messages={user.messageCount?.toString() ?? "0"}
          score={((user.averageRating ?? 0) / 2).toString()}
          t={t}
        />
      </VStack>
    </VStack>
  );
};
