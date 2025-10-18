import { useState } from "react";
import {
  View,
  TouchableOpacity,
  Modal,
  FlatList,
} from "react-native";
import { Text, VStack, HStack, Box, useToken, Pressabl, Icon as GSIcon, Pressable, } from "@/gluestackComponents";
import AntDesign from "@expo/vector-icons/AntDesign";
import { Caption, Heading, Label, ProfileName, Paragraph, Description, Title, ConfigTitle } from "@/components/typography";
import { X } from "lucide-react-native";

type PercentageSelectProps = {
  title: string;
  description: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
};

export const PercentageSelect = ({
  title,
  description,
  placeholder,
  value,
  onChangeText,
}: PercentageSelectProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const percentageOptions = Array.from({ length: 11 }, (_, i) => i * 10);

  const [background200, darkBlue500, blackHex, whiteHex] = useToken("colors", [
    "background200",
    "darkBlue500",
    "black",
    "background0",
  ]);

  const handleSelect = (percentage: number) => {
    onChangeText(percentage.toString());
    setModalVisible(false);
  };

  return (
    <View>
      <VStack>
        <Label size="md">{title}</Label>
        <Description size="sm">{description}</Description>
      </VStack>

      <Pressable borderColor = "$border200" 
        onPress={() => setModalVisible(true)}
        style={{
          width: "100%",
          borderWidth: 1,
          paddingVertical: 10,
          borderRadius: 10,
          marginTop: 10,
          height: 58,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 12,
        }}
      >
        <Paragraph size="lg" color={value ? "$textPrimary" : "$gray400"}>
          {value ? `${value}%` : placeholder}
        </Paragraph>
        <AntDesign name="down" size={17} color={blackHex} />
      </Pressable>

      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable 
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "rgba(0, 0, 0, 0.6)",
          }}
          onPress={() => setModalVisible(false)}
        >
          <Pressable bg="$background0"
            style={{
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 20,
              maxHeight: "70%",
            }}
            onPress={(e) => e.stopPropagation()}
          >
            <HStack justifyContent="space-between" mb={15} >
              <Title>
                Selecione a porcentagem
              </Title>
              <Pressable  p="$2" bg="$background100" borderRadius="$full" onPress={() => setModalVisible(false)}>
                <GSIcon as={X} />
              </Pressable>
            </HStack>

            <FlatList
              data={percentageOptions}
              keyExtractor={(item) => item.toString()}
              renderItem={({ item }) => (
                <Pressable 
                  onPress={() => handleSelect(item)}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 0,
                  }}
                >
                  <ConfigTitle
                    fontSize={16}
                    color={value === item.toString() ? "$primaryDefault" : "$textPrimary"}
                    fontWeight={
                      value === item.toString() ? "bold" : undefined
                    }
                  >
                    {item}%
                  </ConfigTitle>
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};
