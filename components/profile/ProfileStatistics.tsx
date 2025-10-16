import {Text, VStack, HStack, Box as GlueBox, useToken, Icon} from "@/gluestackComponents";
import { useTranslation } from "react-i18next";

import { Colors } from "@/constants/Colors";

import TitleInfo from "@/components/ui/TitleInfo";

import {
    Star,
    MessageCircle,
    Award,
    Eye,
    TrendingUp,
    TrendingDown,
    Heart,
} from "lucide-react-native";
import { Last7Days } from "@/connection/auth/UserConnection";
import { User } from "@/Context/AuthProvider";
import { formatDate } from "@/utils/formatters";
import { Description, Paragraph, Title } from "../typography";

const MetricCard = ({
    title,
    number,
    change,
    icon: Icon,
    color = "$backgroundDarkError",
    isPositive = true,
}: {
    title: string;
    number: string;
    change: string;
    icon: React.ElementType;
    color?: string;
    isPositive?: boolean;
}) => (
    <GlueBox
        flex={1}
        bgColor="$background0"
        borderRadius={12}
        borderWidth={1}
        borderColor="$border200"
        py={16}
        px={16}
    >
        <HStack justifyContent="space-between" alignItems="flex-start">
            <VStack flex={1}>
                <Paragraph
                    fontSize={12}
                    mb="$1"
                >
                    {title}
                </Paragraph>
                <Title
                    fontSize={18}
                >
                    {number}
                </Title>
                <HStack alignItems="center" space="xs" mt="$1">
                    {isPositive ? (                     
                        <TrendingUp size={12} color={Colors.gray500} />
                    ) : (
                        <TrendingDown size={12} color="red" />
                    )}
                    <Paragraph
                        fontSize={11}
                        color={isPositive ? "$green500" : "$error500"}
                    >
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
                bgColor={color + "15"}
            >
                <Icon size={20} color={color} />
            </GlueBox>
        </HStack>
    </GlueBox>
);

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
        bgColor="$background0"
        borderRadius={12}
        borderWidth={1}
        borderColor="$border200"
        py={16}
        px={16}
    >
        <Title
            size="sm" 
            mb="$3"
        >
            {title}
        </Title>
        <VStack space="sm">

            <HStack justifyContent="space-between" alignItems="center">
                <HStack alignItems="center" space="xs">
                    <Icon as={Heart}  />                   
                    <Description
                        size="xs" >
                        {t("profileStatistics.favorited")}
                    </Description>
                </HStack>
                    <Title 
                        size="xs" >
                        {favorite}
                    </Title>
            </HStack>

            <HStack justifyContent="space-between" alignItems="center">
                <HStack alignItems="center" space="xs">
                    <Icon as={MessageCircle}  />
                    <Description
                        size="xs" >
                        {t("profileStatistics.messages")}
                    </Description>
                </HStack>
                <Title
                    size="xs" >
                    {messages}
                </Title>
            </HStack>
            <HStack justifyContent="space-between" alignItems="center">
                <HStack alignItems="center" space="xs">
                    <Icon as={Star} />
                    <Description
                        size="xs" >
                        {t("profileStatistics.rating")}
                    </Description>
                </HStack>
                <Title
                    size="xs">
                    {score}
                </Title>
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
                        number={last7Days?.favorites.toString() ?? "0"}
                        change={last7Days?.favoritesVariation.toString() ?? "0"}
                        icon={Heart}
                        color="$error500"
                        isPositive={true}
                    />
                    <MetricCard
                        title={t("profileStatistics.rating")}
                        number={((last7Days?.rating ?? 0) / 2).toString()}
                        change={last7Days?.ratingVariation.toString() ?? "0"}
                        icon={Star}
                        color="$yellow400"
                        isPositive={true}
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
                        number={last7Days?.messages.toString() ?? "0"}
                        change={last7Days?.messagesVariation.toString() ?? "0"}
                        icon={MessageCircle}
                        color="$darkBlue500"
                        isPositive={true}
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
