import { Dispatch, SetStateAction, useState, useEffect } from "react";

import { Heading, Paragraph } from "@/components/typography";

import { Paperclip } from "lucide-react-native";

import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ButtonText,
    HStack,
    Input,
    InputField,
    Pressable,
    ScrollView,
    Text,
    Textarea,
    TextareaInput,
    VStack,
} from "@/gluestackComponents";

import Camera from "@/assets/icons/appIcons/camera.svg";
import ImageSquare from "@/assets/icons/appIcons/imageSquare.svg";

import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "../ui/Button";

import { ImagePreviewForm } from "./ImagePreviewForm";
import { VideoPreviewForm } from "./VideoPreviewForm";
import { DocumentPreviewForm } from "./DocumentPreviewForm";

import { SendMessageParams } from "@/Context/ChatProvider";

import { PaymentItems } from "@/app/(conversations)/[conversationId]";

import { uploadImageToFirebase } from "@/utils/firebaseFunctions";

import {
    OpenCameraAttachment,
    OpenDocumentPickerAttachment,
    OpenImageSelectorAttachment,
} from "@/utils/expoAttachments";

// Importações da funcionalidade de IA simplificada
import { useSimpleTextReviewAI } from "./useTextReviewAI";
import { SimpleAITextReview } from "./AITextSuggestions";
import { AIIcon } from "./AIIcon";

type SendMessageFormProps = {
    setPaymentItems: Dispatch<SetStateAction<PaymentItems>>;
    sendMessage: ({
        content,
        image,
        document,
        conversationId,
        shouldDeliver,
    }: SendMessageParams) => void;
    setFormActive: (value: boolean) => void;
    conversationId: string;
    contactPrice: number;
    recipientSettings?: {
        chatSettings: Record<string, any>;
        priceSettings: Record<string, any>;
    };
    // Configurações da IA
    openAIApiKey?: string;
    maxAIRevisions?: number; // Limite de revisões (padrão: 2)
};

const SendMessageSchema = z.object({
    title: z
        .string({
            message: "O assunto é obrigatório.",
        })
        .min(1, "O assunto é obrigatório."),
    content: z
        .string({ message: "A mensagem é obrigatória." })
        .min(1, "A mensagem é obrigatória."),
});

type SendMessageData = z.infer<typeof SendMessageSchema>;

type AvailableFeature = "camera" | "image" | "document";

export type ImageProps = {
    uri: string;
    size: number;
    name: string;
};

export type DocumentProps = {
    uri: string;
    size: number;
    name: string;
};

export type VideoProps = {
    uri: string;
    size: number;
    name: string;
    duration: number;
};

