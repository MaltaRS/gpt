import { Fragment } from "react";

import { useRouter } from "expo-router";
import { Heading, Paragraph, Title, Label } from "@/components/typography";

import { ScrollView, VStack, HStack } from "@/gluestackComponents";

import {
    getPaymentMethods,
    PaymentMethod,
} from "@/connection/wallet/WalletConnection";

import { useQuery } from "@tanstack/react-query";

import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Card } from "@/components/wallet/Card";
import { useTranslation } from "react-i18next";
import { useToken } from "@gluestack-style/react";


export default function MyCartsScreen() {
    const [text700, background100] = useToken("colors", ["text700", "background100"]);
    const router = useRouter();
    const { t } = useTranslation();

    const { data: paymentMethodsData, isLoading } = useQuery({
        queryKey: ["paymentMethods"],
        queryFn: getPaymentMethods,
    });

    return (
        <BaseContainer>
            <VStack gap="$4">
                <HeaderContainer title={t("myCards.headerTitle")} />

                <ScrollView showsVerticalScrollIndicator={false}>
                    {isLoading ? (
                        <VStack space="md">
                            {[1, 2, 3].map((index) => (
                                <Fragment key={index}>
                                    <HStack
                                        borderWidth={1}
                                        borderColor="$background0"
                                        padding={15}
                                        borderRadius={10}
                                        alignItems="center"
                                        width="100%"
                                        height={85}
                                        justifyContent="space-between"
                                        marginTop={20}
                                        backgroundColor="$background0"
                                    >
                                        <HStack alignItems="center" gap="$4">
                                            <SkeletonBox
                                                width={34}
                                                height={34}
                                                borderRadius="$full"
                                            />
                                            <VStack gap="$2">
                                                <SkeletonBox
                                                    width={120}
                                                    height={20}
                                                />
                                                <SkeletonBox
                                                    width={180}
                                                    height={16}
                                                />
                                            </VStack>
                                        </HStack>
                                        <SkeletonBox width={24} height={24} />
                                    </HStack>
                                </Fragment>
                            ))}
                        </VStack>
                    ) : (
                        <Fragment>
                            {paymentMethodsData?.paymentMethods.map(
                                (paymentMethod: PaymentMethod) => (
                                    <Card
                                        key={paymentMethod.id}
                                        name={paymentMethod.nickname}
                                        description={`${paymentMethod.cardBrand} ${paymentMethod.type === "CREDIT_CARD" ? t("myCards.credit") : t("myCards.debit")} ••••${paymentMethod.last4}`}
                                        cardBrand={paymentMethod.cardBrand.toLowerCase()}
                                        isDefault={paymentMethod.isDefault}
                                        id={paymentMethod.id}
                                    />
                                ),
                            )}

                            <Card
                                newCard
                                onPress={() =>
                                    router.push("/(wallet)/(card)/newcard")
                                }
                            />
                        </Fragment>
                    )}
                </ScrollView>
            </VStack>
        </BaseContainer>
    );
}
