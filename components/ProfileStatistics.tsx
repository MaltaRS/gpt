import { StyleSheet } from "react-native";
import {
    Text,
    VStack,
    HStack,
    Box as GlueBox,
} from "@/gluestackComponents";
import Entypo from '@expo/vector-icons/Entypo';
import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from "@/constants/Colors";
import TitleInfo from "@/components/utils/TitleInfo";

import { Star, MessageCircle, Award, Clock, CheckCircle, XCircle, TrendingUp, TrendingDown } from "lucide-react-native";


const MetricCard = ({ title, number, change, icon: Icon, color = "#333333", isPositive = true }) => (
    <GlueBox style={styles.metricCard}>
        <HStack justifyContent="space-between" alignItems="flex-start">
            <VStack flex={1}>
                <Text fontSize={12} fontFamily="$Inter_500Medium" color="$gray500" mb="$1">
                    {title}
                </Text>
                <Text fontSize={18} fontFamily="$Inter_600SemiBold" color="$gray700">
                    {number}
                </Text>
                <HStack alignItems="center" space="xs" mt="$1">
                    {isPositive ? (
                        <TrendingUp size={12} color="#00C853" />
                    ) : (
                        <TrendingDown size={12} color="#FF3B30" />
                    )}
                    <Text 
                        fontSize={11} 
                        fontFamily="$Inter_500Medium" 
                        color={isPositive ? "#00C853" : "#FF3B30"}
                    >
                        {change}
                    </Text>
                </HStack>
            </VStack>
            <GlueBox style={[styles.metricIconContainer, { backgroundColor: color + '15' }]}>
                <Icon size={20} color={color} />
            </GlueBox>
        </HStack>
    </GlueBox>
);

const StatusCard = ({ title, favorite, messages, score }) => (
    <GlueBox style={styles.statusCard}>
        <Text fontSize={13} fontFamily="$Inter_600SemiBold" color="#333333" mb="$3">
            {title}
        </Text>
        <VStack space="sm">
            <HStack justifyContent="space-between" alignItems="center">
                <HStack alignItems="center" space="xs">
                    <Star name="star-outlined" size={14} color={Colors.gray500} />
                    <Text fontSize={12} fontFamily="$Inter_400Regular" color="$gray700">
                        Favoritado
                    </Text>
                </HStack>
                <Text fontSize={14} fontFamily="$Inter_600SemiBold" color="$gray700">
                    {favorite}
                </Text>
            </HStack>
            <HStack justifyContent="space-between" alignItems="center">
                <HStack alignItems="center" space="xs">
                    <MessageCircle name="message-square" size={14} color={Colors.gray500} />
                    <Text fontSize={12} fontFamily="$Inter_400Regular" color="$gray700">
                        Mensagens
                    </Text>
                </HStack>
                <Text fontSize={14} fontFamily="$Inter_600SemiBold" color="$gray700">
                    {messages}
                </Text>
            </HStack>
            <HStack justifyContent="space-between" alignItems="center">
                <HStack alignItems="center" space="xs">
                    <Award name="assessment" size={14} color={Colors.gray500} />
                    <Text size="xs" fontFamily="$Inter_400Regular" color="$gray700">
                        Nota
                    </Text>
                </HStack>
                <Text size="sm" fontFamily="$Inter_600SemiBold" color="$gray700">
                    {score}
                </Text>
            </HStack>
        </VStack>
    </GlueBox>
);

export default function ProfileStatisticsLayout4() {
    return (
        <VStack gap="$4">
            <TitleInfo title="Últimos 7 dias" />
            
            <VStack space="sm">
                <HStack space="sm" justifyContent="space-between">
                    <MetricCard
                        title="Favoritado"
                        number="398"
                        change="+12%"
                        icon={Star}
                        color="#FFD700"
                        isPositive={true}
                    />
                    <MetricCard
                        title="Nota"
                        number="4.8/5"
                        change="+8%"
                        icon={Award}
                        color="#00C853"
                        isPositive={true}
                    />
                </HStack>

                <HStack space="sm" justifyContent="space-between">
                    <MetricCard
                        title="Resposta Média"
                        number="15min"
                        change="-5%"
                        icon={Clock}
                        color="#007AFF"
                        isPositive={false}
                    />
                    <MetricCard
                        title="Mensagens"
                        number="89"
                        change="+15%"
                        icon={MessageCircle}
                        color="#FF9500"
                        isPositive={true}
                    />
                </HStack>
            </VStack>    
            <TitleInfo title="Geral" />
            <VStack space="sm" >
                <StatusCard
                    title="Métricas desde 20/04/2025"
                    favorite="342"
                    messages="23"
                    score="15"
                />
            </VStack>
        </VStack>
    );
}

const styles = StyleSheet.create({
    metricCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.gray200,
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    statusCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.gray200,
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    metricIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    }
});