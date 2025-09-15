import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import ptPT from "./locales/pt-PT.json";
import ptBR from "./locales/pt-BR.json";
import es from "./locales/es.json";
import it from "./locales/it.json";
import fr from "./locales/fr.json";
import ru from "./locales/ru.json";

i18n.use(initReactI18next).init({
    compatibilityJSON: "v4",
    resources: {
        en: { translation: en },
        ptPT: { translation: ptPT },
        ptBR: { translation: ptBR },
        es: { translation: es },
        it: { translation: it },
        fr: { translation: fr },
        ru: { translation: ru },
    },
    fallbackLng: "en", 
    interpolation: {
        escapeValue: false, 
    },
});

export default i18n;
