import { Colors } from "@/constants/Colors";

import { Button as ThemedButton } from "@/gluestackComponents";

type ButtonProps = React.ComponentProps<typeof ThemedButton> & {};

export const Button = ({
    rounded = "$full",
    size = "2xl",
    alignItems = "center",
    justifyContent = "center",
    marginBottom = "$0",
    bgColor = Colors.primaryDefault,
    children,
    ...props
}: ButtonProps) => {
    return (
        <ThemedButton
            size={size}
            rounded={rounded}
            bgColor={bgColor}
            marginBottom={marginBottom}
            justifyContent={justifyContent}
            alignItems={alignItems}
            {...props}
        >
            {children}
        </ThemedButton>
    );
};
