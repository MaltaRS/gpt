import React, { useState, useEffect } from "react";
import { Dispatch, SetStateAction } from "react";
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
import { FaceTecVerificationModal } from "../facetec/FaceTecVerificationModal";

import { ImagePreviewForm } from "./ImagePreviewForm";
import { VideoPreviewForm } from "./VideoPreviewForm";
import { DocumentPreviewForm } from "./DocumentPreviewForm";

import { SendMessageParams } from "@/Context/ChatProvider";
import { PaymentItems } from "@/app/(conversations)/[conversationId]";
import {
    useObligatoryReplyDetection,
    useCanSendMessage,
} from "@/hooks/useObligatoryReplyDetection";

import { uploadImageToFirebase } from "@/utils/firebaseFunctions";
import {
    OpenCameraAttachment,
    OpenDocumentPickerAttachment,
    OpenImageSelectorAttachment,
} from "@/utils/expoAttachments";

import { toast } from "burnt";
import { useTranslation } from "react-i18next";

type SendMessageFormWithFaceTecProps = {
    setPaymentItems: Dispatch<SetStateAction<PaymentItems>>;
    sendMessage: ({
        content,
        image,
        document,
        conversationId,
        shouldDeliver,
        faceTecVerification,
    }: SendMessageParams & { faceTecVerification?: any }) => void;
    setFormActive: (value: boolean) => void;
    conversationId: string;
    contactPrice: number;
    conversationData: any; // Dados da conversa para análise
    user: any; // Dados do usuário
    recipientSettings?: {
        chatSettings: Record<string, any>;
        priceSettings: Record<string, any>;
    };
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

type AvailableFeature = "camera" | "image" | "document";

export const SendMessageFormWithFaceTec: React.FC<
    SendMessageFormWithFaceTecProps
> = ({
    setPaymentItems,
    sendMessage,
    setFormActive,
    conversationId,
    contactPrice,
    conversationData,
    user,
    recipientSettings,
}) => {
    const { t } = useTranslation();

    // Análise de resposta obrigatória
    const obligatoryAnalysis = useObligatoryReplyDetection(
        conversationData,
        user,
    );
    const canSendAnalysis = useCanSendMessage(conversationData, user);

    // Estados do formulário
    const [showActionsheet, setShowActionsheet] = useState(false);
    const [selectedImage, setSelectedImage] = useState<ImageProps | null>(null);
    const [selectedVideo, setSelectedVideo] = useState<VideoProps | null>(null);
    const [selectedDocument, setSelectedDocument] =
        useState<DocumentProps | null>(null);

    // Estados do FaceTec
    const [showFaceTecModal, setShowFaceTecModal] = useState(false);
    const [faceTecVerification, setFaceTecVerification] = useState<any>(null);
    const [pendingMessageData, setPendingMessageData] =
        useState<SendMessageData | null>(null);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
        watch,
    } = useForm<SendMessageData>({
        resolver: zodResolver(SendMessageSchema),
    });

    // Verificar se pode enviar anexos
    const canSendAttachments =
        recipientSettings?.chatSettings?.allowAttachments ?? true;
    const canSendImages = canSendAttachments;
    const canSendVideos = canSendAttachments;
    const canSendDocuments = canSendAttachments;

    // Função para validar recursos
    const ValidateFeature = ({
        featureName,
    }: {
        featureName: AvailableFeature;
    }) => {
        if (!canSendAnalysis.canSend) {
            toast({
                title: "Não é possível enviar",
                message: canSendAnalysis.reason,
                preset: "error",
            });
            return;
        }

        switch (featureName) {
            case "camera":
                OpenCameraAttachment(setSelectedVideo);
                break;
            case "image":
                OpenImageSelectorAttachment(setSelectedImage);
                break;
            case "document":
                OpenDocumentPickerAttachment(setSelectedDocument);
                break;
        }
        setShowActionsheet(false);
    };

    // Função para processar envio da mensagem
    const HandleSendMessage = async (data: SendMessageData) => {
        if (!canSendAnalysis.canSend) {
            toast({
                title: "Não é possível enviar",
                message: canSendAnalysis.reason,
                preset: "error",
            });
            return;
        }

        // Se é resposta obrigatória e requer FaceTec
        if (obligatoryAnalysis.requiresFaceTec && !faceTecVerification) {
            setPendingMessageData(data);
            setShowFaceTecModal(true);
            return;
        }

        await sendMessageWithData(data);
    };

    // Função para enviar mensagem com dados
    const sendMessageWithData = async (data: SendMessageData) => {
        try {
            let imageUrl = null;
            let documentUrl = null;

            // Upload de imagem se selecionada
            if (selectedImage) {
                imageUrl = await uploadImageToFirebase(selectedImage.uri);
            }

            // Upload de documento se selecionado
            if (selectedDocument) {
                documentUrl = await uploadImageToFirebase(selectedDocument.uri);
            }

            // Calcular itens de pagamento
            const basePrice = contactPrice;
            let totalPrice = basePrice;
            const items: PaymentItems = [
                {
                    name: data.title,
                    description: data.content.substring(0, 100),
                    amount: basePrice,
                    quantity: 1,
                },
            ];

            // Adicionar custos de anexos
            if (
                selectedImage &&
                recipientSettings?.priceSettings?.imagePercentage
            ) {
                const imagePrice = Math.round(
                    basePrice *
                        (recipientSettings.priceSettings.imagePercentage / 100),
                );
                totalPrice += imagePrice;
                items.push({
                    name: "Imagem",
                    amount: imagePrice,
                    quantity: 1,
                });
            }

            if (
                selectedVideo &&
                recipientSettings?.priceSettings?.videoPercentage
            ) {
                const videoPrice = Math.round(
                    basePrice *
                        (recipientSettings.priceSettings.videoPercentage / 100),
                );
                totalPrice += videoPrice;
                items.push({
                    name: "Vídeo",
                    amount: videoPrice,
                    quantity: 1,
                });
            }

            if (
                selectedDocument &&
                recipientSettings?.priceSettings?.attachmentPercentage
            ) {
                const docPrice = Math.round(
                    basePrice *
                        (recipientSettings.priceSettings.attachmentPercentage /
                            100),
                );
                totalPrice += docPrice;
                items.push({
                    name: "Documento",
                    amount: docPrice,
                    quantity: 1,
                });
            }

            setPaymentItems(items);

            // Enviar mensagem com verificação FaceTec se necessário
            sendMessage({
                content: data.content,
                image: imageUrl,
                document: documentUrl,
                conversationId,
                shouldDeliver: false,
                faceTecVerification: obligatoryAnalysis.requiresFaceTec
                    ? faceTecVerification
                    : undefined,
            });

            // Limpar formulário
            reset();
            setSelectedImage(null);
            setSelectedVideo(null);
            setSelectedDocument(null);
            setFaceTecVerification(null);
            setPendingMessageData(null);
            setFormActive(false);
        } catch (error) {
            toast({
                title: "Erro",
                message: "Falha ao enviar mensagem",
                preset: "error",
            });
        }
    };

    // Handlers do FaceTec
    const handleFaceTecSuccess = (verificationData: any) => {
        setFaceTecVerification(verificationData);
        setShowFaceTecModal(false);

        if (pendingMessageData) {
            sendMessageWithData(pendingMessageData);
        }
    };

    const handleFaceTecError = (error: string) => {
        toast({
            title: "Verificação Falhou",
            message: error,
            preset: "error",
        });
        setShowFaceTecModal(false);
        setPendingMessageData(null);
    };

    // Renderizar preview de anexos
    if (selectedImage) {
        return (
            <ImagePreviewForm
                image={selectedImage}
                onRemove={() => setSelectedImage(null)}
            />
        );
    }

    if (selectedVideo) {
        return (
            <VideoPreviewForm
                video={selectedVideo}
                onRemove={() => setSelectedVideo(null)}
            />
        );
    }

    if (selectedDocument) {
        return (
            <DocumentPreviewForm
                document={selectedDocument}
                onRemove={() => setSelectedDocument(null)}
            />
        );
    }

    return (
        <VStack space="md" p="$4">
            {/* Indicador de tipo de resposta */}
            {obligatoryAnalysis.isObligatoryReply && (
                <VStack
                    bg="$warning50"
                    p="$3"
                    rounded="$md"
                    borderWidth={1}
                    borderColor="$warning200"
                >
                    <Text
                        fontSize="$sm"
                        fontWeight="$medium"
                        color="$warning800"
                    >
                        🔒 Resposta Obrigatória
                    </Text>
                    <Text fontSize="$xs" color="$warning700">
                        Esta é sua primeira resposta a uma mensagem paga.
                        Verificação de identidade será necessária.
                    </Text>
                </VStack>
            )}

            {obligatoryAnalysis.replyType === "free_reply" && (
                <VStack
                    bg="$success50"
                    p="$3"
                    rounded="$md"
                    borderWidth={1}
                    borderColor="$success200"
                >
                    <Text
                        fontSize="$sm"
                        fontWeight="$medium"
                        color="$success800"
                    >
                        💬 Réplica Gratuita
                    </Text>
                    <Text fontSize="$xs" color="$success700">
                        {obligatoryAnalysis.reason}
                    </Text>
                </VStack>
            )}

            {/* Campo de assunto */}
            <VStack space="xs">
                <Text fontSize="$sm" fontWeight="$medium">
                    Assunto *
                </Text>
                <Controller
                    control={control}
                    name="title"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <Input variant="outline" size="md">
                            <InputField
                                placeholder="Digite o assunto da mensagem"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                            />
                        </Input>
                    )}
                />
                {errors.title && (
                    <Text fontSize="$xs" color="$error600">
                        {errors.title.message}
                    </Text>
                )}
            </VStack>

            {/* Campo de mensagem */}
            <VStack space="xs">
                <Text fontSize="$sm" fontWeight="$medium">
                    Mensagem *
                </Text>
                <Controller
                    control={control}
                    name="content"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <Textarea size="md" minHeight={100}>
                            <TextareaInput
                                placeholder="Digite sua mensagem"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                            />
                        </Textarea>
                    )}
                />
                {errors.content && (
                    <Text fontSize="$xs" color="$error600">
                        {errors.content.message}
                    </Text>
                )}
            </VStack>

            {/* Botões de ação */}
            <HStack justifyContent="space-between" alignItems="center">
                <HStack space="md">
                    {canSendDocuments && (
                        <Pressable onPress={() => setShowActionsheet(true)}>
                            <Paperclip size={20} color="#374151" />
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

                <Button
                    onPress={handleSubmit(HandleSendMessage)}
                    disabled={!canSendAnalysis.canSend}
                >
                    <ButtonText>
                        {obligatoryAnalysis.requiresFaceTec
                            ? "Verificar e Enviar"
                            : "Enviar"}
                    </ButtonText>
                </Button>
            </HStack>

            {/* Modal de verificação FaceTec */}
            <FaceTecVerificationModal
                isOpen={showFaceTecModal}
                onClose={() => {
                    setShowFaceTecModal(false);
                    setPendingMessageData(null);
                }}
                onVerificationSuccess={handleFaceTecSuccess}
                onVerificationError={handleFaceTecError}
                title="Verificação para Resposta Obrigatória"
                description="Para garantir a autenticidade da resposta, precisamos verificar sua identidade antes de enviar esta mensagem obrigatória."
            />

            {/* Actionsheet para anexos */}
            <Actionsheet
                isOpen={showActionsheet}
                onClose={() => setShowActionsheet(false)}
            >
                <ActionsheetBackdrop />
                <ActionsheetContent>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <VStack space="md" p="$4" w="$full">
                        <ActionsheetItem
                            onPress={() =>
                                ValidateFeature({ featureName: "document" })
                            }
                        >
                            <Text>Documento</Text>
                        </ActionsheetItem>
                    </VStack>
                </ActionsheetContent>
            </Actionsheet>
        </VStack>
    );
};
