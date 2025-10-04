import { SubcategoryMetadata } from "@/connection/category/CategoryConnection";

/**
 * Extensões opcionais no metadata (retrocompatível):
 * - invariant: não flexiona (mantém como está)
 * - customMale/customFemale: forma completa personalizada ("juiz"/"juíza")
 * - articleMale/articleFemale: artigos personalizados (default: "o"/"a")
 * - maleSuffix/femaleSuffix: já existiam no seu metadata original (boolean)
 */
export type ExtendedSubcategoryMetadata = SubcategoryMetadata & {
  invariant?: boolean;
  customMale?: string;
  customFemale?: string;
  articleMale?: string;
  articleFemale?: string;
};

type Gender = "MALE" | "FEMALE";

/**
 * Regras irregulares comuns (minúsculas). Se quiser, expanda esta lista.
 * A chave é a FORMA BASE neutra que você usa no seu seed (ex.: "ator", "juiz", "embaixador").
 */
/** Regras irregulares e frases completas (minúsculas). */
const IRREGULARS: Record<string, { male: string; female: string }> = {
  // ===== Arte & Cultura =====
   "produtor de eventos": { male: "Produtor de Eventos", female: "Produtora de Eventos" },
   "conselheiro espiritual": { male: "Conselheiro Espiritual", female: "Conselheira Espiritual" },
   "analista financeiro": { male: "Analista Financeiro", female: "Analista Financeira" },
   
   // ===== beleza & estética =====
   "maquiador": { male: "Maquiador", female: "Maquiadora" },
   "consultor de estética avançada": { male: "Consultor de Estética Avançada", female: "Consultora de Estética Avançada" },
   "cabeleireiro": { male: "Cabeleireiro", female: "Cabeleireira" },
   "barbeiro": { male: "Barbeiro", female: "Barbeira" },
   
   // ===== cinema e tv =====
   "diretor de cinema": { male: "Diretor de Cinema", female: "Diretora de Cinema" },
   "diretor de arte": { male: "Diretor de Arte", female: "Diretora de Arte" },
   "ator": { male: "Ator", female: "Atriz" },
   "diretor de videoclipes": { male: "Diretor de Videoclipes", female: "Diretora de Videoclipes" },
   "dublador": { male: "Dublador", female: "Dubladora" },
   "apresentador": { male: "Apresentador", female: "Apresentadora" },
   "diretor de fotografia": { male: "Diretor de Fotografia", female: "Diretora de Fotografia" },
   
   // ===== corporativo =====
   "co-fundador": { male: "Co-fundador", female: "Co-fundadora" },
   "cofundador": { male: "Cofundador", female: "Cofundadora" },
   "co fundador": { male: "Co Fundador", female: "Co Fundadora" },
   "diretor comercial": { male: "Diretor Comercial", female: "Diretora Comercial" },
   "gestor empresarial": { male: "Gestor Empresarial", female: "Gestora Empresarial" },
   "administrador": { male: "Administrador", female: "Administradora" },
   "empresário": { male: "Empresário", female: "Empresária" },
   "advogado": { male: "Advogado", female: "Advogada" },
   "fundador de startup": { male: "Fundador de Startup", female: "Fundadora de Startup" },
   
   // ===== educação =====
   "professor": { male: "Professor", female: "Professora" },
   "tutor particular": { male: "Tutor Particular", female: "Tutora Particular" },
   "professor de idiomas": { male: "Professor de Idiomas", female: "Professora de Idiomas" },
   "pedagogo": { male: "Pedagogo", female: "Pedagoga" },
   "pesquisador": { male: "Pesquisador", female: "Pesquisadora" },
   "preparador para concursos": { male: "Preparador para Concursos", female: "Preparadora para Concursos" },
   "orientador educacional": { male: "Orientador Educacional", female: "Orientadora Educacional" },
   "escritor acadêmico": { male: "Escritor Acadêmico", female: "Escritora Acadêmica" },
   "mentor acadêmico": { male: "Mentor Acadêmico", female: "Mentora Acadêmica" },
   "consultor educacional": { male: "Consultor Educacional", female: "Consultora Educacional" },
   "educador infantil": { male: "Educador Infantil", female: "Educadora Infantil" },
   
   // ===== esporte =====
   "jogador de futebol": { male: "Jogador de Futebol", female: "Jogadora de Futebol" },
   "jogador de basquete": { male: "Jogador de Basquete", female: "Jogadora de Basquete" },
   "jogador de vôlei": { male: "Jogador de Vôlei", female: "Jogadora de Vôlei" },
   "lutador de mma": { male: "Lutador de MMA", female: "Lutadora de MMA" },
   "boxeador": { male: "Boxeador", female: "Boxeadora" },
   "corredor": { male: "Corredor", female: "Corredora" },
   "nadador": { male: "Nadador", female: "Nadadora" },
   "atleta olímpico": { male: "Atleta Olímpico", female: "Atleta Olímpica" },
   "técnico esportivo": { male: "Técnico Esportivo", female: "Técnica Esportiva" },
   "preparador físico": { male: "Preparador Físico", female: "Preparadora Física" },
   "massagista esportivo": { male: "Massagista Esportivo", female: "Massagista Esportiva" },
   "árbitro": { male: "Árbitro", female: "Árbitra" },
   "comentarista esportivo": { male: "Comentarista Esportivo", female: "Comentarista Esportiva" },
   "jornalista esportivo": { male: "Jornalista Esportivo", female: "Jornalista Esportiva" },
   "nutricionista esportivo": { male: "Nutricionista Esportivo", female: "Nutricionista Esportiva" },
   "treinador": { male: "Treinador", female: "Treinadora" },
   "coach esportivo": { male: "Coach Esportivo", female: "Coach Esportiva" },
   "fisioterapeuta esportivo": { male: "Fisioterapeuta Esportivo", female: "Fisioterapeuta Esportiva" },
   
   // ===== finanças =====
   "consultor financeiro": { male: "Consultor Financeiro", female: "Consultora Financeira" },
   "assessor de investimentos": { male: "Assessor de Investimentos", female: "Assessora de Investimentos" },
   "corretor de imóveis": { male: "Corretor de Imóveis", female: "Corretora de Imóveis" },
   "corretor de seguros": { male: "Corretor de Seguros", female: "Corretora de Seguros" },
   "planejador financeiro pessoal": { male: "Planejador Financeiro Pessoal", female: "Planejadora Financeira Pessoal" },
   "contador": { male: "Contador", female: "Contadora" },
   "auditor fiscal": { male: "Auditor Fiscal", female: "Auditora Fiscal" },
   "perito financeiro": { male: "Perito Financeiro", female: "Perita Financeira" },
   "gestor de fundos": { male: "Gestor de Fundos", female: "Gestora de Fundos" },
   "consultor tributário": { male: "Consultor Tributário", female: "Consultora Tributária" },
   "consultor de fintech": { male: "Consultor de Fintech", female: "Consultora de Fintech" },
   "gestor de patrimônio": { male: "Gestor de Patrimônio", female: "Gestora de Patrimônio" },
   "consultor de fusões e aquisições": { male: "Consultor de Fusões e Aquisições", female: "Consultora de Fusões e Aquisições" },
   
   // ===== gastronomia =====
   "cozinheiro": { male: "Cozinheiro", female: "Cozinheira" },
   
   // ===== marketing =====
   "gestor de marketing": { male: "Gestor de Marketing", female: "Gestora de Marketing" },
   "gestor de tráfego": { male: "Gestor de Tráfego", female: "Gestora de Tráfego" },
   "editor de vídeo": { male: "Editor de Vídeo", female: "Editora de Vídeo" },
   "infoprodutor": { male: "Infoprodutor", female: "Infoprodutora" },
   "gestor de lançamentos": { male: "Gestor de Lançamentos", female: "Gestora de Lançamentos" },
   "blogueiro": { male: "Blogueiro", female: "Blogueira" },
   
   // ===== moda =====
   "consultor de imagem": { male: "Consultor de Imagem", female: "Consultora de Imagem" },
   "diretor criativo": { male: "Diretor Criativo", female: "Diretora Criativa" },
   
   // ===== música =====
   "cantor": { male: "Cantor", female: "Cantora" },
   "compositor": { male: "Compositor", female: "Compositora" },
   "produtor musical": { male: "Produtor Musical", female: "Produtora Musical" },
   "músico instrumentista": { male: "Músico Instrumentista", female: "Música Instrumentista" },
   "maestro": { male: "Maestro", female: "Maestrina" },
   "técnico de som": { male: "Técnico de Som", female: "Técnica de Som" },
   "engenheiro de áudio": { male: "Engenheiro de Áudio", female: "Engenheira de Áudio" },
   "professor de música": { male: "Professor de Música", female: "Professora de Música" },
   
   // ===== saúde =====
   "médico": { male: "Médico", female: "Médica" },
   "enfermeiro": { male: "Enfermeiro", female: "Enfermeira" },
   "psicólogo": { male: "Psicólogo", female: "Psicóloga" },
   "educador físico": { male: "Educador Físico", female: "Educadora Física" },
   "farmacêutico": { male: "Farmacêutico", female: "Farmacêutica" },
   "cirurgião plástico": { male: "Cirurgião Plástico", female: "Cirurgiã Plástica" },
   "cirurgião": { male: "Cirurgião", female: "Cirurgiã" },
   "médico esportivo": { male: "Médico Esportivo", female: "Médica Esportiva" },
   "pesquisador (saúde)": { male: "Pesquisador", female: "Pesquisadora" },
   
   // ===== tecnologia =====
   "desenvolvedor frontend": { male: "Desenvolvedor Frontend", female: "Desenvolvedora Frontend" },
   "desenvolvedor backend": { male: "Desenvolvedor Backend", female: "Desenvolvedora Backend" },
   "desenvolvedor mobile": { male: "Desenvolvedor Mobile", female: "Desenvolvedora Mobile" },
   "engenheiro de software": { male: "Engenheiro de Software", female: "Engenheira de Software" },
   "engenheiro devops": { male: "Engenheiro DevOps", female: "Engenheira DevOps" },
   "programador de jogos": { male: "Programador de Jogos", female: "Programadora de Jogos" },
   "engenheiro de machine learning": { male: "Engenheiro de Machine Learning", female: "Engenheira de Machine Learning" },
   "arquiteto de software": { male: "Arquiteto de Software", female: "Arquiteta de Software" },
   "desenvolvedor fullstack": { male: "Desenvolvedor Fullstack", female: "Desenvolvedora Fullstack" },
   
   // ===== extras =====
   "empreendedor": { male: "Empreendedor", female: "Empreendedora" },
   "pintor": { male: "Pintor", female: "Pintora" },
   "escritor": { male: "Escritor", female: "Escritora" },
   "tutor": { male: "Tutor", female: "Tutora" },
   
   "líder religioso": { male: "Líder Religioso", female: "Líder Religiosa" },
   
   "músico": { male: "Músico", female: "Musicista" },

};


