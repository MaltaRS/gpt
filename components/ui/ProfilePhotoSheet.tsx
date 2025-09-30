import {
    Button,
    ButtonText,
    VStack,
    Text,
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    HStack,
    Divider,
} from "@/gluestackComponents";

import { Camera, ImagePlus, Trash2 } from "lucide-react-native";
import { HeaderModal } from "./HeaderModal";
import { Paragraph } from "../typography";

type ProfilePhotoSheetProps = {
    isOpen: boolean;
    onClose: () => void;
    onTakePhoto: () => void;
    onChoosePhoto: () => void;
    onRemovePhoto: () => void;
    hasCurrentPhoto: boolean;
};

export const ProfilePhotoSheet = ({
    isOpen,
    onClose,
    onTakePhoto,
    onChoosePhoto,
    onRemovePhoto,
    hasCurrentPhoto,
}: ProfilePhotoSheetProps) => {
    return (
        <Actionsheet isOpen={isOpen} onClose={onClose} zIndex={999}>
            <ActionsheetBackdrop  />
            <ActionsheetContent borderRadius={20} bg="$white" zIndex={999} >

                <HeaderModal title="Editar foto de perfil" />          

                <VStack space="lg" py="$2" px="$4" mt={20}  alignItems="center" >              

                    <Button
                        variant="outline"
                        borderWidth={0}
                        onPress={onTakePhoto}
                        py="$3.5"
                        px="$0"
                        bg="transparent"
                        $pressed={{ bg: "$gray100" }}
                    >
                        <HStack gap="$3" alignItems="center "> 
                            <Camera size={24} color="black" />
                            <ButtonText
                                color="$black"
                                height="100%">
                                Tirar foto
                            </ButtonText>
                        </HStack>
                    </Button>

                    <Button
                        variant="outline"
                        borderWidth={0}
                        onPress={onChoosePhoto}
                        py="$3.5"
                        px="$0"
                        bg="transparent"
                        $pressed={{ bg: "$gray100" }}
                    >
                        <HStack gap="$3" alignItems="center">
                            <ImagePlus size={24} color="black" />
                            <ButtonText
                                height="100%"
                                color="$black"
                                fontSize={17}
                                textAlign="left"
                            >
                                Escolher na biblioteca
                            </ButtonText>
                        </HStack>
                    </Button>

                    {hasCurrentPhoto && (
                        <Button
                            variant="outline"
                            borderWidth={0}
                            onPress={onRemovePhoto}
                            py="$3.5"
                            px="$0"
                            bg="transparent"
                            $pressed={{ bg: "$gray100" }}
                        >
                            <HStack gap="$3" alignItems="center">
                                <Trash2 size={24} color="#FF3B30" />
                                <ButtonText
                                    height="100%"
                                    color="#FF3B30"
                                    fontSize={17}
                                    textAlign="left"
                                >
                                    Remover foto atual
                                </ButtonText>
                            </HStack>
                        </Button>
                    )}
                </VStack>
            </ActionsheetContent>
        </Actionsheet>
    );
};
