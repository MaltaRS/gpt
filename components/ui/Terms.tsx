import { Text } from "@/gluestackComponents";

import { ExternalLink } from "./ExternalLink";
import { useTranslation } from "react-i18next";
 
export const Terms = () => {
    const { t } = useTranslation();
    return (
        <Text textAlign="center" fontSize="$sm" fontFamily="$arialBody">
            {t("signup.termsText")} {" "}
            <ExternalLink href="https://dimber.io/privacy">
                 {t("signup.termsOfUse")} 
            </ExternalLink>{" "}
            {" "}
            <ExternalLink href="https://dimber.io/terms-of-use">
               {t("signup.privacyPolicy")} 
            </ExternalLink>
        </Text>
    );
};
