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
    "produtor de eventos": {
        male: "produtor de eventos",
        female: "produtora de eventos",
    },
    "conselheiro espiritual": {
        male: "conselheiro espiritual",
        female: "conselheira espiritual",
    },
    "analista financeiro": {
        male: "analista financeiro",
        female: "analista financeira",
    },

    // ===== Beleza & Estética =====
    maquiador: { male: "maquiador", female: "maquiadora" },
    "consultor de estética avançada": {
        male: "consultor de estética avançada",
        female: "consultora de estética avançada",
    },
    esteticista: { male: "esteticista", female: "esteticista" }, // invariável
    cabeleireiro: { male: "cabeleireiro", female: "cabeleireira" },
    barbeiro: { male: "barbeiro", female: "barbeira" },
    "nail designer": { male: "nail designer", female: "nail designer" }, // invariável (inglês)
    "especialista em skincare": {
        male: "especialista em skincare",
        female: "especialista em skincare",
    }, // invariável
    bioesteticista: { male: "bioesteticista", female: "bioesteticista" }, // invariável

    // ===== Cinema e TV =====
    "diretor de cinema": {
        male: "diretor de cinema",
        female: "diretora de cinema",
    },
    "diretor de arte": { male: "diretor de arte", female: "diretora de arte" },
    ator: { male: "ator", female: "atriz" },
    "diretor de videoclipes": {
        male: "diretor de videoclipes",
        female: "diretora de videoclipes",
    },
    dublador: { male: "dublador", female: "dubladora" },
    apresentador: { male: "apresentador", female: "apresentadora" },
    roteirista: { male: "roteirista", female: "roteirista" }, // invariável
    "diretor de fotografia": {
        male: "diretor de fotografia",
        female: "diretora de fotografia",
    },

    // ===== Corporativo =====
    ceo: { male: "CEO", female: "CEO" }, // invariável (render mantido em caixa alta)
    cfo: { male: "CFO", female: "CFO" }, // invariável
    "co-fundador": { male: "co-fundador", female: "co-fundadora" },
    cofundador: { male: "cofundador", female: "cofundadora" },
    "co fundador": { male: "co fundador", female: "co fundadora" },
    "diretor comercial": {
        male: "diretor comercial",
        female: "diretora comercial",
    },
    "gestor empresarial": {
        male: "gestor empresarial",
        female: "gestora empresarial",
    },
    "gerente de operações": {
        male: "gerente de operações",
        female: "gerente de operações",
    }, // invariável
    administrador: { male: "administrador", female: "administradora" },
    empresário: { male: "empresário", female: "empresária" },
    advogado: { male: "advogado", female: "advogada" },
    "fundador de startup": {
        male: "fundador de startup",
        female: "fundadora de startup",
    },

    // ===== Educação =====
    professor: { male: "professor", female: "professora" },
    "tutor particular": {
        male: "tutor particular",
        female: "tutora particular",
    },
    "professor de idiomas": {
        male: "professor de idiomas",
        female: "professora de idiomas",
    },
    pedagogo: { male: "pedagogo", female: "pedagoga" },
    pesquisador: { male: "pesquisador", female: "pesquisadora" },
    palestrante: { male: "palestrante", female: "palestrante" }, // invariável
    "preparador para concursos": {
        male: "preparador para concursos",
        female: "preparadora para concursos",
    },
    "orientador educacional": {
        male: "orientador educacional",
        female: "orientadora educacional",
    },
    "escritor acadêmico": {
        male: "escritor acadêmico",
        female: "escritora acadêmica",
    },
    "mentor acadêmico": {
        male: "mentor acadêmico",
        female: "mentora acadêmica",
    },
    "consultor educacional": {
        male: "consultor educacional",
        female: "consultora educacional",
    },
    "educador infantil": {
        male: "educador infantil",
        female: "educadora infantil",
    },

    // ===== Esporte =====
    "jogador de futebol": {
        male: "jogador de futebol",
        female: "jogadora de futebol",
    },
    "jogador de basquete": {
        male: "jogador de basquete",
        female: "jogadora de basquete",
    },
    "jogador de vôlei": {
        male: "jogador de vôlei",
        female: "jogadora de vôlei",
    },
    "lutador de mma": { male: "lutador de MMA", female: "lutadora de MMA" },
    boxeador: { male: "boxeador", female: "boxeadora" },
    corredor: { male: "corredor", female: "corredora" },
    nadador: { male: "nadador", female: "nadadora" },
    "atleta olímpico": { male: "atleta olímpico", female: "atleta olímpica" }, // "atleta" invariável; adjetivo flexiona
    "técnico esportivo": {
        male: "técnico esportivo",
        female: "técnica esportiva",
    },
    "preparador físico": {
        male: "preparador físico",
        female: "preparadora física",
    },
    "massagista esportivo": {
        male: "massagista esportivo",
        female: "massagista esportiva",
    }, // "massagista" invariável
    árbitro: { male: "árbitro", female: "árbitra" },
    "comentarista esportivo": {
        male: "comentarista esportivo",
        female: "comentarista esportiva",
    }, // invariável no núcleo
    "jornalista esportivo": {
        male: "jornalista esportivo",
        female: "jornalista esportiva",
    }, // invariável no núcleo
    "analista de desempenho": {
        male: "analista de desempenho",
        female: "analista de desempenho",
    }, // invariável
    fisiologista: { male: "fisiologista", female: "fisiologista" }, // invariável
    "nutricionista esportivo": {
        male: "nutricionista esportivo",
        female: "nutricionista esportiva",
    }, // invariável no núcleo
    tenista: { male: "tenista", female: "tenista" }, // invariável
    skatista: { male: "skatista", female: "skatista" }, // invariável
    surfista: { male: "surfista", female: "surfista" }, // invariável
    bodybuilder: { male: "bodybuilder", female: "bodybuilder" }, // invariável (inglês)
    treinador: { male: "treinador", female: "treinadora" },
    "influencer fitness": {
        male: "influencer fitness",
        female: "influencer fitness",
    }, // invariável
    "pro player": { male: "pro player", female: "pro player" }, // invariável
    "coach esportivo": { male: "coach esportivo", female: "coach esportiva" }, // núcleo invariável + adjetivo
    "fisioterapeuta esportivo": {
        male: "fisioterapeuta esportivo",
        female: "fisioterapeuta esportiva",
    }, // núcleo invariável
    "nutricionista de alta performance": {
        male: "nutricionista de alta performance",
        female: "nutricionista de alta performance",
    }, // invariável
    "analista de estatísticas esportivas": {
        male: "analista de estatísticas esportivas",
        female: "analista de estatísticas esportivas",
    }, // invariável

    // ===== Finanças =====
    economista: { male: "economista", female: "economista" }, // invariável
    "consultor financeiro": {
        male: "consultor financeiro",
        female: "consultora financeira",
    },
    "assessor de investimentos": {
        male: "assessor de investimentos",
        female: "assessora de investimentos",
    },
    "analista de mercado": {
        male: "analista de mercado",
        female: "analista de mercado",
    }, // invariável
    "corretor de imóveis": {
        male: "corretor de imóveis",
        female: "corretora de imóveis",
    },
    "corretor de seguros": {
        male: "corretor de seguros",
        female: "corretora de seguros",
    },
    trader: { male: "trader", female: "trader" }, // invariável
    "planejador financeiro pessoal": {
        male: "planejador financeiro pessoal",
        female: "planejadora financeira pessoal",
    },
    contador: { male: "contador", female: "contadora" },
    "auditor fiscal": { male: "auditor fiscal", female: "auditora fiscal" },
    "perito financeiro": {
        male: "perito financeiro",
        female: "perita financeira",
    },
    "analista de crédito": {
        male: "analista de crédito",
        female: "analista de crédito",
    }, // invariável
    "gestor de fundos": {
        male: "gestor de fundos",
        female: "gestora de fundos",
    },
    "consultor tributário": {
        male: "consultor tributário",
        female: "consultora tributária",
    },
    "analista de investimentos": {
        male: "analista de investimentos",
        female: "analista de investimentos",
    }, // invariável
    "analista de compliance": {
        male: "analista de compliance",
        female: "analista de compliance",
    }, // invariável
    "consultor de fintech": {
        male: "consultor de fintech",
        female: "consultora de fintech",
    },
    "gestor de patrimônio": {
        male: "gestor de patrimônio",
        female: "gestora de patrimônio",
    },
    "consultor de fusões e aquisições": {
        male: "consultor de fusões e aquisições",
        female: "consultora de fusões e aquisições",
    },
    "especialista em criptoativos": {
        male: "especialista em criptoativos",
        female: "especialista em criptoativos",
    }, // invariável

    // ===== Gastronomia =====
    "chefe de cozinha": {
        male: "chefe de cozinha",
        female: "chefe de cozinha",
    }, // "chefe" invariável
    cozinheiro: { male: "cozinheiro", female: "cozinheira" },

    // ===== Marketing =====
    "gestor de marketing": {
        male: "gestor de marketing",
        female: "gestora de marketing",
    },
    "social midia": { male: "social midia", female: "social midia" }, // termo consagrado; invariável
    "gestor de tráfego": {
        male: "gestor de tráfego",
        female: "gestora de tráfego",
    },
    copywriter: { male: "copywriter", female: "copywriter" }, // invariável
    // "diretor de arte" já mapeado em Cinema & TV
    "especialista em seo": {
        male: "especialista em SEO",
        female: "especialista em SEO",
    }, // invariável
    "especialista em branding": {
        male: "especialista em branding",
        female: "especialista em branding",
    }, // invariável
    "editor de video": { male: "editor de vídeo", female: "editora de vídeo" },
    infoprodutor: { male: "infoprodutor", female: "infoprodutora" },
    "gestor de lançamentos": {
        male: "gestor de lançamentos",
        female: "gestora de lançamentos",
    },
    "analista de marketing de influência": {
        male: "analista de marketing de influência",
        female: "analista de marketing de influência",
    }, // invariável
    "especialista em automação de marketing": {
        male: "especialista em automação de marketing",
        female: "especialista em automação de marketing",
    }, // invariável
    blogueiro: { male: "blogueiro", female: "blogueira" },
    tiktoker: { male: "TikToker", female: "TikToker" }, // invariável
    streamer: { male: "streamer", female: "streamer" }, // invariável
    "influencer digital": {
        male: "influencer digital",
        female: "influencer digital",
    }, // invariável
    coach: { male: "coach", female: "coach" }, // invariável
    youtuber: { male: "YouTuber", female: "YouTuber" }, // invariável

    // ===== Moda =====
    "designer de moda": {
        male: "designer de moda",
        female: "designer de moda",
    }, // invariável
    "consultor de imagem": {
        male: "consultor de imagem",
        female: "consultora de imagem",
    },
    estilista: { male: "estilista", female: "estilista" }, // invariável
    "diretor criativo": {
        male: "diretor criativo",
        female: "diretora criativa",
    },

    // ===== Música =====
    cantor: { male: "cantor", female: "cantora" },
    compositor: { male: "compositor", female: "compositora" },
    "produtor musical": {
        male: "produtor musical",
        female: "produtora musical",
    },
    dj: { male: "DJ", female: "DJ" }, // invariável
    "músico instrumentista": {
        male: "músico instrumentista",
        female: "música instrumentista",
    }, // núcleo flexiona
    maestro: { male: "maestro", female: "maestrina" }, // irregular
    "técnico de som": { male: "técnico de som", female: "técnica de som" },
    "engenheiro de áudio": {
        male: "engenheiro de áudio",
        female: "engenheira de áudio",
    },
    "professor de música": {
        male: "professor de música",
        female: "professora de música",
    },
    beatmaker: { male: "beatmaker", female: "beatmaker" }, // invariável

    // ===== Saúde =====
    médico: { male: "médico", female: "médica" },
    enfermeiro: { male: "enfermeiro", female: "enfermeira" },
    psicólogo: { male: "psicólogo", female: "psicóloga" },
    psiquiatra: { male: "psiquiatra", female: "psiquiatra" }, // invariável
    nutricionista: { male: "nutricionista", female: "nutricionista" }, // invariável
    fisioterapeuta: { male: "fisioterapeuta", female: "fisioterapeuta" }, // invariável
    "educador físico": { male: "educador físico", female: "educadora física" },
    massoterapeuta: { male: "massoterapeuta", female: "massoterapeuta" }, // invariável
    "terapeuta ocupacional": {
        male: "terapeuta ocupacional",
        female: "terapeuta ocupacional",
    }, // invariável
    dentista: { male: "dentista", female: "dentista" }, // invariável
    farmacêutico: { male: "farmacêutico", female: "farmacêutica" },
    obstetra: { male: "obstetra", female: "obstetra" }, // invariável
    "cirurgião plástico": {
        male: "cirurgião plástico",
        female: "cirurgiã plástica",
    }, // irregular no radical + adjetivo
    quiroprata: { male: "quiroprata", female: "quiroprata" }, // invariável
    cirurgião: { male: "cirurgião", female: "cirurgiã" }, // irregular
    pediatra: { male: "pediatra", female: "pediatra" }, // invariável
    ginecologista: { male: "ginecologista", female: "ginecologista" }, // invariável
    dermatologista: { male: "dermatologista", female: "dermatologista" }, // invariável
    neurologista: { male: "neurologista", female: "neurologista" }, // invariável
    radiologista: { male: "radiologista", female: "radiologista" }, // invariável
    oftalmologista: { male: "oftalmologista", female: "oftalmologista" }, // invariável
    endocrinologista: { male: "endocrinologista", female: "endocrinologista" }, // invariável
    urologista: { male: "urologista", female: "urologista" }, // invariável
    "médico esportivo": {
        male: "médico esportivo",
        female: "médica esportiva",
    },
    "pesquisador (saúde)": { male: "pesquisador", female: "pesquisadora" }, // alias seguro
    cientista: { male: "cientista", female: "cientista" }, // invariável
    ortopedista: { male: "ortopedista", female: "ortopedista" }, // invariável
    cardiologista: { male: "cardiologista", female: "cardiologista" }, // invariável
    geneticista: { male: "geneticista", female: "geneticista" }, // invariável

    // ===== Tecnologia =====
    "desenvolvedor frontend": {
        male: "desenvolvedor frontend",
        female: "desenvolvedora frontend",
    },
    "especialista em blockchain": {
        male: "especialista em blockchain",
        female: "especialista em blockchain",
    }, // invariável
    "especialista em cloud computing": {
        male: "especialista em cloud computing",
        female: "especialista em cloud computing",
    }, // invariável
    "desenvolvedor backend": {
        male: "desenvolvedor backend",
        female: "desenvolvedora backend",
    },
    "desenvolvedor mobile": {
        male: "desenvolvedor mobile",
        female: "desenvolvedora mobile",
    },
    "engenheiro de software": {
        male: "engenheiro de software",
        female: "engenheira de software",
    },
    "cientista de dados": {
        male: "cientista de dados",
        female: "cientista de dados",
    }, // invariável
    "especialista em ia": {
        male: "especialista em IA",
        female: "especialista em IA",
    }, // invariável
    "analista de segurança da informação": {
        male: "analista de segurança da informação",
        female: "analista de segurança da informação",
    }, // invariável
    "engenheiro devops": {
        male: "engenheiro DevOps",
        female: "engenheira DevOps",
    },
    "designer ux/ui": { male: "designer UX/UI", female: "designer UX/UI" }, // invariável
    "game developer": { male: "game developer", female: "game developer" }, // invariável
    "programador de jogos": {
        male: "programador de jogos",
        female: "programadora de jogos",
    },
    "engenheiro de machine learning": {
        male: "engenheiro de machine learning",
        female: "engenheira de machine learning",
    },
    "roteirista de games": {
        male: "roteirista de games",
        female: "roteirista de games",
    }, // invariável
    "arquiteto de software": {
        male: "arquiteto de software",
        female: "arquiteta de software",
    },
    "desenvolvedor fullstack": {
        male: "desenvolvedor fullstack",
        female: "desenvolvedora fullstack",
    },

    "ux/ui designer": { male: "UX/UI Designer", female: "UX/UI Designer" }, // invariável
    "social media": { male: "Social Media", female: "Social Media" }, // invariável
    "editor de vídeo": { male: "editor de vídeo", female: "editora de vídeo" },

    // ===== Itens que faltavam com -or -> -ora =====
    empreendedor: { male: "empreendedor", female: "empreendedora" },
    pintor: { male: "pintor", female: "pintora" },
    escritor: { male: "escritor", female: "escritora" },
    tutor: { male: "tutor", female: "tutora" },

    "líder religioso": { male: "líder religioso", female: "líder religiosa" },

    músico: { male: "músico", female: "musicista" },
};

