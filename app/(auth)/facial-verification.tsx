import { useState } from "react";

import { useRouter } from "expo-router";

import { useAuth } from "@/Context/AuthProvider";
import { BaseContainer } from "@/components/BaseContainer";
import { FaceTecFlow } from "@/components/facetec/FacetecFlow";
import { Button } from "@/components/ui/Button";
import { ButtonText } from "@/gluestackComponents";

const FacialVerificationScreen = () => {
    const [isLoading, setIsLoading] = useState(false);
    const { signOut } = useAuth();
    const router = useRouter();

    const handleCompletion = () => {
        router.replace("/(tabs)/explore");
    };

    const handleError = (error: any) => {
        console.error("FaceTec Error during session verification:", error);
    };

    return (
        <BaseContainer justifyContent="space-between" pb="$4">
            <FaceTecFlow
                mode="authentication"
                onComplete={handleCompletion}
                onLoadingChange={setIsLoading}
                onError={handleError}
            />
            <Button onPress={() => signOut()} w="100%" bgColor="$negative">
                <ButtonText textAlign="center">Sair</ButtonText>
            </Button>
        </BaseContainer>
    );
};

export default FacialVerificationScreen;
