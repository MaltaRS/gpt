import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { useRouter } from "expo-router";
import { Title, Label, Paragraph } from "@/components/typography";

import { Tag, Heart, Share2, CheckCircle } from "lucide-react-native";

import {
    VStack,
    Pressable,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    FormControlHelper,
    InputField,
    ScrollView,
    HStack,
    Box,
    Text,
    Input,
} from "@/gluestackComponents";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import { BaseContainer } from "@/components/ui/BaseContainer";

import { useAuth } from "@/Context/AuthProvider";

import { SecureStoreUnencrypted } from "@/utils/SecureStorage";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
    updateProfile,
} from "@/connection/auth/UserConnection";
import { toast } from "burnt";

const EditProfileHeader = ({
    onSave,
    onBack,
    isLoading,
    t,
}: {
    onSave: () => void;
    onBack: () => void;
    isLoading: boolean;
    t: (key: string) => string;
}) => (
    <Box bg="$white" px="$1" style={{ paddingVertical: 2 }}>
        <HStack justifyContent="space-between" alignItems="center">
            <Pressable onPress={onBack}>
                <Paragraph color="$primaryDefault">{t("editProfile.back")}</Paragraph>
            </Pressable>
            <Text
                flex={1}
                textAlign="center"
                fontFamily="$Inter_500Medium"
                size="md"
                color="$gray800"
            >
                {t("editProfile.dataTitle")}
            </Text>
            <Pressable onPress={onSave} disabled={isLoading}>
                <Paragraph color={isLoading ? "$gray400" : "$primaryDefault"}>
                    {t("editProfile.save")}
                </Paragraph>
            </Pressable>
        </HStack>
    </Box>
);

