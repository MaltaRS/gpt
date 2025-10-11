import { useState } from "react";
import {
  View,
  TouchableOpacity,
  Modal,
  FlatList,
} from "react-native";
import { Text, VStack, HStack, Box, useToken, Pressable} from "@/gluestackComponents";
import AntDesign from "@expo/vector-icons/AntDesign";
import { Caption, Heading, Label, ProfileName, Paragraph, Title } from "@/components/typography";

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
  const percentageOptions = Array.from({ length: 21 }, (_, i) => i * 5);

  const [background200, darkBlue500, blackHex, whiteHex] = useToken("colors", [
    "background200",
    "darkBlue500",
    "black",
    "white",
  ]);

  const handleSelect = (percentage: number) => {
    onChangeText(percentage.toString());
    setModalVisible(false);
  };

  return (
    <View>
      <VStack>
        <Label size="md">{title}</Label>
        <Paragraph size="sm">{description}</Paragraph>
      </VStack>

      <Pressable borderColor = "$background300" 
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
        <Paragraph size="lg" color={value ? "$gray800" : "$gray400"}>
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
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
          onPress={() => setModalVisible(false)}
        >
          <Pressable
            style={{
              backgroundColor: whiteHex, 
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 20,
              maxHeight: "70%",
            }}
            onPress={(e) => e.stopPropagation()}
          >
            <HStack justifyContent="space-between" mb={15}>
              <Text fontSize={18} fontWeight="bold">
                Selecione a porcentagem
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <AntDesign name="close" size={24} color={blackHex} />
              </TouchableOpacity>
            </HStack>

            <FlatList
              data={percentageOptions}
              keyExtractor={(item) => item.toString()}
              renderItem={({ item }) => (
                <Pressable  borderColor = "$background300" 
                  onPress={() => handleSelect(item)}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                  }}
                >
                  <Text
                    fontSize={16}
                    color={value === item.toString() ? "$darkBlue500" : "$black"}
                    fontWeight={
                      value === item.toString() ? "bold" : "normal"
                    }
                  >
                    {item}%
                  </Text>
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};