export const SendMessageForm = ({
    setPaymentItems,
    sendMessage,
    setFormActive,
    conversationId,
    recipientSettings,
    contactPrice,
    openAIApiKey,
    maxAIRevisions = 2,
}: SendMessageFormProps) => {
    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
    } = useForm<SendMessageData>({
        resolver: zodResolver(SendMessageSchema),
    });

    const [previewImagesToSend, setPreviewImagesToSend] = useState<
        ImageProps[]
    >([]);

    const [previewDocumentsToSend, setPreviewDocumentsToSend] = useState<
        DocumentProps[]
    >([]);

    const [previewVideosToSend, setPreviewVideosToSend] = useState<
        VideoProps[]
    >([]);

    const [needConfirmation, setNeedConfirmation] = useState(false);
    const [permissionFor, setPermissionFor] = useState<
        AvailableFeature[] | null
    >(null);

    // Estados para a funcionalidade de IA simplificada
    const [isAIEnabled, setIsAIEnabled] = useState(false);

    // Hook da IA simplificada para análise do conteúdo
    const currentContent = watch("content") || "";
    const {
        isLoading: aiIsLoading,
        error: aiError,
        overallScore,
        summary,
        revisedText,
        revisionsUsed,
        maxRevisions,
        canRevise,
        applyRevisedText,
        forceRevision,
        resetRevisionCount,
        clearState,
    } = useSimpleTextReviewAI(currentContent, {
        enabled: isAIEnabled,
        apiKey: openAIApiKey,
        maxRevisions: maxAIRevisions,
        minTextLength: 10,
        maxTextLength: 999,
    });

    const allowAttachments = recipientSettings?.chatSettings;

    const canSendFiles = allowAttachments?.files ?? true;
    const canSendImages = allowAttachments?.images ?? true;
    const canSendVideos = allowAttachments?.videos ?? true;

    const handleClose = () => {
        setNeedConfirmation(false);
    };

    const OpenImageSelector = async () => {
        const resultImage = await OpenImageSelectorAttachment();

        if (!resultImage) {
            alert("Desculpe, precisamos da permissão para acessar suas fotos.");
            return;
        }

        if (!resultImage.canceled) {
            setPreviewImagesToSend([
                ...previewImagesToSend,
                {
                    uri: resultImage.assets[0].uri,
                    size: resultImage.assets[0].fileSize ?? 0,
                    name: resultImage.assets[0].fileName ?? "",
                },
            ]);
        }
    };

    const OpenDocumentPicker = async () => {
        const resultDocument = await OpenDocumentPickerAttachment();

        if (!resultDocument.canceled) {
            setPreviewDocumentsToSend([
                ...previewDocumentsToSend,
                {
                    uri: resultDocument.assets[0].uri,
                    size: resultDocument.assets[0].size ?? 0,
                    name: resultDocument.assets[0].name,
                },
            ]);
        }
    };

    const OpenCamera = async () => {
        const resultCamera = await OpenCameraAttachment();

        if (!resultCamera) {
            alert("Permissão para acessar a câmera é necessária!");
            return;
        }

        if (!resultCamera.canceled) {
            setPreviewVideosToSend([
                ...previewVideosToSend,
                {
                    uri: resultCamera.assets[0].uri,
                    size: resultCamera.assets[0].fileSize ?? 0,
                    name: resultCamera.assets[0].fileName ?? "",
                    duration: resultCamera.assets[0].duration ?? 0,
                },
            ]);
        } else {
            console.log("Captura de vídeo cancelada");
        }
    };

    const ConfirmValidation = () => {
        if (!permissionFor) return;

        setNeedConfirmation(false);

        const featureActions: Record<AvailableFeature, () => void> = {
            camera: OpenCamera,
            image: OpenImageSelector,
            document: OpenDocumentPicker,
        };

        permissionFor.forEach((feature) => {
            featureActions[feature]?.();
        });
    };

    const ValidateFeature = ({
        featureName,
    }: {
        featureName: AvailableFeature;
    }) => {
        if (featureName === "document" && !canSendFiles) {
            alert("Este usuário não permite o envio de arquivos.");
            return;
        }

        if (featureName === "image" && !canSendImages) {
            alert("Este usuário não permite o envio de fotos ou vídeos.");
            return;
        }

        if (featureName === "camera" && !canSendVideos) {
            alert("Este usuário não permite o envio de vídeos.");
            return;
        }

        setPermissionFor([featureName]);
        setNeedConfirmation(true);
    };

    // Função para aplicar o texto revisado completo
    const handleApplyRevisedText = () => {
        const newContent = applyRevisedText();
        setValue("content", newContent);
        
        // Desativar a IA após aplicar o texto
        setIsAIEnabled(false);
    };

    // Effect para desativar IA quando limite é atingido
    useEffect(() => {
        if (revisionsUsed >= maxRevisions && isAIEnabled) {
            setIsAIEnabled(false);
            clearState();
        }
    }, [revisionsUsed, maxRevisions, isAIEnabled, clearState]);

    // Função para forçar nova revisão
    const handleForceRevision = () => {
        forceRevision();
    };

    // Função para resetar contador de revisões
    const handleResetRevisions = () => {
        resetRevisionCount();
    };

    // Função para alternar IA
    const toggleAI = () => {
        const newState = !isAIEnabled;
        setIsAIEnabled(newState);
        
        // Se desativando a IA, limpar o estado
        if (!newState) {
            clearState();
        }
    };

    const HandleSendMessage = async (data: SendMessageData) => {
        const priceSettings = recipientSettings?.priceSettings;
        if (!priceSettings) {
            alert("Configurações de preço não encontradas.");
            return;
        }

        const basePrice = contactPrice ?? 10000;
        const imagePercentage = priceSettings.imagePercentage ?? 10;
        const videoPercentage = priceSettings.videoPercentage ?? 10;
        const attachmentPercentage = priceSettings.attachmentPercentage ?? 10;

        if (imagePercentage < 0 || imagePercentage > 100) {
            alert(
                "Porcentagem para imagens inválida. Deve estar entre 0 e 100.",
            );
            return;
        }

        if (videoPercentage < 0 || videoPercentage > 100) {
            alert(
                "Porcentagem para vídeos inválida. Deve estar entre 0 e 100.",
            );
            return;
        }

        if (attachmentPercentage < 0 || attachmentPercentage > 100) {
            alert(
                "Porcentagem para documentos inválida. Deve estar entre 0 e 100.",
            );
            return;
        }

        sendMessage({
            conversationId,
            content: `*${data.title}*\n\n${data.content}`,
            shouldDeliver: false,
        });

        if (previewImagesToSend.length > 0) {
            for (const image of previewImagesToSend) {
                const imageUrl = await uploadImageToFirebase({
                    uri: image.uri,
                    storage_path: "conversation_images/",
                });

                sendMessage({
                    conversationId,
                    content: "",
                    image: imageUrl,
                    shouldDeliver: false,
                });
            }
        }

        if (previewDocumentsToSend.length > 0) {
            for (const document of previewDocumentsToSend) {
                const documentUrl = await uploadImageToFirebase({
                    uri: document.uri,
                    storage_path: "conversation_documents/",
                });

                sendMessage({
                    conversationId,
                    content: "",
                    document: documentUrl,
                    shouldDeliver: false,
                });
            }
        }

        if (previewVideosToSend.length > 0) {
            for (const video of previewVideosToSend) {
                const videoUrl = await uploadImageToFirebase({
                    uri: video.uri,
                    storage_path: "conversation_videos/",
                });

                sendMessage({
                    conversationId,
                    content: "",
                    document: videoUrl,
                    shouldDeliver: false,
                });
            }
        }

        const paymentItems = [
            ...(previewImagesToSend.length > 0
                ? [
                      {
                          name:
                              previewImagesToSend.length > 1
                                  ? "Imagens"
                                  : "Imagem",
                          amount: Math.round(
                              basePrice * (imagePercentage / 100),
                          ),
                          quantity: previewImagesToSend.length,
                      },
                  ]
                : []),
            ...(previewDocumentsToSend.length > 0
                ? [
                      {
                          name:
                              previewDocumentsToSend.length > 1
                                  ? "Documentos"
                                  : "Documento",
                          amount: Math.round(
                              basePrice * (attachmentPercentage / 100),
                          ),
                          quantity: previewDocumentsToSend.length,
                      },
                  ]
                : []),
            ...(previewVideosToSend.length > 0
                ? [
                      {
                          name:
                              previewVideosToSend.length > 1
                                  ? "Vídeos"
                                  : "Vídeo",
                          amount: Math.round(
                              basePrice * (videoPercentage / 100),
                          ),
                          quantity: previewVideosToSend.length,
                      },
                  ]
                : []),
        ];

        setPaymentItems((prev) => [...prev, ...paymentItems]);
        setFormActive(false);
    };

    const activePermissionNeededText =
        permissionFor && permissionFor.length
            ? permissionFor[permissionFor.length - 1] === "camera"
                ? "vídeo"
                : permissionFor[permissionFor.length - 1] === "image"
                  ? "imagem"
                  : "documento"
            : "";

    return (
        <VStack mt="$4" flex={1}>
            <Actionsheet
                isOpen={needConfirmation}
                onClose={handleClose}
                zIndex={999}
            >
                <ActionsheetBackdrop bgColor="#000" />
                <ActionsheetContent h="$72" zIndex={999} bgColor="white">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator bgColor="#000" />
                    </ActionsheetDragIndicatorWrapper>
                    <ActionsheetItem>
                        <VStack pt="$2" gap="$2">
                            <Text
                                size="xl"
                                color="#000"
                                fontFamily="$heading"
                                lineHeight={20}
                            >
                                Adicionar {activePermissionNeededText}
                            </Text>
                            <Text
                                size="md"
                                color="#374151"
                                fontFamily="$arialBody"
                                lineHeight={24}
                            >
                                Para incluir um(a) {activePermissionNeededText}{" "}
                                na sua mensagem, será cobrado um valor adicional
                                de{" "}
                                <Text fontWeight="$bold">
                                    {permissionFor && permissionFor.length > 0
                                        ? permissionFor[
                                              permissionFor.length - 1
                                          ] === "document"
                                            ? (recipientSettings?.priceSettings
                                                  ?.attachmentPercentage ?? 10)
                                            : permissionFor[
                                                    permissionFor.length - 1
                                                ] === "image"
                                              ? (recipientSettings
                                                    ?.priceSettings
                                                    ?.imagePercentage ?? 10)
                                              : (recipientSettings
                                                    ?.priceSettings
                                                    ?.videoPercentage ?? 10)
                                        : 10}
                                    %
                                </Text>{" "}
                                sobre o valor original. Você poderá excluir o
                                arquivo antes do envio da mensagem, se
                                necessário. Deseja continuar?
                            </Text>
                            <Button mt="$4" onPress={ConfirmValidation}>
                                <ButtonText textAlign="center" size="md">
                                    Inserir {activePermissionNeededText}
                                </ButtonText>
                            </Button>
                            <Text
                                color="$primaryDefault"
                                size="md"
                                textAlign="center"
                                fontWeight="$bold"
                                mt="$2"
                                onPress={handleClose}
                            >
                                Cancelar
                            </Text>
                        </VStack>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>
            <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1 }}

            >
                <VStack gap="$4" px="$3" flex={1}>
                    <HStack gap="$2" alignItems="center">
                        <Controller
                            control={control}
                            name="title"
                            render={({ field: { onChange, value } }) => (
                                <Input
                                    flex={1}
                                    variant="underlined"
                                    size="lg"
                                    borderBottomColor="#9CA3AF"
                                    isInvalid={!!errors.title}
                                    $invalid-borderColor="$negative"
                                >
                                    <InputField
                                        placeholder="Assunto:"
                                        placeholderTextColor="#9CA3AF"
                                        size="md"
                                        value={value}
                                        onChangeText={onChange}
                                    />
                                </Input>
                            )}
                        />
                    </HStack>
                    <Controller
                        control={control}
                        name="content"
                        render={({ field: { onChange, value } }) => (
                            <Textarea
                                flex={1}
                                minHeight={200}
                                borderWidth={0}
                                isInvalid={!!errors.content}
                                $invalid-borderColor="$negative"
                            >
                                <TextareaInput
                                    placeholder="Mensagem:"
                                    py="$2"
                                    px="$0"
                                    maxLength={999}
                                    size="md"
                                    value={value}
                                    onChangeText={onChange}
                                    placeholderTextColor="#9CA3AF"
                                    borderBottomColor="#9CA3AF"
                                />
                            </Textarea>
                        )}
                    />
                    <HStack justifyContent="space-between" alignItems="center" >
                        <Paragraph
                            size="sm"
                            color="$gray500"
                        >
                            {(watch("content") ?? "").length}/999
                        </Paragraph>
                        
                        {/* Botão para ativar/desativar IA - só aparece se ainda não aplicou todas as revisões */}
                        {revisionsUsed < maxRevisions ? (
                            <Pressable
                                onPress={toggleAI}
                                py="$2"
                                px="$4"
                                borderRadius="$full"
                                borderWidth={isAIEnabled ? 0.7 : 0.7}
                                borderColor={isAIEnabled ? "$primaryDefault" : "$gray200"}
                            >
                                <HStack alignItems="center" gap="$2">
                                    <AIIcon 
                                        width={20} 
                                        height={20} 
                                        isActive={isAIEnabled}
                                    />
                                    <Text
                                        fontSize="$xs"
                                        color={isAIEnabled ? "$gray9§00" : "$gray400"}
                                    >
                                        Revise com Dimber IA 
                                    </Text>
                                </HStack>
                            </Pressable>
                        ) : (
                            <Text
                                fontSize="$xs"
                                color="$textLight500"
                                fontStyle="italic"
                            >
                                Revisões IA esgotadas ({revisionsUsed}/{maxRevisions})
                            </Text>
                        )}
                    </HStack>

                    {/* Componente de revisão da IA simplificado */}
                    {isAIEnabled && (
                        <SimpleAITextReview
                            contentContainerStyle={{ paddingBottom: 120}}
                            isLoading={aiIsLoading}
                            error={aiError}
                            overallScore={overallScore}
                            summary={summary}
                            revisedText={revisedText}
                            revisionsUsed={revisionsUsed}
                            maxRevisions={maxRevisions}
                            canRevise={canRevise}
                            onApplyRevisedText={handleApplyRevisedText}
                            onForceRevision={handleForceRevision}
                            onResetRevisions={handleResetRevisions}
                        />
                    )}

                    {previewImagesToSend.map((image, index) => (
                        <ImagePreviewForm
                            key={image.name}
                            image={image}
                            index={index}
                            setPreviewImages={setPreviewImagesToSend}
                        />
                    ))}
                    {previewDocumentsToSend.map((document, index) => (
                        <DocumentPreviewForm
                            key={document.name}
                            document={document}
                            index={index}
                            setPreviewDocuments={setPreviewDocumentsToSend}
                        />
                    ))}
                    {previewVideosToSend.map((video, index) => (
                        <VideoPreviewForm
                            key={video.name}
                            video={video}
                            index={index}
                            setPreviewVideos={setPreviewVideosToSend}
                        />
                    ))}
                </VStack>
            </ScrollView>
            <HStack 
                mt="$4"
                py="$4"
                px="$2"
                borderTopColor="$gray200"
                borderTopWidth={1}
                justifyContent="space-between"
                alignItems="center"
            >
                <HStack gap="$3" pl="$2">
                    {canSendFiles && (
                        <Pressable
                            onPress={() =>
                                ValidateFeature({ featureName: "document" })
                            }
                        >
                            <Paperclip size={22} color="#374151" />
                        </Pressable>
                    )}
                    {canSendImages && (
                        <Pressable
                            onPress={() =>
                                ValidateFeature({ featureName: "image" })
                            }
                        >
                            <ImageSquare
                                width={20}
                                height={20}
                                color="#374151"
                            />
                        </Pressable>
                    )}
                    {canSendVideos && (
                        <Pressable
                            onPress={() =>
                                ValidateFeature({ featureName: "camera" })
                            }
                        >
                            <Camera width={22} height={22} />
                        </Pressable>
                    )}
                </HStack>
                <Pressable
                    backgroundColor="$primaryDefault"
                    rounded="$full"
                    py={9}
                    px="$4"
                    onPress={() => {
                        handleSubmit(HandleSendMessage)();
                    }}
                >
                    <Text
                        color="$white"
                        fontFamily="$heading"
                        fontWeight="$bold"
                        size="md"
                    >
                        Enviar
                    </Text>
                </Pressable>
            </HStack>
        </VStack>
    );
};