export const applyGenderSuffix = (
  subcategoryName: string,
  gender: Gender,
  metadata?: SubcategoryMetadata
): string => {
  if (!metadata) return subcategoryName;

  const shouldApplyMaleSuffix = gender === "MALE" && (metadata as any).maleSuffix === true;
  const shouldApplyFemaleSuffix = gender === "FEMALE" && (metadata as any).femaleSuffix === true;

  if (shouldApplyMaleSuffix) {
    if (subcategoryName.endsWith("o")) return subcategoryName;
    const baseName = subcategoryName.endsWith("a") ? subcategoryName.slice(0, -1) : subcategoryName;
    return `${baseName}o`;
  }

  if (shouldApplyFemaleSuffix) {
    if (subcategoryName.endsWith("a")) return subcategoryName;
    const baseName = subcategoryName.endsWith("o") ? subcategoryName.slice(0, -1) : subcategoryName;
    return `${baseName}a`;
  }

  return subcategoryName;
};

/**
 * Flexiona nome considerando:
 * 1) metadata.invariant
 * 2) metadata.customMale/customFemale
 * 3) tabela de irregulares
 * 4) fallback com applyGenderSuffix (se maleSuffix/femaleSuffix ativos)
 * 5) fallback final: retorna como veio
 */
export function getGenderedName(
  baseName: string,
  gender: Gender,
  metadata?: ExtendedSubcategoryMetadata
): string {
  if (!metadata) {
    // tenta irregulares mesmo sem metadata
    const low = baseName.toLowerCase();
    if (IRREGULARS[low]) return IRREGULARS[low][gender === "MALE" ? "male" : "female"];
    return baseName;
  }

  if (metadata.invariant) return baseName;

  // custom override total
  if (gender === "MALE" && metadata.customMale) return metadata.customMale;
  if (gender === "FEMALE" && metadata.customFemale) return metadata.customFemale;

  // irregulares
  const low = baseName.toLowerCase();
  if (IRREGULARS[low]) return IRREGULARS[low][gender === "MALE" ? "male" : "female"];

  // fallback do seu sufixo
  const withSuffix = applyGenderSuffix(baseName, gender, metadata);
  return withSuffix;
}

/** Artigo padrão se não houver no metadata. */
function defaultArticle(gender: Gender): string {
  return gender === "MALE" ? "o" : "a";
}

/**
 * Monta rótulo final, com opção de incluir artigo.
 * - withArticle: inclui "o"/"a" (ou personalizados do metadata)
 * - capitalizeArticle: se true, capitaliza o artigo (ex.: "O Psicólogo")
 */
export function getSubcategoryLabel(
  baseName: string,
  gender: Gender,
  metadata?: ExtendedSubcategoryMetadata,
  opts?: { withArticle?: boolean; capitalizeArticle?: boolean }
): string {
  const name = getGenderedName(baseName, gender, metadata);
  if (!opts?.withArticle) return name;

  const art =
    (gender === "MALE"
      ? metadata?.articleMale ?? defaultArticle("MALE")
      : metadata?.articleFemale ?? defaultArticle("FEMALE"));

  const article = opts?.capitalizeArticle ? capitalizeFirst(art) : art;
  return `${article} ${name}`;
}

function capitalizeFirst(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
