import { useEffect, useRef } from "react";
import {
    Animated,
    View,
    AnimatableNumericValue,
    ViewStyle,
} from "react-native";

interface SkeletonBoxProps {
    width: AnimatableNumericValue;
    height: AnimatableNumericValue;
    borderRadius?: AnimatableNumericValue;
    style?: ViewStyle;
}

export const SkeletonBox = ({
    width,
    height,
    borderRadius = 0,
    style,
    ...props
}: SkeletonBoxProps) => {
    const numericWidth = typeof width === "number" ? width : 100;
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(shimmerAnim, {
                toValue: 1,
                duration: 1500,
                useNativeDriver: true,
            }),
        ).start();
    }, [shimmerAnim]);

    const shimmerTranslate = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-numericWidth, numericWidth],
    });

    return (
        <View
            style={[
                {
                    width,
                    height,
                    borderRadius,
                    backgroundColor: "$background50",
                    overflow: "hidden",
                },
                style,
            ]}
            {...props}
        >
            <Animated.View
                style={{
                    width: "100%",
                    height: "100%",
                    backgroundColor: "#F5F5F5",
                    transform: [{ translateX: shimmerTranslate }],
                }}
            />
        </View>
    );
};