const ProfileDataScreen = () => {
    const { t } = useTranslation();
    
    const EditProfileSchema = useMemo(() => z.object({
        name: z.string().min(1, t("editProfile.validationExtended.nameRequired")),
        username: z.string().min(1, t("editProfile.validationExtended.usernameRequired")),
        bio: z.string().max(90, t("editProfile.validationExtended.bioMaxLengthShort")).optional(),
        about: z.string().optional(),
    }).transform((data) => ({
        name: data.name,
        username: data.username.trim().toLocaleLowerCase(),
        bio: data.bio,
        about: data.about,
    })), [t]);

    type EditProfileData = z.infer<typeof EditProfileSchema>;

    const router = useRouter();
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isBackModalOpen, setIsBackModalOpen] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors, isDirty },
        trigger,
        setError,
        watch,
    } = useForm<EditProfileData>({
        resolver: zodResolver(EditProfileSchema),
        defaultValues: {
            name: user?.name || "",
            username: user?.username || "",
            bio: user?.bio || "",
            about: user?.about || "",
        },
    });

    const { mutate: updateUserProfile, isPending: isUpdatingProfile } =
        useMutation({
            mutationFn: updateProfile,
            onSuccess: (data) => {
                const bio = watch("bio");

                if (bio && bio.trim() !== "") {
                    SecureStoreUnencrypted.setNumber("bio_reminder_count", 0);
                    SecureStoreUnencrypted.deleteItem("bio_reminder_disabled");
                }

                Alert.alert(t("editProfile.successTitle"), t("editProfile.alerts.profileSuccess"));
                queryClient.invalidateQueries({
                    queryKey: ["authenticatedUser"],
                });
                router.back();
            },
            onError: (error: any) => {
                console.error(error.response.data.message);
                if (error.response.data.message === "Username já está em uso") {
                    setError("username", {
                        message: t("editProfile.validationExtended.usernameInUse"),
                    });
                    return;
                }
                Alert.alert(
                    t("editProfile.errorTitle"),
                    `${t("editProfile.alerts.profileError")} ${error.response.data.message}`,
                );
            },
        });

    const handleSave = (data: EditProfileData) => {
        updateUserProfile({
            name: data.name,
            username: data.username.trim().toLocaleLowerCase(),
            bio: data.bio,
            about: data.about,
        });
    };

    const handleBack = () => {
        if (isDirty) {
            setIsBackModalOpen(true);
        } else {
            router.back();
        }
    };

    return (
        <BaseContainer>
            <VStack flex={1} gap="$4">
                <EditProfileHeader
                    onSave={async () => {
                        if (await trigger()) setIsSaveModalOpen(true);
                    }}
                    onBack={handleBack}
                    isLoading={isUpdatingProfile}
                    t={t}
                />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    <VStack mt="$2">
                     
                        <VStack gap="$4">
                            <FormControl>
                                <FormControlLabel mb="-$1">
                                    <Label size="md">{t("editProfile.form.fullName")}</Label>
                                </FormControlLabel >
                                <FormControlHelper>
                                    <FormControlLabelText
                                        color="$gray600"
                                        size="xs"
                                        fontFamily="$Inter_400Regular"
                                        lineHeight="$xs"
                                    >
                                        {t("editProfile.form.fullNameHelper")}
                                    </FormControlLabelText>
                                </FormControlHelper>
                                <Controller
                                    control={control}
                                    name="name"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <Input
                                            mt="$2"
                                            isInvalid={!!errors.name}
                                        >
                                            <InputField
                                                placeholder={t("editProfile.form.namePlaceholder")}
                                                size="md"
                                                maxLength={50}
                                                color="$gray600"
                                                value={value}
                                                onChangeText={onChange}
                                            />
                                        </Input>
                                    )}
                                />
                                {errors.name?.message && (
                                    <Text color="$negative" size="md" mt="$1">
                                        {errors.name.message}
                                    </Text>
                                )}
                            </FormControl>

                            <FormControl>
                                <FormControlLabel >
                                    <Label size="md">{t("editProfile.form.username")}</Label>
                                </FormControlLabel>
                                <Controller
                                    control={control}
                                    name="username"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <Input
                                            isInvalid={!!errors.username}
                                            $invalid-borderColor="$negative"
                                        >
                                            <InputField
                                                placeholder="@"
                                                size="md"
                                                fontFamily="$Inter_400Regular"
                                                color="$gray600"
                                                maxLength={30}
                                                textTransform="lowercase"
                                                value={value}
                                                onChangeText={onChange}
                                            />
                                        </Input>
                                    )}
                                />
                                {errors.username?.message && (
                                    <Text
                                        color="$negative"
                                        fontSize="$md"
                                        mt="$1"
                                    >
                                        {errors.username.message}
                                    </Text>
                                )}
                            </FormControl>

                            <FormControl>
                                <HStack
                                    justifyContent="space-between"
                                    alignItems="center"
                                >
                                    <FormControlLabel w="50%">
                                        <Label size="md">{t("editProfile.bio")}</Label>
                                    </FormControlLabel>
                                    <Text
                                        w="50%"
                                        textAlign="right"
                                        fontSize={14}
                                        color="$gray400"
                                    >
                                        {watch("bio")?.length || 0}/90
                                    </Text>
                                </HStack>
                                <Controller
                                    control={control}
                                    name="bio"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <Input isInvalid={!!errors.bio}>
                                            <InputField
                                                placeholder="Bio..."
                                                size="md"
                                                fontFamily="$Inter_400Regular"
                                                color="$gray600"
                                                value={value}
                                                onChangeText={onChange}
                                                maxLength={90}
                                                multiline
                                                style={{ height: "auto" }}
                                            />
                                        </Input>
                                    )}
                                />
                                {errors.bio?.message && (
                                    <Text color="$negative" size="md" mt="$1">
                                        {errors.bio.message}
                                    </Text>
                                )}
                            </FormControl>

                            <FormControl>
                                <HStack
                                    justifyContent="space-between"
                                    alignItems="center"
                                >
                                    <FormControlLabel w="50%">
                                        <Label size="md">{t("editProfile.form.about")}</Label>
                                    </FormControlLabel>
                                    <Text
                                        w="50%"
                                        textAlign="right"
                                        fontSize={14}
                                        color="$gray400"
                                      
                                    >
                                        {watch("about")?.length || 0}/500
                                    </Text>
                                </HStack>
                                <Controller
                                    control={control}
                                    name="about"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <Input
                                            minHeight={200}
                                            isInvalid={!!errors.about}
                                            style={{ height: "auto" }}
                                        >
                                            <InputField
                                                textAlign="justify"
                                                placeholder={t("editProfile.form.aboutPlaceholder")}
                                                color="$gray600"
                                                value={value}
                                                onChangeText={onChange}
                                                maxLength={500}
                                                multiline
                                                style={{ height: "auto" }}
                                            />
                                        </Input>
                                    )}
                                />
                            </FormControl>   
                        </VStack>
                    </VStack>
                </ScrollView>

                <ConfirmationModal
                    isOpen={isSaveModalOpen}
                    onClose={() => setIsSaveModalOpen(false)}
                    onConfirm={() => {
                        handleSubmit(handleSave)();
                        setIsSaveModalOpen(false);
                    }}
                    title={t("editProfile.modals.saveTitle")}
                    message={t("editProfile.modals.saveMessage")}
                />

                <ConfirmationModal
                    isOpen={isBackModalOpen}
                    onClose={() => setIsBackModalOpen(false)}
                    onConfirm={() => {
                        router.back();
                        setIsBackModalOpen(false);
                    }}
                    title={t("editProfile.modals.discardTitle")}
                    message={t("editProfile.modals.discardMessage")}
                    invert
                />
            </VStack>
        </BaseContainer>
    );
};

export default ProfileDataScreen;


