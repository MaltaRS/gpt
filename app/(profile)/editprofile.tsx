import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight, Pencil, User, Tag, Heart, Share2, CheckCircle } from "lucide-react-native";
import {
    Text,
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
    Box as GlueBox,
    Divider,
} from "@/gluestackComponents";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Colors } from "@/constants/Colors";

import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/Context/AuthProvider";
import { uploadImageToFirebase } from "@/utils/firebaseFunctions";
import * as ImagePicker from "expo-image-picker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    updateProfileImage,
    updateProfile,
} from "@/connection/auth/UserConnection";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { ProfilePhotoSheet } from "@/components/ui/ProfilePhotoSheet";

const EditProfileSchema = z
    .object({
        name: z.string().min(1, "O nome é obrigatório"),
        username: z.string().min(1, "O usuário é obrigatório"),
        bio: z
            .string()
            .max(100, "A bio deve ter no máximo 100 caracteres")
            .optional(),
        about: z.string().optional(),
    })
    .transform((data) => {
        return {
            name: data.name,
            username: data.username.trim().toLocaleLowerCase(),
            bio: data.bio,
            about: data.about,
        };
    });

type EditProfileData = z.infer<typeof EditProfileSchema>;

const SectionTitle = ({ title }) => (
    <HStack alignItems="center" space="md" my="$3" px="$1">
        <Text
            fontSize={16}
            fontFamily="$Inter_500Medium"
            color="$gray800"
            lineHeight={20}
            fontWeight="$bold"
            letterSpacing={0.5}
        >
            {title}
        </Text>
    </HStack>
);

