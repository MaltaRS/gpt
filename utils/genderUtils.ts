import { SubcategoryMetadata } from "@/connection/category/CategoryConnection";

export type ExtendedSubcategoryMetadata = SubcategoryMetadata & {
  invariant?: boolean;
  customMale?: string;
  customFemale?: string;
  articleMale?: string;
  articleFemale?: string;
  articleNeutral?: string; // opcional para NON_BINARY
};

type Gender = "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";

const normalizeGender = (g: Gender): Gender =>
  g === "TRANS_MALE" ? "MALE" : g === "TRANS_FEMALE" ? "FEMALE" : g;

/** Irregulares agora só com male/female */
type IrregularEntry = { male: string; female: string };

const IRREGULARS: Record<string, IrregularEntry> = {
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

/** Sufixos simples (se habilitado no metadata). */
export const applyGenderSuffix = (
  subcategoryName: string,
  gender: Gender,
  metadata?: SubcategoryMetadata
): string => {
  if (!metadata) return subcategoryName;

  const g = normalizeGender(gender);
  const isMasc = g === "MALE";
  const isFem = g === "FEMALE";

  const shouldApplyMaleSuffix = isMasc && (metadata as any).maleSuffix === true;
  const shouldApplyFemaleSuffix = isFem && (metadata as any).femaleSuffix === true;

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

/** Resolve irregulares considerando trans normalizado. */
function pickIrregular(lowBase: string, gender: Gender): string | null {
  const irr = IRREGULARS[lowBase];
  if (!irr) return null;
  const g = normalizeGender(gender);
  if (g === "MALE") return irr.male;
  if (g === "FEMALE") return irr.female;
  return null; // NON_BINARY: sem forma específica
}

/**
 * Ordem:
 * 1) NON_BINARY → base
 * 2) invariant → base
 * 3) customMale/customFemale (com trans normalizado)
 * 4) IRREGULARS
 * 5) Sufixo (se habilitado)
 * 6) base
 */
export function getGenderedName(
  baseName: string,
  gender: Gender,
  metadata?: ExtendedSubcategoryMetadata
): string {
  const g = normalizeGender(gender);

  if (g === "NON_BINARY") return baseName;
  if (metadata?.invariant) return baseName;

  const isMasc = g === "MALE";
  const isFem = g === "FEMALE";

  if (isMasc && metadata?.customMale) return metadata.customMale;
  if (isFem && metadata?.customFemale) return metadata.customFemale;

  const low = baseName.toLowerCase();
  const irr = pickIrregular(low, g);
  if (irr) return irr;

  return applyGenderSuffix(baseName, g, metadata);
}

/** Artigo padrão */
function defaultArticle(gender: Gender): string {
  const g = normalizeGender(gender);
  if (g === "MALE") return "o";
  if (g === "FEMALE") return "a";
  return ""; // NON_BINARY
}

export function getSubcategoryLabel(
  baseName: string,
  gender: Gender,
  metadata?: ExtendedSubcategoryMetadata,
  opts?: { withArticle?: boolean; capitalizeArticle?: boolean }
): string {
  const name = getGenderedName(baseName, gender, metadata);
  if (!opts?.withArticle) return name;

  const g = normalizeGender(gender);
  let art = "";
  if (g === "MALE") art = metadata?.articleMale ?? defaultArticle("MALE");
  else if (g === "FEMALE") art = metadata?.articleFemale ?? defaultArticle("FEMALE");
  else art = metadata?.articleNeutral ?? defaultArticle("NON_BINARY");

  const article = opts?.capitalizeArticle ? capitalizeFirst(art) : art;
  return article ? `${article} ${name}` : name;
}

function capitalizeFirst(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
