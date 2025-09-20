import { View, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

import { 
    Text,
    VStack,
    HStack,
    Heading,
    Box,
    Button,
    ButtonText
} from "@/gluestackComponents";

import AntDesign from '@expo/vector-icons/AntDesign';

interface ModalComponentProps {
    userName?: string;
    onCancel?: () => void;
    onDelete?: () => void;
}

interface TextOptionsProps {
    name: string;
    onPress?: () => void;
}

export default function ModalScreen() {
    const { t } = useTranslation();

    const ModalComponent = ({ userName = "", onCancel, onDelete }: ModalComponentProps) => {
        return (
            <View style={{}}>
                <HStack
                    style={{
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        marginTop: 20 
                    }} 
                    className="bg-white mr-4"
                >
                    <VStack style={{ marginLeft: 12, width: '100%' }}>
                        <Heading size="md" className="mb-4">
                            {t("modalScreen.cancelMessage")}
                        </Heading>
                        
                        <Text size={17}>
                            {t("modalScreen.cancelConfirmation", { userName })}
                        </Text>            
                    </VStack>

                    <VStack className="mb-6">
                        <Heading size={24} className="mb-4">
                            {t("modalScreen.cancelMessage")}
                        </Heading>
                    </VStack>
                </HStack>

                <Box style={{ 
                    width: '100%', 
                    alignItems: 'center', 
                    justifyContent: 'center'
                }}>
                    <Button 
                        style={{
                            width: 356, 
                            height: 48,
                            backgroundColor: '#C82844', 
                            borderRadius: 40, 
                            marginTop: 20
                        }}
                        onPress={onDelete}
                    >
                        <ButtonText size={19}>
                            {t("modalScreen.deleteConversations")}
                        </ButtonText>
                    </Button>
                </Box>

                <View style={{
                    width: '100%', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    marginTop: 10
                }}>
                    <Text onPress={onCancel}>
                        {t("modalScreen.cancel")}
                    </Text>            
                </View>
            </View>
        );
    };

    const TextOptions = ({ name, onPress }: TextOptionsProps) => {
        return (
            <View> 
                <HStack
                    style={{
                        padding: 15, 
                        borderRadius: 10,
                        alignItems: 'center', 
                        width: '100%', 
                        justifyContent: 'space-between', 
                    }}  
                    className="bg-white mr-4"
                >
                    <HStack style={{
                        alignItems: 'center', 
                        justifyContent: 'space-between'
                    }}>
                        <VStack space="xs" style={{ marginLeft: 12 }}>
                            <Text onPress={onPress}>{name}</Text>
                        </VStack>
                    </HStack>

                    <AntDesign name="right" size={24} color="black" />
                </HStack>
            </View>
        );
    };

    // Array de opções de denúncia
    const reportOptions = [
        {
            key: 'inappropriateBehavior',
            label: t("modalScreen.reportOptions.inappropriateBehavior")
        },
        {
            key: 'harassment',
            label: t("modalScreen.reportOptions.harassment")
        },
        {
            key: 'offensiveContent',
            label: t("modalScreen.reportOptions.offensiveContent")
        },
        {
            key: 'identityFraud',
            label: t("modalScreen.reportOptions.identityFraud")
        },
        {
            key: 'scamFraud',
            label: t("modalScreen.reportOptions.scamFraud")
        }
    ];

    const handleReportOption = (optionKey: string) => {
        console.log('Selected report option:', optionKey);
        // Implementar lógica de seleção da opção
    };

    const handleCancelMessage = () => {
        console.log('Cancel message action');
        // Implementar lógica de cancelamento
    };

    const handleDeleteConversations = () => {
        console.log('Delete conversations action');
        // Implementar lógica de exclusão
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: '#fff' }}>
            <View style={{ flex: 1, backgroundColor: '#FFF' }}>
                <VStack style={{ marginTop: 20 }}>
                    <VStack style={{ width: '100%', padding: 15 }}>
                        <Heading size="md">
                            {t("modalScreen.reportUser")}
                        </Heading>
                        <Text>
                            {t("modalScreen.reportDescription")}
                        </Text>
                    </VStack>

                    {/* Renderizar opções de denúncia dinamicamente */}
                    {reportOptions.map((option) => (
                        <TextOptions
                            key={option.key}
                            name={option.label}
                            onPress={() => handleReportOption(option.key)}
                        />
                    ))}

                    {/* Modal de cancelamento com exemplo de usuário */}
                    <ModalComponent
                        userName="Virgínia Fonseca"
                        onCancel={handleCancelMessage}
                        onDelete={handleDeleteConversations}
                    />
                </VStack>
            </View>
        </ScrollView>
    );
}
