import { Text } from "@/gluestackComponents";

import { ExternalLink } from "./ExternalLink";
import { useTranslation } from "react-i18next";
 
export const Terms = () => {
    const { t } = useTranslation();
    return (
        <Text textAlign="center" fontSize="$sm" fontFamily="$arialBody">
            {t("signup.termsText")} {" "}
            <ExternalLink href="https://www.google.com">
                 {t("signup.termsOfUse")} 
            </ExternalLink>{" "}
            {" "}
            <ExternalLink href="https://www.google.com">
               {t("signup.privacyPolicy")} 
            </ExternalLink>
        </Text>
    );
};
