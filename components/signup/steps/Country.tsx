import { memo } from "react";
import { StyleSheet } from "react-native";

import {
    VStack,
    HStack,
    Box,
    ScrollView,
    Pressable,
    Text,
} from "@/gluestackComponents";

import { useFormContext, Controller } from "react-hook-form";
import { Heading, Paragraph } from "@/components/typography";
import { Colors } from "@/constants/Colors";

// === MESMO PADRÃO DE IMPORTS DO SEU PROJETO ===
import FrancaLogo from "@/assets/icons/franca.svg";
import BrasilLogo from "@/assets/icons/brasil.svg";
import ItaliaLogo from "@/assets/icons/italia.svg";
import EuaLogo from "@/assets/icons/eua.svg";
import PortugalLogo from "@/assets/icons/portugal.svg";
import SpanhaLogo from "@/assets/icons/spanha.svg";
import WorldLogo from "@/assets/icons/world.svg"; // placeholder para AR

// Mapeamento país -> componente de bandeira (20x20)
const FLAG_BY_CODE: Record<
  string,
  React.ComponentType<{ width?: number; height?: number }>
> = {
  BR: BrasilLogo,
  PT: PortugalLogo,
  ES: SpanhaLogo,
  US: EuaLogo,
  FR: FrancaLogo,
  IT: ItaliaLogo,
  AR: WorldLogo,  // <-- substituído: antes era ArgentinaLogo

};

const FlagIcon = ({ code }: { code: keyof typeof FLAG_BY_CODE | string }) => {
  const Comp = FLAG_BY_CODE[code as keyof typeof FLAG_BY_CODE];
  if (!Comp) return null;
  return <Comp width={20} height={20} />;
};

export const StepCountry = memo(() => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const countries = [
    { value: "BR", label: "Brasil" },
    { value: "US", label: "Estados Unidos da América" },
    { value: "PT", label: "Portugal" },
    { value: "ES", label: "Espanha" },
    { value: "FR", label: "França" },
    { value: "IT", label: "Itália" },
    { value: "AR", label: "Argentina" },

  ];

  return (
    <>
      <Heading size="2xl">Qual é o seu país de residência?</Heading>
      <Paragraph mb="$4">
        Selecione o país onde você mora, ele é essencial para facilitar
        pagamentos, recebimentos e verificação do seu cadastro.
      </Paragraph>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Controller
          control={control}
          name="country"
          defaultValue="BR"
          render={({ field: { onChange, value } }) => (
            <VStack gap="$3" mt="$4">
              {countries.map((country) => (
                <Pressable
                  key={country.value}
                  onPress={() => onChange(country.value)}
                >
                  <HStack
                    alignItems="center"
                    justifyContent="space-between"
                    py="$3"
                  >
                    {/* Esquerda: container 36 com fundo gray100 + bandeira 20 */}
                    <HStack alignItems="center" gap="$3">
                      <Box style={styles.iconContainer}>
                        <FlagIcon code={country.value} />
                      </Box>
                      <Paragraph
                        weight={
                          value === country.value ? "semibold" : "normal"
                        }
                      >
                        {country.label}
                      </Paragraph>
                    </HStack>

                    {/* Direita: rádio customizado (inalterado) */}
                    <Box
                      w="$5"
                      h="$5"
                      borderRadius="$full"
                      borderWidth={2}
                      borderColor={
                        value === country.value ? "$primaryDefault" : "$gray400"
                      }
                      alignItems="center"
                      justifyContent="center"
                    >
                      {value === country.value && (
                        <Box
                          w="$3"
                          h="$3"
                          borderRadius="$full"
                          backgroundColor="$primaryDefault"
                        />
                      )}
                    </Box>
                  </HStack>
                </Pressable>
              ))}
            </VStack>
          )}
        />
      </ScrollView>

      {errors.country?.message &&
        typeof errors.country.message === "string" && (
          <Text color="$negative" fontSize="$md" mt="$2">
            {errors.country.message}
          </Text>
        )}
    </>
  );
});

StepCountry.displayName = "StepCountry";

const styles = StyleSheet.create({
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.gray100,
  },
});
