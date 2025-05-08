# Instruções 

yarn add i18next react-i18next
npx expo install expo-localization (detect o idioma)
 

## arquivos alterados:

app/(auth)/index   import { useTranslation } from 'react-i18next';
                   const { t } = useTranslation(); 

app/_layout        import "../src/i18n" 

app/(config)/(app)/languages.tsx (completo)

## app.json
{
  "expo": {
    "plugins": ["expo-localization"]
  }
}



## criei pasta src na raiz do projeto

src/i18n.ts
src/locales
src/locales/en.json
src/locales/es.json
src/locales/fr.json
src/locales/it.json
src/locales/pt-BR.json
src/locales/pt-PT.json


o idioma é selecionado com ptBR quando ele nao identifica o idioma do device, 
por isso a importancia de ativar um detector.

integrar ao banco de dados para que mantenha o estado 

ajustar o toast como o padrão que esta no app

## Qrcode implementation
npx expo install react-native-svg
npm install react-native-qrcode-svg

tela invitefriends.tsx alterada com a funcionabilidade
