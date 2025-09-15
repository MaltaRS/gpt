import { useState } from "react";

import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/Context/AuthProvider";
import { completeFacialVerification } from "@/connection/auth/UserConnection";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BaseContainer } from "@/components/ui/BaseContainer";
import { FaceTecFlow } from "@/components/facetec/FacetecFlow";
import { Button } from "@/components/ui/Button";

import { ButtonText } from "@/gluestackComponents";
import { toast } from "burnt";

const FacialVerificationScreen = () => {
    const [isFaceTecLoading, setIsFaceTecLoading] = useState(false);
    const { t } = useTranslation();

    const { signOut } = useAuth();
    const router = useRouter();
    const queryClient = useQueryClient();

    const {
        mutate: completeVerification,
        isPending: isCompletingVerification,
    } = useMutation({
        mutationFn: completeFacialVerification,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["authenticatedUser"],
            });
            router.replace("/(tabs)/explore");
        },
        onError: (error) => {
            console.error("Failed to complete facial verification", error);
           toast({
            title: t("facialVerification.errorTitle"),
            message: t("facialVerification.errorMessage"),
            haptic: "error",
            duration: 3000,
            preset: "error",
        });
        },
    });

    const handleCompletion = () => {
        completeVerification();
    };

    const handleError = (error: any) => {
        console.error("FaceTec Error during session verification:", error);
    };

    return (
        <BaseContainer justifyContent="space-between" pb="$4">
            <FaceTecFlow
                mode="authentication"
                onComplete={handleCompletion}
                onLoadingChange={setIsFaceTecLoading}
                onError={handleError}
            />
            <Button
                onPress={() => signOut()}
                w="100%"
                bgColor="$negative"
                disabled={isFaceTecLoading || isCompletingVerification}
            >
              <ButtonText textAlign="center">{t("facialVerification.signOutButton")}</ButtonText>

            </Button>
        </BaseContainer>
    );
};

export default FacialVerificationScreen;