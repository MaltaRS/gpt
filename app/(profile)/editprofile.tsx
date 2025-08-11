import { useState } from "react";

import { ActivityIndicator, Alert } from "react-native";

import { useRouter } from "expo-router";
import  {Text, Title, SubTitle, Caption, Heading, Label, Paragraph  } from "@/components/typography";

import { Pencil, Tag, Heart, Share2, CheckCircle } from "lucide-react-native";

import {
    VStack,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
    Pressable,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    FormControlHelper,
    InputField,
    ScrollView,
    HStack,
    Textarea,
    TextareaInput,
    Box,
} from "@/gluestackComponents";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { ProfilePhotoSheet } from "@/components/ui/ProfilePhotoSheet";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import { BaseContainer } from "@/components/ui/BaseContainer";
import TitleInfo from "@/components/ui/TitleInfo";
import { Input } from "@/components/ui/Input";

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

const EditProfileSchema = z
    .object({
        name: z.string().min(1, "O nome é obrigatório"),
        username: z.string().min(1, "O usuário é obrigatório"),
        bio: z
            .string()
            .max(90, "A bio deve ter no máximo 90 caracteres")
            .optional(),
        about: z.string().optional(),
    })
    .transform((data) => ({
        name: data.name,
        username: data.username.trim().toLocaleLowerCase(),
        bio: data.bio,
        about: data.about,
    }));

type EditProfileData = z.infer<typeof EditProfileSchema>;

const EditProfileHeader = ({
    onSave,
    onBack,
    isLoading,
}: {
    onSave: () => void;
    onBack: () => void;
    isLoading: boolean;
}) => (
    <Box bg="$white" px="$1" style={{ paddingVertical: 2 }}>
        <HStack justifyContent="space-between" alignItems="center">
            <Pressable onPress={onBack}>
                <Text
                    color="$primaryDefault"
                    size="sm"
                    fontFamily="$Inter_500Medium"
                >
                    Voltar
                </Text>
            </Pressable>
            <Text
                flex={1}
                textAlign="center"
                fontFamily="$Inter_500Medium"
                size="md"
                color="$gray800"
            >
                Editar perfil
            </Text>
            <Pressable onPress={onSave} disabled={isLoading}>
                <Text
                    color={isLoading ? "$gray400" : "$primaryDefault"}
                    size="sm"
                    fontFamily="$Inter_500Medium"
                >
                    Salvar
                </Text>
            </Pressable>
        </HStack>
    </Box>
);

