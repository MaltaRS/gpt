import React from 'react';
import {
  VStack,
  HStack,
  Text,
  Pressable,
  Box,
  Spinner,
  Badge,
  BadgeText,
} from '@/gluestackComponents';

import { CheckCircle, XCircle, RefreshCw, AlertTriangle } from 'lucide-react-native';

interface SimpleAITextReviewProps {
  isLoading: boolean;
  error: string | null;
  overallScore: number;
  summary: string;
  revisedText: string;
  revisionsUsed: number;
  maxRevisions: number;
  canRevise: boolean;
  onApplyRevisedText: () => void;
  onForceRevision: () => void;
  onResetRevisions: () => void;
}

export const SimpleAITextReview: React.FC<SimpleAITextReviewProps> = ({
  isLoading,
  error,
  overallScore,
  summary,
  revisedText,
  revisionsUsed,
  maxRevisions,
  canRevise,
  onApplyRevisedText,
  onForceRevision,
  onResetRevisions,
}) => {
  // Função para obter cor do score
  const getScoreColor = (score: number) => {
    if (score >= 80) return '$success500';
    if (score >= 60) return '$warning500';
    return '$error500';
  };

  // Função para obter cor do contador de revisões
  const getRevisionCountColor = () => {
    if (revisionsUsed >= maxRevisions) return '$error500';
    if (revisionsUsed >= maxRevisions - 1) return '$warning500';
    return '$primary500';
  };

  if (error) {
    return (
      <Box bg="$error50" p="$3" borderRadius="$md" borderWidth={1} borderColor="$error200">
        <HStack alignItems="center" justifyContent="space-between">
          <HStack alignItems="center" gap="$2" flex={1}>
            <XCircle size={16} color="#DC2626" />
            <Text fontSize="$sm" color="$error700" flex={1}>
              {error}
            </Text>
          </HStack>
          {revisionsUsed < maxRevisions && (
            <Pressable onPress={onForceRevision} p="$1">
              <RefreshCw size={16} color="#DC2626" />
            </Pressable>
          )}
        </HStack>
        
        {revisionsUsed >= maxRevisions && (
          <VStack mt="$2" gap="$2">
            <Text fontSize="$xs" color="$error600" textAlign="center">
              Limite de revisões atingido. Você pode resetar o contador se necessário.
            </Text>
            <Pressable
              bg="$error100"
              py="$2"
              px="$3"
              borderRadius="$sm"
              onPress={onResetRevisions}
            >
              <Text
                color="$error700"
                fontSize="$sm"
                fontWeight="$medium"
                textAlign="center"
              >
                Resetar Contador
              </Text>
            </Pressable>
          </VStack>
        )}
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box bg="$backgroundLight50" p="$4" borderRadius="$md">
        <HStack alignItems="center" justifyContent="center" gap="$2">
          <Spinner size="small" color="$primary500" />
          <Text fontSize="$sm" color="$textLight600">
            Revisando texto com IA...
          </Text>
        </HStack>
      </Box>
    );
  }

  if (!revisedText || revisedText.trim() === '') {
    return null;
  }

  return (
    <VStack gap="$3" mb="$32">
      {/* Header com informações gerais */}
      <Box bg="$backgroundLight50" p="$3" borderRadius="$md">
        <HStack alignItems="center" justifyContent="space-between">
          <VStack flex={1}>
            <HStack alignItems="center" gap="$2">
              <Text fontSize="$sm" fontFamily="$Inter_600SemiBold" color="$gray800">
                Revisão Dimber IA
              </Text>
            </HStack>
            {summary && (
              <Text fontSize="$xs" color="$gray700" mt="$1">
                {summary}
              </Text>
            )}
          </VStack>
          
          <HStack alignItems="center" gap="$2">
   
            {canRevise && (
              <Pressable onPress={onForceRevision} p="$1">
                <RefreshCw size={16} color="#6B7280" />
              </Pressable>
            )}
          </HStack>
        </HStack>
      </Box>

      {/* Seção de Texto Revisado */}
      <Box bg="$success50" p="$3" borderRadius="$md" borderWidth={1} borderColor="$success200">
        <VStack gap="$3">
          <HStack alignItems="center" justifyContent="space-between">
            <HStack alignItems="center" gap="$2">
              <CheckCircle size={16} color="#10B981" />
              <Text fontSize="$sm" fontFamily="$Inter_600SemiBold" color="$success700">
                Texto Revisado
              </Text>
            </HStack>
            <Pressable
              bg="$success500"
              py="$2"
              px="$4"
              borderRadius="$full"
              onPress={onApplyRevisedText}
            >
              <Text
                color="white"
                fontSize="$xs"
                fontFamily="$Inter_600SemiBold"
              >
                Aplicar
              </Text>
            </Pressable>
          </HStack>
          
          <Box bg="white" p="$3" borderRadius="$sm" borderWidth={1} borderColor="$success300">
            <Text fontSize="$sm" color="$textLight700" lineHeight="$md">
              {revisedText}
            </Text>
          </Box>
          
          <Text fontSize="$xs" color="$success600" textAlign="center">
            Versão melhorada do seu texto com correções aplicadas
          </Text>
        </VStack>
      </Box>

      {/* Aviso sobre limite de revisões */}
      {!canRevise && (
        <Box bg="$warning50" p="$3" borderRadius="$md" borderWidth={1} borderColor="$warning200">
          <HStack alignItems="center" gap="$2">
            <AlertTriangle size={16} color="#F59E0B" />
            <VStack flex={1}>
              <Text fontSize="$sm" fontFamily="$Inter_600SemiBold" color="$warning700">
                Limite de revisões atingido
              </Text>
              <Text fontSize="$xs" color="$warning600">
                Você usou {maxRevisions} revisões. Para revisar novamente, reset o contador.
              </Text>
            </VStack>
            <Pressable
              bg="$warning100"
              py="$1"
              px="$2"
              borderRadius="$sm"
              onPress={onResetRevisions}
            >
              <Text
                color="$warning700"
                fontSize="$xs"
                fontWeight="$medium"
              >
                Reset
              </Text>
            </Pressable>
          </HStack>
        </Box>
      )}
    </VStack>
  );
};

