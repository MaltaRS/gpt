# 📱 Dimber - Aplicativo Mobile

## 🎯 Visão Geral

O **Dimber** é um aplicativo mobile desenvolvido em **React Native** com **Expo**, focado em conectar profissionais e usuários para conversas pagas. O app oferece uma experiência completa de matchmaking com sistema de pagamentos integrado, chat em tempo real e verificação biométrica.

## 🛠️ Tecnologias Principais

### Framework & Runtime
- **React Native 0.76.3** - Framework mobile cross-platform
- **Expo SDK 52** - Plataforma de desenvolvimento e build
- **TypeScript** - Tipagem estática para JavaScript

### Navegação & Roteamento
- **Expo Router** - Sistema de navegação baseado em arquivos

### Gerenciamento de Estado
- **Zustand** - Gerenciamento de estado leve e simples
- **React Query (TanStack)** - Gerenciamento de estado server
- **React native MMKV** - Persistência local de dados salvos tanto de forma criptografada quanto não criptografada (SecureStorage.ts)

### UI & Design
- **Gluestack UI v1** - Biblioteca de componentes unificada
- **Expo Vector Icons** - Ícones otimizados
- **Lucide Icons** - Ícones Lucide

### Comunicação & APIs
- **Axios** - Cliente HTTP para APIs REST
- **Socket.io** - Comunicação em tempo real

### Validação e formulários
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de dados
- **@hookform/resolvers** - Integração React Hook Form + Zod

### Integrações Externas
- **Stripe** - Processamento de pagamentos
- **Firebase** - Autenticação e storage
- **Google Sign-In** - Login com Google
- **Expo Notifications** - Notificações push

### Utilitários
- **i18next** - Internacionalização
- **date-fns** - Manipulação de datas
- **MMKV** - Storage rápido nativo

## 📁 Estrutura do Projeto

```
dimber_app/
├── app/                    # Páginas/Rotas (Expo Router)
│   ├── _layout.tsx        # Layout principal
│   ├── (auth)/            # Grupo de autenticação
│   ├── (tabs)/            # Navegação por abas
│   ├── (config)/          # Configurações
│   └── (wallet)/          # Carteira/Pagamentos
├── components/            # Componentes reutilizáveis
│   ├── ui/               # Componentes base
│   ├── chats/            # Componentes de chat
│   ├── payment/          # Componentes de pagamento
│   └── profile/          # Componentes de perfil
├── connection/           # Camada de conexão com API
│   ├── auth.ts           # Autenticação
│   ├── conversations.ts  # Conversas
│   ├── wallet.ts         # Carteira
│   └── ...
├── Context/             # Context Providers
│   ├── AuthProvider.tsx    # Autenticação
│   ├── SocketProvider.tsx  # WebSocket
│   └── ChatProvider.tsx    # Chat
├── hooks/               # Custom Hooks
├── stores/              # Estado global (Zustand)
├── utils/               # Utilitários
├── constants/           # Constantes
├── schemas/             # Validações Zod
└── assets/              # Imagens, ícones, fonts
```

## 🚀 Funcionalidades Principais

### 👤 Sistema de Autenticação
- **Login tradicional** (email/senha)
- **Login social** (Google)
- **Verificação biométrica** (FaceTec)
- **Recuperação de senha** segura

### 💬 Chat e Conversas
- **Chat em tempo real** via Socket.io
- **Sistema de pagamentos** integrado
- **Controle de mensagens** por tempo
- **Notificações push** de novas mensagens

### 👥 Descoberta de Usuários
- **Busca inteligente** por nome/username
- **Filtros avançados** (categoria, localização, etc.)
- **Sistema de favoritos**
- **Ranking de popularidade**

### 💰 Sistema Financeiro
- **Carteira digital** integrada
- **Pagamentos via Stripe**
- **PIX brasileiro** integrado
- **Histórico de transações**
- **Saque de fundos**

### ⚙️ Configurações
- **Perfil personalizado**
- **Preferências de notificação**
- **Configurações de privacidade**
- **Idioma e localização**

## 📱 Arquitetura

### Padrão de Pastas
- **Feature-based**: Organização por funcionalidade
- **Componentes**: Reutilizáveis e tipados
- **Separação clara**: UI, lógica, dados

### 📡 Estrutura de Queries (Connection Layer)

#### Padrão Correto - Connection + React Query
```typescript
// 1. CRIAR FUNÇÃO NA PASTA connection/
// connection/auth.ts
export const loginUser = async (credentials: LoginCredentials) => {
  const { data } = await api.post('/auth/login', credentials);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get('/user/profile');
  return data;
};

// connection/conversations.ts
export const findConversations = async (pageParam: number, filter: string) => {
  const { data } = await api.get('/conversation', {
    params: { offset: pageParam, ...(filter !== '' && { filter }) }
  });
  return data;
};

export const findConversationById = async (conversationId: string) => {
  const { data } = await api.get(`/conversation/${conversationId}/messages`);
  return data;
};
```

```typescript
// 2. USAR NO COMPONENTE COM REACT QUERY
// pages/conversation/[conversationId].tsx
import { findConversationById } from '@/connection/conversations/ConversationConnection';
import { useQuery } from '@tanstack/react-query';

export default function ConversationPage() {
  const { conversationId } = useLocalSearchParams();

  const { data: conversation, isLoading } = useQuery({
    queryKey: ['conversationMessage', conversationId],
    queryFn: () => findConversationById(conversationId),
    staleTime: 20000,
  });

  // Restante do componente...
}
```