const EditProfileScreen = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isBackModalOpen, setIsBackModalOpen] = useState(false);
    const [isPhotoSheetOpen, setIsPhotoSheetOpen] = useState(false);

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

    const [previewImage, setPreviewImage] = useState(user?.icon || "");
    const [isUploadingImage, setIsUploadingImage] = useState(false);

    const { mutateAsync: updateImage, isPending: isUpdatingImage } =
        useMutation({
            mutationFn: updateProfileImage,
            onSuccess: () => {
                Alert.alert(
                    "Sucesso",
                    "Imagem de perfil atualizada com sucesso!",
                );
                queryClient.invalidateQueries({
                    queryKey: ["authenticatedUser"],
                });
            },
            onError: (error: any) => {
                console.error(error.response.data.message);
                Alert.alert(
                    "Erro",
                    `Não foi possível atualizar a imagem de perfil devido a: ${error.response.data.message}`,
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

                Alert.alert("Sucesso", "Perfil atualizado com sucesso!");
                queryClient.invalidateQueries({
                    queryKey: ["authenticatedUser"],
                });
                router.back();
            },
            onError: (error: any) => {
                console.error(error.response.data.message);
                if (error.response.data.message === "Username já está em uso") {
                    setError("username", {
                        message: "Username já está em uso",
                    });
                    return;
                }
                Alert.alert(
                    "Erro",
                    `Não foi possível atualizar o perfil: ${error.response.data.message}`,
                );
            },
        });

    const handleTakePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
            Alert.alert(
                "Permissão necessária",
                "Precisamos de permissão para acessar sua câmera.",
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
                "Permissão necessária",
                "Precisamos de permissão para acessar suas fotos.",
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
                    "Imagem muito grande",
                    "Escolha uma imagem com até 5MB.",
                );
                return;
            }
            setPreviewImage(uri);
            uploadImage(uri);
        } catch (error) {
            console.error(error);
            Alert.alert("Erro", "Erro ao verificar o tamanho da imagem.");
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
            Alert.alert("Erro", "Não foi possível fazer upload da imagem.");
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
            <VStack flex={1} gap="$4">
                <EditProfileHeader
                    onSave={async () => {
                        if (await trigger()) setIsSaveModalOpen(true);
                    }}
                    onBack={handleBack}
                    isLoading={isUpdatingProfile}
                />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    <VStack gap="$4">
                        <Box>
                            <VStack alignItems="center" position="relative">
                                <Avatar width={90} height={90}>
                                    <AvatarFallbackText fontSize={40}>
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

                        <VStack space="xl">
                            <FormControl>
                                <FormControlLabel>
                                    <FormControlLabelText
                                        size="md"
                                        fontFamily="$Inter_700Bold"
                                        color="$gray800"
                                        lineHeight={21}
                                        letterSpacing={0.5}
                                    >
                                        Nome (Como Você é conhecido)
                                    </FormControlLabelText>
                                </FormControlLabel>
                                <FormControlHelper>
                                    <FormControlLabelText
                                        color="$gray600"
                                        size="sm"
                                        fontFamily="$Inter_400Regular"
                                        lineHeight="$sm"
                                    >
                                        Será usado nas buscas do perfil
                                        profissional e nos envios
                                    </FormControlLabelText>
                                </FormControlHelper>
                                <Controller
                                    control={control}
                                    name="name"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <Input
                                            size="xl"
                                            mt="$2"
                                            h={55}
                                            borderColor="$gray200"
                                            borderWidth={1}
                                            borderRadius="$xl"
                                            isInvalid={!!errors.name}
                                            $invalid-borderColor="$negative"
                                        >
                                            <InputField
                                                placeholder="Nome..."
                                                size="md"
                                                fontFamily="$Inter_400Regular"
                                                color="$gray600"
                                                maxLength={50}
                                                value={value}
                                                onChangeText={onChange}
                                            />
                                        </Input>
                                    )}
                                />
                                {errors.name?.message && (
                                    <Text
                                        color="$negative"
                                        fontSize="$md"
                                        mt="$1"
                                    >
                                        {errors.name.message}
                                    </Text>
                                )}
                            </FormControl>

                            <FormControl>
                                <FormControlLabel mb="$4">
                                    <FormControlLabelText
                                        size="md"
                                        fontFamily="$Inter_700Bold"
                                        color="$gray800"
                                        lineHeight={21}
                                        letterSpacing={0.5}
                                    >
                                        Usuário
                                    </FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    control={control}
                                    name="username"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <Input
                                            size="xl"
                                            h={55}
                                            borderColor="$gray200"
                                            borderWidth={1}
                                            borderRadius="$xl"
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
                                    mb="$4"
                                >
                                    <FormControlLabel w="50%">
                                        <FormControlLabelText
                                            size="md"
                                            fontFamily="$Inter_700Bold"
                                            color="$gray800"
                                            lineHeight={21}
                                            letterSpacing={0.5}
                                        >
                                            Bio
                                        </FormControlLabelText>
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
                                        <Textarea
                                            size="md"
                                            minHeight={60}
                                            borderColor="$gray200"
                                            borderWidth={1}
                                            borderRadius="$xl"
                                            isInvalid={!!errors.bio}
                                            style={{ height: "auto" }}
                                        >
                                            <TextareaInput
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
                                        </Textarea>
                                    )}
                                />
                            </FormControl>

                            <FormControl>
                                <FormControlLabel mb="$4">
                                    <FormControlLabelText
                                        size="md"
                                        fontFamily="$Inter_700Bold"
                                        color="$gray800"
                                        lineHeight={21}
                                        letterSpacing={0.5}
                                    >
                                        Sobre
                                    </FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    control={control}
                                    name="about"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <Textarea
                                            size="xl"
                                            minHeight={100}
                                            borderColor="$gray200"
                                            borderWidth={1}
                                            borderRadius="$xl"
                                            isInvalid={!!errors.about}
                                            style={{ height: "auto" }}
                                        >
                                            <TextareaInput
                                                placeholder="Sobre..."
                                                fontSize="$md"
                                                fontFamily="$Inter_400Regular"
                                                color="$gray800"
                                                value={value}
                                                onChangeText={onChange}
                                                maxLength={500}
                                                multiline
                                                style={{ height: "auto" }}
                                            />
                                        </Textarea>
                                    )}
                                />
                            </FormControl>

                            <TitleInfo title="Informações profissionais" />

                            <ConfigItem
                                title="Categorias"
                                icon={Tag}
                                onPress={() => router.push("/categories")}
                            />
                            <ConfigItem
                                title="Interesses"
                                icon={Heart}
                                onPress={() => router.push("/interests")}
                            />
                            <ConfigItem
                                title="Social"
                                icon={Share2}
                                onPress={() => router.push("/social")}
                            />
                            <ConfigItem
                                title="Verificar conta"
                                icon={CheckCircle}
                                onPress={() => {
                                    toast({
                                        title: "Em breve",
                                        preset: "done",
                                        duration: 3000,
                                        message:
                                            "Esta funcionalidade ainda não está disponível.",
                                    });
                                }}
                            />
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
                    title="Salvar alterações"
                    message="Deseja salvar as alterações feitas no perfil?"
                />

                <ConfirmationModal
                    isOpen={isBackModalOpen}
                    onClose={() => setIsBackModalOpen(false)}
                    onConfirm={() => {
                        router.back();
                        setIsBackModalOpen(false);
                    }}
                    title="Descartar alterações"
                    message="Tem certeza que deseja sair? Todas as alterações não salvas serão perdidas."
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
