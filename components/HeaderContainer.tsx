import React from "react";
import { StyleSheet, View } from "react-native";
import { Box as GlueBox, HStack, Text, Pressable } from "@/gluestackComponents";
import { useRouter } from "expo-router";
import { GoBack } from "@/components/utils/GoBack";

type HeaderContainerProps = {
  title: string;
  showTitle?: boolean;
  rightIcon?: React.ComponentType<{ size: number; color: string }>;
  onBackPress?: () => void;
  onRightPress?: () => void;
  isLoading?: boolean;
};

const HeaderContainer = ({
  title,
  showTitle = true,
  rightIcon: RightIcon,
  onRightPress,
  onBackPress,
  isLoading = false,
}: HeaderContainerProps) => {
  const router = useRouter();

  return (
    <GlueBox bg="$white" px="$1" style={styles.header}>
      <HStack justifyContent="space-between" alignItems="center">
        <GoBack
          onPress={onBackPress ?? (() => router.back())}
          color="$primaryDefault"
        />

        {showTitle && (
          <Text
            flex={1}
            textAlign="center"
            fontFamily="$Inter_500Medium"
            fontSize={16}
            color="$gray800"
            lineHeight={24}
          >
            {title}
          </Text>
        )}

        {RightIcon && onRightPress ? (
          <Pressable
            onPress={onRightPress}
            disabled={isLoading}
            style={styles.iconButton}
          >
            <RightIcon size={24} color="$primaryDefault" />
          </Pressable>
        ) : (
          showTitle ? <View style={styles.placeholder} /> : null
        )}
      </HStack>
    </GlueBox>
  );
};

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: 0,
    paddingVertical: 8,
  },
  iconButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
});

export default HeaderContainer;
