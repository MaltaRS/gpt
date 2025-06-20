import React, { useState } from "react";
import { BaseContainer } from "@/components/BaseContainer";
import { FaceTecFlow } from "@/components/facetec/FacetecFlow";
import { useAuth } from "@/Context/AuthProvider";
import { useRouter } from "expo-router";
import { Spinner, Text, VStack } from "@/gluestackComponents";

const FacialVerificationScreen = () => {
    const [isLoading, setIsLoading] = useState(false);
    const { signOut } = useAuth();
    const router = useRouter();

    const handleCompletion = () => {
        router.replace("/(tabs)/explore");
    };

    const handleError = (error: any) => {
        console.error("FaceTec Error during session verification:", error);
        // Maybe show a toast message here
        signOut();
    };

    return (
        <BaseContainer>
            {isLoading && (
                <VStack
                    flex={1}
                    alignItems="center"
                    justifyContent="center"
                    gap="$4"
                >
                    <Spinner size="large" />
                    <Text>Verificando...</Text>
                </VStack>
            )}
            <FaceTecFlow
                mode="authentication"
                onComplete={handleCompletion}
                onLoadingChange={setIsLoading}
                onError={handleError}
            />
        </BaseContainer>
    );
};

export default FacialVerificationScreen;
