import { memo, Dispatch, SetStateAction } from "react";

import {
    VStack,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Textarea,
    TextareaInput,
    Input,
    InputField,
    Text,
    Pressable,
} from "@/gluestackComponents";

import { useFormContext, Controller } from "react-hook-form";

import * as ImagePicker from "expo-image-picker";

export const StepBio = memo(
    ({
        previewImage,
        setPreviewImage,
    }: {
        previewImage?: string;
        setPreviewImage?: Dispatch<SetStateAction<string>>;
    }) => {
        const {
            control,
            formState: { errors },
            watch,
            setValue,
        } = useFormContext();

        const selectImage = async () => {
            const { status } =
                await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== "granted") {
                alert("Ops! Precisamos de permissão para acessar suas fotos.");
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images", "livePhotos"],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.5,
            });

            if (!result.canceled) {
                const uri = result.assets[0].uri;

                try {
                    const response = await fetch(uri);
                    const blob = await response.blob();
                    const sizeInMB = blob.size / (1024 * 1024);

                    if (sizeInMB > 5) {
                        alert(
                            "A imagem selecionada é muito grande. Escolha uma imagem com até 5MB.",
                        );
                        return;
                    }

                    if (setPreviewImage) setPreviewImage(uri);
                    setValue("icon", uri);
                } catch (error) {
                    alert("Erro ao verificar o tamanho da imagem.");
                    console.error(error);
                }
            }
        };

        return (
            <VStack gap="$4">
                <Text size="2xl">Informações do perfil</Text>
                <VStack
                    alignItems="center"
                    justifyContent="center"
                    mt="$2"
                    gap="$2"
                >
                    <Avatar size="xl">
                        <AvatarFallbackText rounded="$lg">
                            {watch("name")}
                        </AvatarFallbackText>
                        {previewImage !== "" && (
                            <AvatarImage
                                rounded="$full"
                                source={{
                                    uri: previewImage,
                                }}
                                alt={`Foto de perfil de ${watch("name")}`}
                            />
                        )}
                    </Avatar>
                    <Pressable onPress={selectImage}>
                        <Text color="$primaryDefault">Adicionar foto</Text>
                    </Pressable>
                </VStack>
                <VStack gap="$4">
                    <VStack gap="$2">
                        <Text fontWeight="$bold" color="$text800">
                            Bio
                        </Text>
                        <Controller
                            control={control}
                            name="bio"
                            render={({
                                field: {
                                    onBlur,
                                    onChange,
                                    ref,
                                    value,
                                    disabled,
                                },
                            }) => (
                                <Textarea isDisabled={disabled}>
                                    <TextareaInput
                                        placeholder="Escreva uma breve descrição sobre você"
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        value={value}
                                        ref={ref}
                                    />
                                </Textarea>
                            )}
                        />
                        {errors.bio?.message &&
                            typeof errors.bio.message === "string" && (
                                <Text
                                    color="$negative"
                                    fontSize="$md"
                                    textAlign="center"
                                    mt="-$2"
                                >
                                    {errors.bio.message}
                                </Text>
                            )}
                    </VStack>
                    <Text fontWeight="$bold" color="$text800">
                        Links
                    </Text>
                    <Controller
                        control={control}
                        name="links"
                        render={({
                            field: { onBlur, onChange, ref, value, disabled },
                        }) => (
                            <Input
                                variant="underlined"
                                size="lg"
                                isDisabled={disabled}
                            >
                                <InputField
                                    placeholder="Adicione suas redes sociais"
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    value={value}
                                    ref={ref}
                                    multiline
                                />
                            </Input>
                        )}
                    />
                    {errors.links?.message &&
                        typeof errors.links.message === "string" && (
                            <Text
                                color="$negative"
                                fontSize="$md"
                                textAlign="center"
                                mt="-$2"
                            >
                                {errors.links.message}
                            </Text>
                        )}
                </VStack>
            </VStack>
        );
    },
);

StepBio.displayName = "StepBio";