### 🧩 Componentes e Estilização

#### Uso do Gluestack UI (Sem Stylesheet)
```typescript
// ❌ NÃO usar Stylesheet
// const styles = StyleSheet.create({ ... });

// ✅ Usar propriedades do Gluestack v1
import { VStack, HStack, Text, Button, ButtonText } from '@/gluestackComponents';

export function UserCard({ user }: { user: User }) {
  return (
    <VStack
      bgColor="$white"
      p="$4"
      borderRadius="$lg"
      borderWidth={1}
      borderColor="$gray200"
    >
      <HStack gap="$3" alignItems="center">
        <Avatar source={{ uri: user.avatar }} />
        <VStack flex={1}>
          <Text fontSize="$lg" fontWeight="$semibold" color="$gray900">
            {user.name}
          </Text>
          <Text fontSize="$sm" color="$gray600">
            {user.profession}
          </Text>
        </VStack>
        <Button
          bgColor="$blue500"
          px="$4"
          py="$2"
          borderRadius="$md"
          onPress={() => handleContact(user)}
        >
          <ButtonText color="$white" fontWeight="$medium">
            Contatar
          </ButtonText>
        </Button>
      </HStack>
    </VStack>
  );
}
```

#### Tratamento de Loading com SkeletonBox
```typescript
// components/UserList.tsx
import { VStack } from '@/gluestackComponents';
import { UserCard } from './UserCard';
import { SkeletonBox } from '@/components/ui/SkeletonBox';

export function UserList() {
  const { data: users, isLoading } = useUsers();

  if (isLoading) {
    return (
      <VStack gap="$4">
        <SkeletonBox height={80} />
        <SkeletonBox height={80} />
        <SkeletonBox height={80} />
      </VStack>
    );
  }

  return (
    <VStack gap="$4">
      {users?.map((user) => (
        <UserCard key={user.id} user={user} />
      ))}
    </VStack>
  );
}
```

### Gerenciamento de Estado
```typescript
// Zustand Store
interface AuthStore {
  user: User | null;
  login: (credentials) => Promise<void>;
  logout: () => void;
}

// React Query
const { data: conversations } = useQuery({
  queryKey: ['conversations'],
  queryFn: fetchConversations,
});
```

### Navegação
```typescript
// Expo Router (file-based routing)
app/
├── (tabs)/
│   ├── _layout.tsx
│   ├── explore.tsx
│   ├── chats.tsx
│   ├── wallet.tsx
│   └── config.tsx
└── (auth)/
    ├── index.tsx
    └── signup.tsx
```

## 🔧 Desenvolvimento

### Scripts Disponíveis
```bash
yarn start          # Inicia servidor de desenvolvimento
yarn android        # Build para Android
yarn ios           # Build para iOS
yarn web           # Versão web
yarn test          # Executa testes
yarn lint          # Verifica código
```

### Configurações
- **TypeScript** configurado para strict mode
- **ESLint** com regras do Expo
- **Prettier** para formatação automática
- **Patch-package** para correções de dependências

## 🌐 Integração com Backend

### API Client
```typescript
// Axios configurado com interceptors
const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
});

// Interceptores para autenticação automática
api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Real-time Communication
```typescript
// Socket.io para chat
const socket = io(process.env.EXPO_PUBLIC_SOCKET_URL);

socket.on('newMessage', (message) => {
  // Atualizar estado do chat
  updateChatState(message);
});
```

## 📦 Build & Deployment

### Configuração EAS
```json
// eas.json
{
  "build": {
    "preview-android": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

### Plataformas Suportadas
- **Android** (APK/AAB)
- **iOS** (IPA via TestFlight)
- **Web** (via Expo)

## 🎨 Design System

### Componentes Base
- **Gluestack UI v1** como base
- **Propriedades Gluestack** para estilização
- **Ícones consistentes** (Expo Vector Icons / Lucide Icons) 
- **Tipografia padronizada**

### Temas
- **Cores definidas** em constants - baseadas nas configurações do gluestack 
- **Design responsivo**

## 🔒 Segurança

### Armazenamento Seguro
- **MMKV** para dados sensíveis
- **Criptografia** automática

### Autenticação
- **JWT tokens** com refresh
- **Biometria** opcional
- **Sessões seguras**

## 🌍 Internacionalização

### Suporte a Idiomas
- **i18next** configurado
- **Traduções JSON** organizadas
- **RTL support** preparado

### Estrutura de Traduções
```
src/locales/
├── pt-BR.json
├── en-US.json
└── es-ES.json
```

## 🚀 Performance

### Otimizações
- **React Query** para cache inteligente
- **Lazy loading** de componentes
- **Image optimization** com Expo Image
- **Bundle splitting** automático
- **Gluestack UI** para componentes otimizados

### Monitoramento
- **React DevTools** para debugging
- **Flipper** para inspeção nativa
- **Performance monitoring** integrado

## 📚 Próximos Passos

### Melhorias Planejadas
- **Offline support** completo
- **Push notifications** avançadas
- **Deep linking** melhorado
- **A11y** (acessibilidade)
- **Testing** automatizado

### Manutenção
- **Atualizações regulares** de dependências
- **Code quality** mantido
- **Documentação** atualizada
- **Performance** monitorada

---