import { useTranslation } from "react-i18next";
import { VStack } from "@/gluestackComponents";
import { useRouter } from "expo-router";
import { Lock, KeyRound, UserRoundX } from "lucide-react-native";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import { BaseContainer } from "@/components/ui/BaseContainer";
import ButtonPadrao from "@/components/ui/PrimaryButton";

import { Feather } from "@expo/vector-icons";

const ConfigSecurity = () => {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("security.title")} />

        <VStack gap="$4" mt="$2">
          {/* extra pequeno */}
          <ButtonPadrao
            title="OK"
            variant="xs"
            icon={<Feather name="check" size={14} color="white" />}
          />

          {/* pequeno */}
          <ButtonPadrao
            title="Cancelar"
            variant="sm"
            icon={<Feather name="x" size={16} color="white" />}
          />

          {/* médio */}
          <ButtonPadrao
            title="Entrar"
            nav="/login"
            variant="md"
            icon={<Feather name="log-in" size={20} color="white" />}
          />

          {/* grande */}
          <ButtonPadrao
            title="Continuar"
            nav="/next"
            variant="lg"
            icon={<Feather name="arrow-right" size={24} color="white" />}
          />

          <ConfigItem
            title={t("security.changePassword")}
            icon={Lock}
            onPress={() => router.push("/changePassword")}
          />
          <ConfigItem
            title={t("security.activate2fa")}
            icon={KeyRound}
            onPress={() => router.push("/securitytwofa")}
          />
          <ConfigItem
            title={t("security.accountDeleted")}
            icon={UserRoundX}
            category="deleteAccount"
            onPress={() => router.push("/deleteAccount")}
          />
        </VStack>
      </VStack>
    </BaseContainer>
  );
};

export default ConfigSecurity;
