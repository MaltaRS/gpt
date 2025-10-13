import { Fragment } from "react";

import { TouchableOpacity } from "react-native";

import {HStack, VStack, Text, Box, Menu, Pressable, useToken, Icon, useColorMode} from "@/gluestackComponents";

import Feather from "@expo/vector-icons/Feather";

import { Trash2, Check } from "lucide-react-native";

import { Heading, Paragraph, Title, Label } from "@/components/typography";

import { Colors } from "@/constants/Colors";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { removePaymentMethod } from "@/connection/wallet/WalletConnection";

import { toast } from "burnt";

import AddCard from "@/assets/icons/appIcons/newCard.svg";
import Mastercard from "@/assets/icons/cardBrands/mastercard.svg";
import Visa from "@/assets/icons/cardBrands/visa.svg";
import { useTranslation } from "react-i18next";




type CardProps = {
    name?: string;
    description?: string;
    cardBrand?: string;
    newCard?: boolean;
    onPress?: () => void;
    isDefault?: boolean;
    id?: number;
    isSelected?: boolean;
    showMenu?: boolean;
};

export const Card = ({
    name,
    description,
    cardBrand,
    newCard,
    onPress,
    isDefault,
    id,
    isSelected,
    showMenu = true,
}: CardProps) => {
    
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    const iconColor = useToken("colors", "text800");
    const [visaLight, visaDark] = useToken("colors", ["text800", "text50"]); // light vs dark

    const { colorMode } = useColorMode();

    const { mutate: removeCard } = useMutation({

        mutationFn: removePaymentMethod,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
            toast({
                title: t("card.removeSuccess"),
                haptic: "success",
                duration: 3000,
                preset: "done",
                from: "top",
            });
        },
        onError: (error) => {
            console.error(error);
            toast({
                title: t("card.removeError"),
                haptic: "error",
                duration: 3000,
                preset: "error",
                from: "top",
            });
        },
    });

    const handleRemoveCard = () => {
        if (id) {
            removeCard({ paymentMethodId: id });
        }
    };

    const Logos = {
        mastercard: <Mastercard width={34} height={34} />,
      visa:
    colorMode === "dark" ? (
      <Visa width={34} height={34} fill={visaDark} stroke={visaDark} />
    ) : (
      <Visa width={34} height={34} />
    ),
    };

    const Container = newCard ? TouchableOpacity : Pressable;

    return (
        <Container onPress={onPress}>
            <HStack
                borderWidth={1}
                borderColor={isSelected ? "$primaryDefault" : "$border200"}
                padding={15}
                borderRadius={10}
                alignItems="center"
                width="100%"
                height={85}
                justifyContent="space-between"
                marginTop={20}
                backgroundColor="$surface"
                flexDirection="row"
            >
                <HStack justifyContent="center" alignItems="center" gap="$4">
                    <Box px="$1" justifyContent="center" alignItems="center">
                        {newCard ? (
                            <AddCard
                                width={24}
                                height={24}
                                 stroke={iconColor}
                                 strokeWidth={0.3}
                                style={{
                                    marginLeft: 6,
                                    marginRight: 6,
                                }}
                            />
                        ) : (
                            cardBrand && Logos[cardBrand as keyof typeof Logos]
                        )}
                    </Box>

                    <VStack>
                        {newCard ? (
                            <Title size="md">
                                {t("card.addNewCard")}
                            </Title>
                        ) : (
                            <Fragment>
                                <HStack alignItems="center" gap="$2">
                                    <Title size="md"> 
                                        {name}
                                    </Title>
                                    {isDefault && !isSelected && (
                                        <Paragraph size="xs" color="$green500">
                                            {t("card.default")}
                                        </Paragraph>

                                    )}
                                </HStack>

                                <Paragraph size="md" color="$gray700">
                                    {description}
                                </Paragraph>
                            </Fragment>
                        )}
                    </VStack>
                </HStack>

                {!newCard &&
                    (isSelected ? (
                        <Check size={24} color={Colors.primaryDefault} />
                    ) : showMenu ? (
                        <Menu
                            placement="bottom right"
                            bgColor="$background0"
                            rounded={12}
                            py="$0"
                            trigger={({ ...triggerProps }) => {
                                return (
                                    <Pressable {...triggerProps}>
                                        <Box
                                            p="$2"
                                            bgColor="$gray100"
                                            rounded="$full"
                                            alignItems="center"
                                            justifyContent="center"
                                        >
                                            <Feather
                                                name="more-vertical"
                                                size={18}
                                                color={iconColor}
                                            />
                                        </Box>
                                    </Pressable>
                                );
                            }}
                        >
                            <Menu.Item
                                onPress={handleRemoveCard}
                                justifyContent="flex-start"
                                alignItems="center"
                                py="$2"
                                textValue={t("card.removeCard")}
                            >
                                <Box rounded="$full" bgColor="$gray100" p="$3">
                                    <Trash2 size={20} color={Colors.gray700} />
                                </Box>
                                <Paragraph ml="$3">
                                    {t("card.removeCard")}
                                </Paragraph>
                            </Menu.Item>
                        </Menu>
                    ) : null)}
            </HStack>
        </Container>
    );
};
