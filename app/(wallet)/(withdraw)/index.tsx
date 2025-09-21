import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    View,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    Animated,
    Alert,
    Dimensions,
} from "react-native";
import { Notice } from "@/components/ui/Notice";
import { Caption, 
    Title, 
    Paragraph,
    Label, TabText   } from "@/components/typography";

import {
    HStack,
    VStack,
    Text,
    ButtonText,
    Box,
    Input,
    InputField,
    Divider
} from "@/gluestackComponents";


import { BaseContainer } from "@/components/ui/BaseContainer";
import { Colors } from "@/constants/Colors";
import { useRouter } from "expo-router";

import { useBalance } from "@/providers/BalanceProvider";
import { formatCurrency } from "@/utils/formatters";

import { Button } from "@/components/ui/Button";
import HeaderContainer from "@/components/ui/HeaderContainer";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

const WithdrawScreen = () => {
    const { t } = useTranslation();
    const [amount, setAmount] = useState("");
    const router = useRouter();

    const [selectedMethod, setSelectedMethod] = useState("pix");
    const [pixKey, setPixKey] = useState("");
    const [bankData, setBankData] = useState({ bank: "", agency: "", account: "", cpf: "" });
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const loadSavedData = async () => {
            try {
                const savedPixKey = await AsyncStorage.getItem("pixKey");
                if (savedPixKey) setPixKey(savedPixKey);
                const savedBankData = await AsyncStorage.getItem("bankData");
                if (savedBankData) setBankData(JSON.parse(savedBankData));
            } catch (e) { }
        };
        loadSavedData();
    }, []);

    useEffect(() => {
        AsyncStorage.setItem("pixKey", pixKey).catch(() => {});
    }, [pixKey]);

    useEffect(() => {
        AsyncStorage.setItem("bankData", JSON.stringify(bankData)).catch(() => {});
    }, [bankData]);

    const { balance, isLoading: isBalanceLoading } = useBalance();
    const formattedBalance = balance !== null ? formatCurrency(balance / 100) : "R$ 0,00";

    // Animation refs
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;
    const successAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
            Animated.spring(slideAnim, { toValue: 0, tension: 40, friction: 10, useNativeDriver: true }),
        ]).start();
    }, []);

    const handleWithdraw = async () => {
        if (!amount || parseFloat(amount.replace(",", ".")) <= 0) {
            Alert.alert(t("withdraw.errorTitle"), t("withdraw.validation.invalidAmount"));
            return;
        }
        if (selectedMethod === "pix" && !pixKey) {
            Alert.alert(t("withdraw.errorTitle"), t("withdraw.validation.pixRequired"));
            return;
        }
        if (selectedMethod === "bank" && (!bankData.bank || !bankData.agency || !bankData.account)) {
           Alert.alert(t("withdraw.errorTitle"), t("withdraw.validation.bankRequired"));

            return;
        }
        setIsLoading(true);
        try {
            await simulateProcessing();
            setShowSuccess(true);
            animateSuccess();
        } catch {
            Alert.alert(t("withdraw.errorTitle"), t("withdraw.processing.error"));

        } finally {
            setIsLoading(false);
        }
    };

    const simulateProcessing = async () => {
        const steps = [
            t("withdraw.processing.steps.validating"),
            t("withdraw.processing.steps.connectingBank"),
            t("withdraw.processing.steps.processing"),
            t("withdraw.processing.steps.confirming"),
        ];

        for (const step of steps) {
            await new Promise((resolve) => setTimeout(resolve, 700));
        }
    };

    const animateSuccess = () => {
        Animated.sequence([
            Animated.spring(successAnim, { toValue: 1, tension: 90, friction: 7, useNativeDriver: true }),
            Animated.delay(2200),
            Animated.timing(successAnim, { toValue: 0, duration: 350, useNativeDriver: true }),
        ]).start(() => {
            setShowSuccess(false);
            resetForm();
        });
    };

    const resetForm = () => {
        setAmount("");
        setPixKey("");
        setBankData({ bank: "", agency: "", account: "", cpf: "" });
        setSelectedMethod("pix");
    };

    const handleAmountChange = (text: string) => {
        let cleanedText = text.replace(/[^0-9.,]/g, '').replace(',', '.');
        const numericValue = parseFloat(cleanedText);
        if (!isNaN(numericValue)) setAmount(formatCurrency(numericValue));
        else setAmount('');
    };

    const CheckboxOption = ({ method, title, subtitle, fee, time, icon }) => (
        <TouchableOpacity
            accessible
            accessibilityRole="button"
            accessibilityState={{ selected: selectedMethod === method }}
            style={[
                styles.checkboxContainer,
                selectedMethod === method && styles.checkboxContainerSelected
            ]}
            onPress={() => setSelectedMethod(method)}
            activeOpacity={0.85}
        >
            <HStack alignItems="center" space="md">
                
                <Box
                  style={[
                    styles.iconContainer,
                    selectedMethod === method && styles.SelectIconContainer,
                  ]}
                >
                  {icon}
                </Box>

                <VStack>
                    <Text style={[
                        styles.checkboxTitle,
                        selectedMethod === method && styles.selectedText
                    ]}>{title}</Text>
                    <Text style={[
                        styles.checkboxSubtitle,
                        selectedMethod === method && styles.selectedText
                    ]}>{subtitle}</Text>
                    <HStack space="md">
                        <Text style={selectedMethod === method ? styles.selectedTag : styles.checkboxTag}>{fee}</Text>
                        <Text style={selectedMethod === method ? styles.selectedTag : styles.checkboxTag}>{time}</Text>
                    </HStack>
                </VStack>
            </HStack>
        </TouchableOpacity>
    );

    if (isLoading) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.loadingContainer}>
                    <Animated.View style={[styles.loadingContent, { opacity: fadeAnim }]}>
                        <View style={styles.loadingSpinner}>
                            <Icon name="bank-transfer" size={60} color={Colors.primaryDefault} />
                        </View>
                        <Text style={styles.loadingTitle}>{t("withdraw.processing.title")}</Text>
                        <Text style={styles.loadingText}>{t("withdraw.processing.subtitle")}</Text>         
                        <View style={styles.loadingProgress}>
                            <View style={styles.progressDots}>
                                {[0, 1, 2, 3].map((i) => (
                                    <Animated.View key={i} style={[
                                        styles.progressDot,
                                        { opacity: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }
                                    ]} />
                                ))}
                            </View>
                        </View>
                    </Animated.View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <BaseContainer>
            <VStack gap="$4" >
                <HeaderContainer title={t("withdraw.title")} />

                <Box style={styles.card} >
                    <VStack alignItems="center" >
                        <Paragraph size="xs">{t("withdraw.availableBalance")}</Paragraph>

                        <Text style={styles.balanceAmount}>
                            {isBalanceLoading ? t("common.loading") : formattedBalance}
                        </Text>
                        <HStack style={styles.balanceActions}>
                            <TouchableOpacity
                                onPress={() => router.push({ pathname: "/(wallet)/extract" })}
                                style={styles.balanceAction}
                            >
                                <MaterialIcons name="history" size={18} color={Colors.gray500} />
                                <Text size="xs">{t("withdraw.history")}</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity style={styles.balanceAction}>
                                <Icon name="refresh" size={18} color={Colors.gray500} />
                                <Text size="xs">{t("historicbalance.update")}</Text>
                            </TouchableOpacity>
                        </HStack>
                    </VStack>
                </Box>

              <Animated.View style={[{ marginTop: -2, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]} >
                <VStack gap="$4">
                <Label>{t("withdraw.amountLabel")}</Label>
                 <Input variant="outline">
                    <TextInput
                    style={styles.amountInput}
                    placeholder=" R$"
                    keyboardType="numeric"
                    value={amount}
                    onChangeText={handleAmountChange}
                    />
                 </Input>

            <HStack gap="$2" flexDirection="row" justifyContent="space-between">
                {([0.10, 0.25, 0.50, 0.75, 1.00] as const).map((pct) => {
                const label = `${Math.round(pct * 100)}%`;

                // calcula se esta pílula deve aparecer selecionada
                const numericAmount =
                    Number(
                    String(amount)
                        .replace(/[^\d.,-]/g, "")
                        .replace(/\./g, "")
                        .replace(",", ".")
                    ) || 0;

                const currentPct =
                    balance != null && balance > 0 ? numericAmount / (balance / 100) : null;

                const selected =
                    currentPct != null ? Math.abs(currentPct - pct) < 0.001 : false;

                return (
                    <TouchableOpacity
                    key={pct}
                    activeOpacity={0.9}
                    style={[styles.pill, selected && styles.pillSelected]}
                    onPress={() => {
                        if (balance !== null) {
                        const value = (balance / 100) * pct;
                        setAmount(formatCurrency(value));
                        }
                    }}
                    >
                    <TabText style={[styles.pillText, selected && styles.pillTextSelected]}>
                        {label}
                    </TabText>
                    </TouchableOpacity>
                );
                })}
            </HStack>
            </VStack>
            </Animated.View>

                        <Divider />

                <Animated.View style={{ marginTop: -2, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    <VStack gap="$4">
                        <Label>{t("withdraw.method.label")}</Label>

                        <HStack gap="$4" >
                           <CheckboxOption
                                method="pix"
                                title={t("withdraw.method.pix.title")}
                                subtitle={t("withdraw.method.pix.subtitle")}
                                fee={t("withdraw.method.pix.fee")}
                                icon={<MaterialIcons name="pix" size={18} color={selectedMethod === 'pix' ? '#fff' : Colors.gray500} />}
                            />
                                <CheckboxOption
                                method="bank"
                                title={t("withdraw.method.bank.title")}
                                subtitle={t("withdraw.method.bank.subtitle")}
                                fee={t("withdraw.method.bank.fee")}
                               time={t("withdraw.method.bank.time")}
                                icon={<Icon name="bank" size={18} color={selectedMethod === 'bank' ? '#fff' : Colors.gray700} />}
                            />

                        </HStack>
                        {selectedMethod === "pix" ? (
                            <VStack gap="$4">
                              <Input variant="outline">
                                   
                                     <InputField
                                        placeholder={t("withdraw.pix.placeholder")}
                                        value={pixKey}
                                        onChangeText={setPixKey}
                                        />
                                </Input>
                               <Notice
                                title={t("withdraw.notice.title")}
                                iconName="alert-circle"
                                description={t("withdraw.notice.pix")}
                                />
                            </VStack>
                        ) : (
                            <>
                                <VStack gap="$4">

                                <Input variant="outline">
                                    <InputField
                                        placeholder={t("withdraw.bank.bankPlaceholder")}
                                        value={bankData.bank}
                                        onChangeText={(t) => setBankData((bd) => ({ ...bd, bank: t }))}>
                                    </InputField>
                                </Input>
                                    
                                <HStack gap="$2" justifyContent="space-between">
                                    <Input variant="outline" width={"47%"} >
                                        <InputField
                                            placeholder={t("withdraw.bank.agencyPlaceholder")}
                                            value={bankData.agency}
                                            onChangeText={(t) => setBankData((bd) => ({ ...bd, agency: t }))}>
                                        </InputField>
                                    </Input>

                                     <Input variant="outline" width={"50%"} >
                                        <InputField
                                            placeholder={t("withdraw.bank.accountPlaceholder")}
                                            value={bankData.account}
                                            onChangeText={(t) => setBankData((bd) => ({ ...bd, account: t }))}>
                                        </InputField>
                                    </Input>
                                        
                                     
                                       
                                    </HStack>
                                       <Notice
                                        title={t("withdraw.notice.title")}
                                        iconName="alert-circle"
                                        description={t("withdraw.notice.bank")}
                                        />
                                </VStack>

                            </>
                        )}
                    </VStack>
                </Animated.View>
            </VStack>

            <VStack style={styles.fixedButtonContainer}>
                <Animated.View style={[styles.actionSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <Button w="$full" 
                        style={[
                            
                            (!amount || !selectedMethod) && styles.withdrawButtonDisabled,
                        ]} 
                        onPress={handleWithdraw}
                        disabled={!amount || !selectedMethod}
                    >
                       
                        <ButtonText>
                            {t("withdraw.cta.withdraw")}
                        </ButtonText>

                    </Button>
                </Animated.View>
            </VStack>

            {showSuccess && (
                <Animated.View style={[
                    styles.successModal,
                    { opacity: successAnim, transform: [{ scale: successAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }
                ]}>
                    <View style={styles.successContent}>
                        <Icon name="check-circle" size={80} color={Colors.primaryDefault} />
                        <Text style={styles.successTitle}>
                            {t("withdraw.success.title")}
                            </Text>
                            <Text style={styles.successText}>
                            {t("withdraw.success.message", { amount })}
                            </Text>
                            <Text style={styles.successSubtext}>
                            {selectedMethod === "pix"
                                ? t("withdraw.success.pixTime")
                                : t("withdraw.success.bankTime")}
                        </Text>

                    </View>
                </Animated.View>
            )}
        </BaseContainer>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#F8F9FA" },
    card: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 16,
        marginTop: 8,
        alignItems: "center",
        borderColor: Colors.gray200,
        borderWidth: 1,
    },
    balanceLabel: {
        color: Colors.gray600,
        fontSize: 14,
        fontFamily: "Inter_400Regular",
        marginBottom: 2,
    },
    balanceAmount: {
        color: Colors.gray800,
        fontSize: 24,
        fontFamily: "Inter_600SemiBold",
        marginVertical: 4,
    },
    balanceActions: {
        flexDirection: "row",
    },
    balanceAction: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 18,
    },
    balanceActionText: {
        color: Colors.gray600,
        marginLeft: 4,
        fontSize: 14,
        fontFamily: "Inter_400Regular",
    },
    sectionLabel: {
        fontFamily: "Inter_500Medium",
        fontSize: 16,
        color: Colors.gray800,
        marginBottom: 4,
    },
    amountInputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.gray200,
        paddingVertical: 12,
        paddingHorizontal: 14,
    },
    currencySymbol: {
        fontSize: 18,
        fontFamily: "Inter_600SemiBold",
        color: Colors.gray800,
        marginRight: 6,
    },
    amountInput: {
        flex: 1,
        fontSize: 18,
        color: Colors.gray900,
        fontFamily: "Inter_600SemiBold",
        paddingLeft: 2,
    },
    suggestionButton: {
        backgroundColor: Colors.gray100,
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 14,
        alignItems: "center",
        marginHorizontal: 2,
        minWidth: 82,
    },
    suggestionText: {
        fontSize: 12,
        fontFamily: "Inter_600SemiBold",
        color: Colors.gray700,
    },
    checkboxContainer: {
        flex: 1,
        padding: 14,
        backgroundColor: Colors.white,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.gray300,
    },
    checkboxContainerSelected: {
        backgroundColor: "#fff",
        borderColor: Colors.primaryDefault,
    },
    checkboxTitle: {
        fontSize: 16,
        fontFamily: "Inter_600SemiBold",
        color: Colors.gray500,
        marginBottom: 1,
    },
    checkboxSubtitle: {
        fontSize: 13,
        fontFamily: "Inter_400Regular",
        color: Colors.gray400,
        marginBottom: 2,
    },
    checkboxTag: {
        fontSize: 12,
        fontFamily: "Inter_500Medium",
        color: Colors.gray400,
        marginRight: 6,
    },
    selectedText: {
        color: Colors.gray800,
    },
    selectedTag: {
        fontSize: 12,
        fontFamily: "Inter_500Medium",
        color: Colors.gray800,
        marginRight: 6,
    },
    iconContainer: {
        backgroundColor : Colors.gray100,
        borderRadius: 30,
        padding: 6,
        marginLeft: 6,
    },
    SelectIconContainer: {
        backgroundColor : Colors.primaryDefault,
        borderRadius: 30,
        padding: 6,
        marginLeft: 6,
    },
    textInput: {
        backgroundColor: "#FFF",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.gray300,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: Colors.gray900,
        fontFamily: "Inter_400Regular",
        marginBottom: 8,
    },

    withdrawButtonDisabled: {
        backgroundColor: "#00A8FF35",
        shadowOpacity: 0,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 28,
    },
    loadingContent: {
        alignItems: "center",
    },
    loadingSpinner: {
        marginBottom: 30,
    },
    loadingTitle: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 6,
    },
    loadingText: {
        fontSize: 15,
        color: "#666",
        textAlign: "center",
        marginBottom: 18,
    },
    loadingProgress: {
        width: "100%",
        alignItems: "center",
    },
    progressDots: {
        flexDirection: "row",
        marginTop: 8,
    },
    progressDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.primaryDefault,
        marginHorizontal: 3,
    },
    successModal: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.85)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 99,
    },
    successContent: {
        backgroundColor: "#FFF",
        borderRadius: 20,
        padding: 38,
        alignItems: "center",
        marginHorizontal: 20,
        shadowColor: "#333",
        shadowOpacity: 0.13,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 20,
        elevation: 8,
    },
    successTitle: {
        fontSize: 22,
        fontFamily: "Inter_600SemiBold",
        color: Colors.gray900,
        marginTop: 16,
        marginBottom: 7,
    },
    successText: {
        fontSize: 15,
        color: "#666",
        textAlign: "center",
        marginBottom: 7,
    },
    successSubtext: {
        fontSize: 13,
        color: "#999",
        textAlign: "center",
    },
    fixedButtonContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#FFF",
        padding: 16,
        paddingBottom: 24,
        zIndex: 10,
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18,
        shadowColor: "#000",
        shadowOpacity: 0.07,
        shadowOffset: { width: 0, height: -2 },
        shadowRadius: 8,
        elevation: 4,
    },
    actionSection: {
        width: "100%",
        alignItems: "center",
    },

    pillShadow: {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 1.5,
  elevation: 1, // Android
},

    pill: {
    backgroundColor: Colors.gray100,
    borderRadius: 999,
    paddingVertical: 8,         // py="$2"
    paddingHorizontal: 16,      // px="$4"  <-- aqui 
    alignItems: "center",
    minWidth: 66,
    borderWidth: 1,
    borderColor: Colors.gray100,
    },
    pillSelected: {
    backgroundColor: Colors.primaryLight ?? "#00A8FF25",
    borderColor: "transparent",
    },

    pillText: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray700,
    },

    pillTextSelected: {
    color: Colors.primaryDefault,
    fontFamily: "Inter_600SemiBold",
    },
    });

export default WithdrawScreen;
