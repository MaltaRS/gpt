import { useState, useEffect, useCallback, useRef } from 'react';

export interface SimpleAIReviewResult {
  revisedText: string;
  overallScore: number;
  summary: string;
}

interface UseSimpleTextReviewAIOptions {
  enabled?: boolean;
  debounceMs?: number;
  minTextLength?: number;
  maxTextLength?: number;
  apiKey?: string;
  maxRevisions?: number; // Limite máximo de revisões
}

interface UseSimpleTextReviewAIReturn {
  isLoading: boolean;
  error: string | null;
  overallScore: number;
  summary: string;
  revisedText: string;
  revisionsUsed: number;
  maxRevisions: number;
  canRevise: boolean;
  applyRevisedText: () => string;
  forceRevision: () => void;
  resetRevisionCount: () => void;
  clearState: () => void; // Nova função para limpar estado
}

// Cache para evitar análises repetidas
const analysisCache = new Map<string, SimpleAIReviewResult>();

// Função para gerar hash do texto
const generateTextHash = (text: string): string => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString();
};

// Função para chamar a API da OpenAI (versão simplificada)
const analyzeTextWithAI = async (text: string, apiKey?: string): Promise<SimpleAIReviewResult> => {
  const prompt = `
Revise o seguinte texto em português brasileiro e forneça uma versão melhorada.
Retorne um JSON com a seguinte estrutura:

{
  "revisedText": "Versão completa do texto com todas as melhorias aplicadas",
  "overallScore": 85,
  "summary": "Resumo das melhorias realizadas"
}

INSTRUÇÕES:
- Corrija erros gramaticais, ortográficos e de concordância
- Melhore a clareza e fluidez do texto
- Ajuste o tom para ser mais adequado
- Mantenha o sentido e a intenção originais
- Se o texto já estiver bem escrito, faça apenas pequenos ajustes de polimento

Texto para revisar:
"${text}"

Responda APENAS com o JSON válido, sem texto adicional.
`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey || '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'}`,      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'Você é um especialista em revisão de textos em português brasileiro. Sempre responda com JSON válido.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('Resposta vazia da API');
    }

    let result: SimpleAIReviewResult;
    try {
      result = JSON.parse(content);
    } catch (parseError) {
      console.error('Erro ao fazer parse da resposta:', content);
      throw new Error('Resposta inválida da IA');
    }

    // Garantir que o texto revisado existe
    if (!result.revisedText) {
      result.revisedText = text; // Fallback para o texto original
    }

    return result;
  } catch (error) {
    console.error('Erro ao analisar texto com IA:', error);
    throw new Error('Falha ao revisar o texto. Verifique sua conexão e tente novamente.');
  }
};

export const useSimpleTextReviewAI = (
  text: string,
  options: UseSimpleTextReviewAIOptions = {}
): UseSimpleTextReviewAIReturn => {
  const {
    enabled = true,
    debounceMs = 2000,
    minTextLength = 10,
    maxTextLength = 840,
    maxRevisions = 2, // Limite padrão de 2 revisões
    apiKey,
  } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overallScore, setOverallScore] = useState(0);
  const [summary, setSummary] = useState('');
  const [revisedText, setRevisedText] = useState('');
  const [revisionsUsed, setRevisionsUsed] = useState(0); // Conta aplicações, não análises
  const [analysisCount, setAnalysisCount] = useState(0); // Conta análises feitas
  
  const debounceTimerRef = useRef<NodeJS.Timeout>();
  const currentTextRef = useRef(text);
  const originalTextRef = useRef(text);

  // Verificar se ainda pode revisar (baseado em análises, não aplicações)
  const canRevise = analysisCount < maxRevisions;

  // Função para aplicar o texto revisado completo
  const applyRevisedText = useCallback((): string => {
    if (!revisedText) return text;
    
    // Incrementar contador de aplicações
    setRevisionsUsed(prev => prev + 1);
    
    return revisedText;
  }, [revisedText, text]);

  // Função para analisar o texto
  const analyzeText = useCallback(async (textToAnalyze: string, force: boolean = false) => {
    if (!enabled || textToAnalyze.length < minTextLength || textToAnalyze.length > maxTextLength) {
      setOverallScore(0);
      setSummary('');
      setRevisedText('');
      return;
    }

    const textHash = generateTextHash(textToAnalyze);
    
    // Verificar cache primeiro
    const cachedResult = analysisCache.get(textHash);
    if (cachedResult && !force) {
      setOverallScore(cachedResult.overallScore);
      setSummary(cachedResult.summary);
      setRevisedText(cachedResult.revisedText);
      return;
    }

    // Verificar limite de revisões APÓS verificar cache
    if (!force && analysisCount >= maxRevisions) {
      setError(`Limite de ${maxRevisions} revisões atingido.`);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeTextWithAI(textToAnalyze, apiKey);
      
      // Verificar se o texto ainda é o mesmo
      if (currentTextRef.current === textToAnalyze) {
        setOverallScore(result.overallScore);
        setSummary(result.summary);
        setRevisedText(result.revisedText);
        
        // Incrementar contador de análises apenas para novas análises
        if (!cachedResult || force) {
          setAnalysisCount(prev => prev + 1);
        }
        
        // Salvar no cache
        analysisCache.set(textHash, result);
        
        // Limitar tamanho do cache
        if (analysisCache.size > 20) {
          const firstKey = analysisCache.keys().next().value;
          analysisCache.delete(firstKey);
        }
      }
    } catch (err) {
      if (currentTextRef.current === textToAnalyze) {
        setError(err instanceof Error ? err.message : 'Erro desconhecido');
        setOverallScore(0);
        setSummary('');
        setRevisedText('');
      }
    } finally {
      if (currentTextRef.current === textToAnalyze) {
        setIsLoading(false);
      }
    }
  }, [enabled, minTextLength, maxTextLength, apiKey, canRevise, maxRevisions]);

  // Função para forçar nova revisão (ignora limite temporariamente)
  const forceRevision = useCallback(() => {
    if (analysisCount >= maxRevisions) {
      setError(`Limite máximo de ${maxRevisions} revisões atingido.`);
      return;
    }
    analyzeText(text, true);
  }, [text, analyzeText, analysisCount, maxRevisions]);

  // Função para resetar contador de revisões
  const resetRevisionCount = useCallback(() => {
    setRevisionsUsed(0);
    setAnalysisCount(0);
    setError(null);
    originalTextRef.current = text;
  }, [text]);

  // Função para limpar todo o estado (quando IA é desativada)
  const clearState = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setOverallScore(0);
    setSummary('');
    setRevisedText('');
    // Não resetar revisionsUsed para manter o controle de limite
  }, []);

  // Effect para debounce e análise automática
  useEffect(() => {
    currentTextRef.current = text;

    // Se o texto mudou significativamente do original, resetar contadores
    if (originalTextRef.current && text !== originalTextRef.current) {
      const similarity = text.length / originalTextRef.current.length;
      if (similarity < 0.7 || similarity > 1.3) {
        // Texto mudou muito, resetar contadores
        setRevisionsUsed(0);
        setAnalysisCount(0);
        originalTextRef.current = text;
      }
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      if (analysisCount < maxRevisions) {
        analyzeText(text);
      }
    }, debounceMs);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [text, analyzeText, debounceMs, analysisCount, maxRevisions]);

  // Cleanup ao desmontar
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    isLoading,
    error,
    overallScore,
    summary,
    revisedText,
    revisionsUsed,
    maxRevisions,
    canRevise,
    applyRevisedText,
    forceRevision,
    resetRevisionCount,
    clearState,
  };
};

