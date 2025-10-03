import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert } from "react-native";

import { useRouter } from "expo-router";
import { Title, Paragraph } from "@/components/typography";

import {
    Pencil,
    Tag,
    Heart,
    Share2,
    CheckCircle,
    UserPen,
    ContactRound,
} from "lucide-react-native";

import {
    VStack,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
    Pressable,
    ScrollView,
    HStack,
    Box,
    Divider,
} from "@/gluestackComponents";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { ProfilePhotoSheet } from "@/components/ui/ProfilePhotoSheet";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import { BaseContainer } from "@/components/ui/BaseContainer";

import { useAuth } from "@/Context/AuthProvider";

import { uploadImageToFirebase } from "@/utils/firebaseFunctions";
import { SecureStoreUnencrypted } from "@/utils/SecureStorage";

import * as ImagePicker from "expo-image-picker";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
    updateProfileImage,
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
                <Paragraph color="$primaryDefault">
                    {t("editProfile.back")}
                </Paragraph>
            </Pressable>
            <Title flex={1} textAlign="center" size="md">
                {t("editProfile.title")}
            </Title>
            <Pressable onPress={onSave} disabled={isLoading}>
                <Paragraph color={isLoading ? "$gray400" : "$primaryDefault"}>
                    {t("editProfile.save")}
                </Paragraph>
            </Pressable>
        </HStack>
    </Box>
);