const ConfigItem = ({ title, icon: Icon, color = Colors.gray800 , onPress, disabled = false }) => (
    <Pressable onPress={onPress} style={[styles.configItem, { opacity: disabled ? 0.5 : 1 }]} disabled={disabled}>
        <HStack alignItems="center" space="md">
            {Icon && (
                <GlueBox style={styles.iconContainer}>
                    <Icon size={18} color={color} />
                </GlueBox>
            )}
            <Text
                fontSize={16}
                color={color}
                fontFamily="$Inter_400Regular"
                flex={1}
            >
                {title}
            </Text>
            <ChevronRight size={18} color={Colors.gray300}  />
        </HStack>
    </Pressable>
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
                console.log(error.response.data);
                console.error(error.response.data.message);
                Alert.alert(
                    "Erro",
                    `Não foi possível atualizar a imagem de perfil. devido a: ${error.response.data.message}`,
                );
            },
        });

    const { mutate: updateUserProfile, isPending: isUpdatingProfile } =
        useMutation({
            mutationFn: updateProfile,
            onSuccess: () => {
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
                    `Não foi possível atualizar o perfil. erro: ${error.response.data.message}`,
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
            const uri = result.assets[0].uri;
            handleImageSelection(uri);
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
            const uri = result.assets[0].uri;
            handleImageSelection(uri);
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
            Alert.alert("Erro", "Erro ao verificar o tamanho da imagem.");
            console.error(error);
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

    const handleSave = async (data: EditProfileData) => {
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
            <VStack flex={1}>
                <HeaderContainer
                    title="Editar perfil"
                    namebuttontab="Salvar"
                    onSave={async () => {
                        const isValid = await trigger();
                        if (isValid) {
                            setIsSaveModalOpen(true);
                        }
                    }}
                    onBackPress={handleBack}
                    isLoading={isUpdatingProfile}
                />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    <GlueBox px="$4" py="$6">
                        <VStack alignItems="center" position="relative">
                            <Avatar width={90} height={90}>
                                <AvatarFallbackText fontSize={40}>
                                    {user?.name}
                                </AvatarFallbackText>
                                <AvatarImage
                                    source={{
                                        uri: previewImage,
                                    }}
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
                                    <ActivityIndicator size="small" color="white" />
                                ) : (
                                    <Pencil size={16} color="white" />
                                )}
                            </Pressable>
                        </VStack>
                    </GlueBox>

                    <GlueBox px="$1" >
                        <VStack space="xl" >
                            <FormControl>
                                <FormControlLabel >
                                    <FormControlLabelText
                                             fontSize={16}
                                             fontFamily="$Inter_500Medium"
                                             color="$gray800"
                                             lineHeight={21}
                                             fontWeight="$bold"
                                             letterSpacing={0.5}
                                    >
                                        Nome (Como Você é conhecido)
                                    </FormControlLabelText>
                                </FormControlLabel>
                                <FormControlHelper>
                                    <FormControlLabelText
                                        color="$gray600"
                                        fontSize={14} fontFamily="$Inter_400Regular" lineHeight="$sm"
                                    >
                                        Será usado nas buscas do perfil profissional
                                        e nos envios
                                    </FormControlLabelText>
                                </FormControlHelper>
                                <Controller
                                    control={control}
                                    name="name"
                                    render={({ field: { onChange, value } }) => (
                                        <Input
                                            size="xl"
                                            mt="$2"
                                            h={55}
                                            borderColor="$gray300"
                                            borderWidth={1}
                                            borderRadius="$xl"
                                            isInvalid={!!errors.name}
                                            $invalid-borderColor="$negative"
                                        >
                                            <InputField
                                                placeholder="Nome..."
                                                fontSize="$md"
                                                fontFamily="$Inter_400Regular"
                                                color="$gray800"
                                                maxLength={50}
                                                value={value}
                                                onChangeText={onChange}
                                            />
                                        </Input>
                                    )}
                                />
                                {errors.name?.message &&
                                    typeof errors.name.message === "string" && (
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
                                          fontSize={16}
                                          fontFamily="$Inter_500Medium"
                                          color="$gray800"
                                          lineHeight={21}
                                          fontWeight="$bold"
                                          letterSpacing={0.5}
                                    >
                                        Usuário
                                    </FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    control={control}
                                    name="username"
                                    render={({ field: { onChange, value } }) => (
                                        <Input
                                            size="xl"
                                            h={55}
                                            borderColor="$gray300"
                                            borderWidth={1}
                                            borderRadius="$xl"
                                            isInvalid={!!errors.username}
                                            $invalid-borderColor="$negative"
                                        >
                                            <InputField
                                                placeholder="@"
                                                fontSize="$md"
                                                fontFamily="$Inter_400Regular"
                                                color="$gray800"
                                                maxLength={30}
                                                textTransform="lowercase"
                                                value={value}
                                                onChangeText={onChange}
                                            />
                                        </Input>
                                    )}
                                />
                                {errors.username?.message &&
                                    typeof errors.username.message === "string" && (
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
                                   fontSize={16}
                                   fontFamily="$Inter_500Medium"
                                   color="$gray800"
                                   lineHeight={21}
                                   fontWeight="$bold"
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
                                        {watch("bio")?.length || 0}/100
                                    </Text>
                                </HStack>
                                <Controller
                                    control={control}
                                    name="bio"
                                    render={({ field: { onChange, value } }) => (
                                        <Textarea
                                            size="xl"
                                            minHeight={100}
                                            borderColor="$gray300"
                                            borderWidth={1}
                                            borderRadius="$xl"
                                            isInvalid={!!errors.bio}
                                            style={{ height: "auto" }}
                                        >
                                            <TextareaInput
                                                placeholder="Bio..."
                                                fontSize="$md"
                                                fontFamily="$Inter_400Regular"
                                                color="$gray800"
                                                value={value}
                                                onChangeText={onChange}
                                                maxLength={100}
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
        fontSize={16}
        fontFamily="$Inter_500Medium"
        color="$gray800"
        lineHeight={21}
        fontWeight="$bold"
        letterSpacing={0.5}
                                    >
                                        Sobre
                                    </FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    control={control}
                                    name="about"
                                    render={({ field: { onChange, value } }) => (
                                        <Textarea
                                            size="xl"
                                            minHeight={100}
                                            borderColor="$gray300"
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
                                                style={{ height: "auto" }}
                                                multiline
                                            />
                                        </Textarea>
                                    )}
                                />
                            </FormControl>
                        </VStack>
                    </GlueBox>


                    <GlueBox px="$1" py="$2">
                                <HStack alignItems="center">
                                  <GlueBox
                                    width={4}
                                    height={20}
                                    borderRadius={14}
                                    backgroundColor="#00A8FF"
                                    marginRight={7}
                                  />
                                  <SectionTitle title="Informações profissionais" />
                                </HStack>
                        
                        
                        <VStack space="xs">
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
                                color="#C3c3c3"
                                disabled={true}
                            />
                        </VStack>
                    </GlueBox>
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
                    invert={true}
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

const styles = StyleSheet.create({
    configItem: {
        paddingVertical: 12,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F5F5F4',
    }
});

export default EditProfileScreen;

