import { useEffect, useRef, useState } from "react";

import { Pressable, GestureResponderEvent } from "react-native";
import { Caption, ProfileName, Paragraph, Title, Label} from "@/components/typography";

import Svg, { Path, Defs, ClipPath, Rect, G } from "react-native-svg";

import { useTranslation } from "react-i18next";

import { Button } from "./Button";

import {Box, ButtonText, Text, VStack, useToken} from "@/gluestackComponents";

import { useMutation } from "@tanstack/react-query";
import {
    createReview,
    CreateReviewPayload,
} from "@/connection/review/ReviewConnection";
import { ActivityIndicator } from "react-native";
import { toast } from "burnt";

// Star SVG: filled, half, empty
type StarProps = { filled: boolean; half: boolean; size?: number };
const Star = ({ filled, half, size = 44 }: StarProps) => {
    if (half) {
        return (
            <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <Defs>
                    <ClipPath id="halfClip">
                        <Rect x="0" y="0" width="12" height="24" />
                    </ClipPath>
                </Defs>
                {/* Fundo cinza */}
                <Path
                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                    fill="$gray200"
                />
                {/* Metade esquerda preenchida */}
                <G clipPath="url(#halfClip)">
                    <Path
                        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                        fill="$yellow400"
                    />
                </G>
            </Svg>
        );
    }
    if (filled) {
        return (
            <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <Path
                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                    fill="$yellow400"
                />
            </Svg>
        );
    }
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                fill="$gray200"
            />
        </Svg>
    );
};

type ReviewStarsProps = {
    reviewerId: number;
    reviewedUserId: number;
    conversationId: number;
    onSuccess?: () => void;
};

export const ReviewStars = ({
    reviewerId,
    reviewedUserId,
    conversationId,
    onSuccess,
}: ReviewStarsProps) => {
    const { t } = useTranslation();

    const [rating, setRating] = useState<number>(0);
    const [animatedRating, setAnimatedRating] = useState<number>(0);

    const animationTimeouts = useRef<NodeJS.Timeout[]>([]);

    const mutation = useMutation({
        mutationFn: (payload: CreateReviewPayload) => createReview(payload),
        onSuccess,
        onError: (error: any) => {
            console.log(error.response.data);
            toast({
                title: t(
                    "review.error",
                    "Ocorreu um erro ao enviar a avaliação, tente novamente mais tarde",
                ),
                preset: "error",
                haptic: "error",
            });
        },
    });

    useEffect(() => {
        return () => {
            animationTimeouts.current.forEach(clearTimeout);
        };
    }, []);

    const animateStars = (target: number) => {
        animationTimeouts.current.forEach(clearTimeout);
        animationTimeouts.current = [];
        let current = animatedRating;
        const step = target > current ? 0.5 : -0.5;
        const steps = Math.round(Math.abs(target - current) / 0.5);
        for (let i = 1; i <= steps; i++) {
            const timeout = setTimeout(() => {
                setAnimatedRating((prev) => {
                    // Garante que não passa do target
                    const next = prev + step;
                    if (
                        (step > 0 && next > target) ||
                        (step < 0 && next < target)
                    ) {
                        return target;
                    }
                    return next;
                });
            }, i * 30);
            animationTimeouts.current.push(timeout);
        }
        // Garante que termina exatamente no target
        const finalTimeout = setTimeout(
            () => setAnimatedRating(target),
            (steps + 1) * 30,
        );
        animationTimeouts.current.push(finalTimeout);
    };

    const handleStarPress = (index: number) => (e: GestureResponderEvent) => {
        const { locationX } = e.nativeEvent;
        let newRating = locationX < 22 ? index + 0.5 : index + 1;
        setRating(newRating);
        animateStars(newRating);
    };

    const handleSubmit = () => {
        if (rating > 0 && !mutation.isPending) {
            mutation.mutate({
                reviewerId,
                reviewedUserId,
                conversationId,
                rating: Math.round(rating * 2),
            });
        }
    };

    return (
        <VStack flex={1} justifyContent="center" alignItems="center" px={24}>
            <Title 
                size="lg"
                marginBottom={24}
                textAlign="center"
            >
                {t(
                    "review.title",
                    "Como foi sua experiência com esse contato?",
                )}
            </Title>
            <Box flexDirection="row" marginBottom={16}>
                {[0, 1, 2, 3, 4].map((i) => {
                    let filled = animatedRating >= i + 1;
                    let half = !filled && animatedRating >= i + 0.5;
                    return (
                        <Pressable
                            key={i}
                            onPressIn={handleStarPress(i)}
                            style={{
                                width: 44,
                                height: 44,
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <Star filled={filled} half={half} size={44} />
                        </Pressable>
                    );
                })}
            </Box>
            <Paragraph size="sm" marginBottom={32}>
                {t("review.subtitle", "Seu feedback é anônimo")}
            </Paragraph>
            <Button
                mt="$2"
                onPress={handleSubmit}
                isDisabled={rating === 0 || mutation.isPending}
            >
                {mutation.isPending && <ActivityIndicator size="small" />}
                <ButtonText >
                    {t("review.submit", "Enviar avaliação")}
                </ButtonText>
            </Button>
        </VStack>
    );
};

export default ReviewStars;