const EditProfileScreen = () => {
    const { t } = useTranslation();

    const EditProfileSchema = useMemo(
        () =>
            z
                .object({
                    name: z
                        .string()
                        .min(
                            1,
                            t("editProfile.validationExtended.nameRequired"),
                        ),
                    username: z
                        .string()
                        .min(
                            1,
                            t(
                                "editProfile.validationExtended.usernameRequired",
                            ),
                        ),
                    bio: z
                        .string()
                        .max(
                            90,
                            t(
                                "editProfile.validationExtended.bioMaxLengthShort",
                            ),
                        )
                        .optional(),
                    about: z.string().optional(),
                })
                .transform((data) => ({
                    name: data.name,
                    username: data.username.trim().toLocaleLowerCase(),
                    bio: data.bio,
                    about: data.about,
                })),
        [t],
    );

    type EditProfileData = z.infer<typeof EditProfileSchema>;

    const router = useRouter();
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isBackModalOpen, setIsBackModalOpen] = useState(false);
    const [isPhotoSheetOpen, setIsPhotoSheetOpen] = useState(false);

    const {
        handleSubmit,
        formState: { isDirty },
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

    const [previewImage, setPreviewImage] = useState(user?.icon || "");
    const [isUploadingImage, setIsUploadingImage] = useState(false);

    const { mutateAsync: updateImage, isPending: isUpdatingImage } =
        useMutation({
            mutationFn: updateProfileImage,
            onSuccess: () => {
                Alert.alert(
                    t("editProfile.successTitle"),
                    t("editProfile.alerts.imageSuccess"),
                );
                queryClient.invalidateQueries({
                    queryKey: ["authenticatedUser"],
                });
            },
            onError: (error: any) => {
                console.error(error.response.data.message);
                Alert.alert(
                    t("editProfile.errorTitle"),
                    `${t("editProfile.alerts.imageError")} ${error.response.data.message}`,
                );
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

                Alert.alert(
                    t("editProfile.successTitle"),
                    t("editProfile.alerts.profileSuccess"),
                );
                queryClient.invalidateQueries({
                    queryKey: ["authenticatedUser"],
                });
                router.back();
            },
            onError: (error: any) => {
                console.error(error.response.data.message);
                if (error.response.data.message === "Username já está em uso") {
                    setError("username", {
                        message: t(
                            "editProfile.validationExtended.usernameInUse",
                        ),
                    });
                    return;
                }
                Alert.alert(
                    t("editProfile.errorTitle"),
                    `${t("editProfile.alerts.profileError")} ${error.response.data.message}`,
                );
            },
        });

    const handleTakePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
            Alert.alert(
                t("editProfile.alerts.permissionRequired"),
                t("editProfile.alerts.cameraPermission"),
            );
            return;
        }
        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });
        if (!result.canceled) {
            handleImageSelection(result.assets[0].uri);
        }
        setIsPhotoSheetOpen(false);
    };

    const handleChoosePhoto = async () => {
        const { status } =
            await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
            Alert.alert(
                t("editProfile.alerts.permissionRequired"),
                t("editProfile.alerts.galleryPermission"),
            );
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });
        if (!result.canceled) {
            handleImageSelection(result.assets[0].uri);
        }
        setIsPhotoSheetOpen(false);
    };

    const handleRemovePhoto = () => {
        setPreviewImage("");
        updateImage("");
        setIsPhotoSheetOpen(false);
    };

    const handleImageSelection = async (uri: string) => {
        try {
            const response = await fetch(uri);
            const blob = await response.blob();
            const sizeInMB = blob.size / (1024 * 1024);
            if (sizeInMB > 5) {
                Alert.alert(
                    t("editProfile.alerts.imageTooLargeTitle"),
                    t("editProfile.alerts.imageTooLarge"),
                );
                return;
            }
            setPreviewImage(uri);
            uploadImage(uri);
        } catch (error) {
            console.error(error);
            Alert.alert(
                t("editProfile.errorTitle"),
                t("editProfile.alerts.imageSizeError"),
            );
        }
    };

    const uploadImage = async (uri: string) => {
        setIsUploadingImage(true);
        try {
            const imageUrl = await uploadImageToFirebase({
                uri,
                storage_path: "profile_images/",
            });
            updateImage(imageUrl);
        } catch (error) {
            console.error("Error uploading image:", error);
            Alert.alert(
                t("editProfile.errorTitle"),
                t("editProfile.alerts.imageUploadError"),
            );
        } finally {
            setIsUploadingImage(false);
        }
    };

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
            <VStack flex={1} gap="$6">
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
                    <VStack gap="$4">
                        <Box>
                            <VStack alignItems="center" position="relative">
                                <Avatar size="2xl">
                                    <AvatarFallbackText>
                                        {user?.name}
                                    </AvatarFallbackText>
                                    <AvatarImage
                                        source={{ uri: previewImage }}
                                        alt="Profile"
                                    />
                                </Avatar>
                                <Pressable
                                    position="absolute"
                                    bottom="$1"
                                    right="36%"
                                    bg="$primaryDefault"
                                    borderRadius="$full"
                                    p="$2"
                                    onPress={() => setIsPhotoSheetOpen(true)}
                                    disabled={isUploadingImage}
                                >
                                    {isUploadingImage || isUpdatingImage ? (
                                        <ActivityIndicator
                                            size="small"
                                            color="white"
                                        />
                                    ) : (
                                        <Pencil size={16} color="white" />
                                    )}
                                </Pressable>
                            </VStack>
                        </Box>

                        <Divider />

                        <VStack space="xl">
                            <VStack gap="$4">
                                <Title>{t("editProfile.personalInfo")}</Title>

                                <ConfigItem
                                    title={t("editProfile.dataTitle")}
                                    icon={UserPen}
                                    onPress={() =>
                                        router.push(
                                            "/(profile)/(screens)/ProfileDataScreen",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("editProfile.personalData")}
                                    icon={ContactRound}
                                    onPress={() =>
                                        router.push(
                                            "/(profile)/(screens)/PersonalDataScreen",
                                        )
                                    }
                                />
                            </VStack>

                            <Divider />

                            <VStack gap="$4">
                                <Title>
                                    {t("editProfile.professionalInfo")}
                                </Title>

                                <ConfigItem
                                    title={t("editProfile.sections.categories")}
                                    icon={Tag}
                                    onPress={() =>
                                        router.push(
                                            "/(profile)/(screens)/categories",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("editProfile.sections.interests")}
                                    icon={Heart}
                                    onPress={() =>
                                        router.push(
                                            "/(profile)/(screens)/interests",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("editProfile.sections.social")}
                                    icon={Share2}
                                    onPress={() =>
                                        router.push(
                                            "/(profile)/(screens)/social",
                                        )
                                    }
                                />
                            </VStack>

                            <Divider />

                            <VStack gap="$4">
                                <Title>{t("editProfile.verifyAccount")}</Title>

                                <ConfigItem
                                    title={t(
                                        "editProfile.sections.verifyAccount",
                                    )}
                                    color="#FF3B30"
                                    textColor="#FF3B30"
                                    icon={CheckCircle}
                                    onPress={() => {
                                        toast({
                                            title: t(
                                                "editProfile.comingSoon.title",
                                            ),
                                            preset: "done",
                                            duration: 3000,
                                            message: t(
                                                "editProfile.comingSoon.message",
                                            ),
                                        });
                                    }}
                                />
                            </VStack>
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

                <ProfilePhotoSheet
                    isOpen={isPhotoSheetOpen}
                    onClose={() => setIsPhotoSheetOpen(false)}
                    onTakePhoto={handleTakePhoto}
                    onChoosePhoto={handleChoosePhoto}
                    onRemovePhoto={handleRemovePhoto}
                    hasCurrentPhoto={!!previewImage}
                />
            </VStack>
        </BaseContainer>
    );
};

export default EditProfileScreen;