export const applyGenderSuffix = (
    subcategoryName: string,
    gender: Gender,
    metadata?: SubcategoryMetadata,
): string => {
    if (!metadata) return subcategoryName;

    const shouldApplyMaleSuffix =
        gender === "MALE" && (metadata as any).maleSuffix === true;
    const shouldApplyFemaleSuffix =
        gender === "FEMALE" && (metadata as any).femaleSuffix === true;

    if (shouldApplyMaleSuffix) {
        if (subcategoryName.endsWith("o")) return subcategoryName;
        const baseName = subcategoryName.endsWith("a")
            ? subcategoryName.slice(0, -1)
            : subcategoryName;
        return `${baseName}o`;
    }

    if (shouldApplyFemaleSuffix) {
        if (subcategoryName.endsWith("a")) return subcategoryName;
        const baseName = subcategoryName.endsWith("o")
            ? subcategoryName.slice(0, -1)
            : subcategoryName;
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
    metadata?: ExtendedSubcategoryMetadata,
): string {
    if (!metadata) {
        // tenta irregulares mesmo sem metadata
        const low = baseName.toLowerCase();
        if (IRREGULARS[low]) {
            return IRREGULARS[low][gender === "MALE" ? "male" : "female"];
        }
        return baseName;
    }

    if (metadata.invariant) return baseName;

    // custom override total
    if (gender === "MALE" && metadata.customMale) return metadata.customMale;
    if (gender === "FEMALE" && metadata.customFemale)
        return metadata.customFemale;

    // irregulares
    const low = baseName.toLowerCase();
    if (IRREGULARS[low]) {
        return IRREGULARS[low][gender === "MALE" ? "male" : "female"];
    }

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
    opts?: { withArticle?: boolean; capitalizeArticle?: boolean },
): string {
    const name = getGenderedName(baseName, gender, metadata);
    if (!opts?.withArticle) return name;

    const art =
        gender === "MALE"
            ? (metadata?.articleMale ?? defaultArticle("MALE"))
            : (metadata?.articleFemale ?? defaultArticle("FEMALE"));

    const article = opts?.capitalizeArticle ? capitalizeFirst(art) : art;
    return `${article} ${name}`;
}

function capitalizeFirst(s: string): string {
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
}
