import { Pressable } from "@/gluestackComponents";

import { ArrowLeft, X } from "lucide-react-native";

import { Colors } from "@/constants/Colors";

type GoBackProps = {
    onPress: () => void;
    transparent?: boolean;
    style?: any;
    iconSize?: number;
    icon?: "arrow" | "close";
};

export const GoBack = ({
    onPress,
    transparent = false,
    style,
    iconSize = 18
    ,
    icon = "arrow",
}: GoBackProps) => {
    const Icon = icon === "arrow" ? ArrowLeft : X;

    return (
        <Pressable
            p="$2"
            zIndex={1000}
            alignItems="center"
            justifyContent="center"
            rounded="$full"
            onPress={onPress}
            {...(transparent
                ? {
                      bgColor: "transparent",
                  }
                : {
                      bgColor: "$gray100",
                  })}
            {...style}
        >
            <Icon size={iconSize} color={Colors.gray800} />
        </Pressable>
    );
};
