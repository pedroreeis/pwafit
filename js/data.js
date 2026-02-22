// ═══════════════════════════════════════════════════════
// PWAFit — Plano Semanal de Dieta & Treino
// ═══════════════════════════════════════════════════════

const PERFIL = {
    sexo: 'masculino',
    idade: 19,
    peso: 110,
    altura: 175,
    tmb: 2104,
    tdee: 3366,
    mediaAlvo: 2640,
    proteinaKg: 2.0,
};

// Tolerâncias para recompensa/sanção (em %)
const LIMITES = {
    recompensa: 5,    // ±5% da meta → recompensa (meta atingida)
    avisoLeve: 15,    // entre 5–15% acima → aviso amarelo
    sancao: 15,       // >15% acima → sanção vermelha
    abaixoAviso: 15,  // >15% abaixo → aviso de subconsumo
};

const CATEGORIAS_REFEICAO = [
    { id: 'cafe', nome: 'Café da Manhã', icone: '☀️', cor: '#f59e0b' },
    { id: 'lanche_pre', nome: 'Lanche Pré-Treino', icone: '🥜', cor: '#8b5cf6' },
    { id: 'almoco', nome: 'Almoço', icone: '🍽️', cor: '#10b981' },
    { id: 'pos_treino', nome: 'Pós-Treino', icone: '💪', cor: '#3b82f6' },
    { id: 'jantar', nome: 'Jantar', icone: '🌙', cor: '#6366f1' },
    { id: 'ceia', nome: 'Ceia', icone: '🥛', cor: '#64748b' },
    { id: 'outro', nome: 'Outro', icone: '🍎', cor: '#94a3b8' },
];

// 0 = domingo, 1 = segunda ... 6 = sábado
const PLANO_SEMANAL = [
    // Domingo — Descanso
    {
        diaSemana: 0,
        nome: 'Domingo',
        nomeAbrev: 'Dom',
        grupoMuscular: 'Descanso Ativo',
        tipo: 'rest',
        calorias: 2400,
        proteina: 220,
        gordura: 80,
        carboidrato: 200,
        treino: 'Descanso ativo / mobilidade',
        cardio: 'Caminhada leve 20–30 min (opcional)',
        refeicoesSugeridas: [
            'Café: ovos mexidos + pão integral + café',
            'Almoço: carne grelhada + arroz + salada',
            'Lanche: whey + frutas',
            'Jantar: sopa de legumes com frango desfiado',
        ],
    },
    // Segunda — Pernas (HIGH CARB)
    {
        diaSemana: 1,
        nome: 'Segunda',
        nomeAbrev: 'Seg',
        grupoMuscular: 'Pernas',
        tipo: 'high',
        calorias: 2900,
        proteina: 220,
        gordura: 64,
        carboidrato: 360,
        treino: 'Pernas pesado',
        cardio: 'Cardio leve pós-treino (20–30 min)',
        refeicoesSugeridas: [
            'Café: 4 claras + 2 ovos inteiros + 80g aveia + 1 banana',
            'Lanche pré-treino: iogurte grego 200g + 30g mix sementes',
            'Almoço: 200g frango grelhado + 200g arroz integral + salada + batata',
            'Pós-treino: 1 scoop whey + 1 maçã',
            'Jantar: 200g peixe + 150g quinoa/legumes + azeite',
            'Ceia: cottage ou iogurte grego pequeno',
        ],
    },
    // Terça — Peito/Tríceps (LOW CARB)
    {
        diaSemana: 2,
        nome: 'Terça',
        nomeAbrev: 'Ter',
        grupoMuscular: 'Peito / Tríceps',
        tipo: 'low',
        calorias: 2500,
        proteina: 220,
        gordura: 83,
        carboidrato: 218,
        treino: 'Peito + Tríceps',
        cardio: 'Cardio moderado (20–30 min)',
        refeicoesSugeridas: [
            'Café: ovos + café preto',
            'Almoço: carne + salada + pouca batata',
            'Lanche: atum, queijo cottage',
            'Pós-treino: whey + amêndoas',
            'Jantar: frango + verduras refogadas + azeite',
        ],
    },
    // Quarta — Costas/Bíceps (LOW CARB)
    {
        diaSemana: 3,
        nome: 'Quarta',
        nomeAbrev: 'Qua',
        grupoMuscular: 'Costas / Bíceps',
        tipo: 'low',
        calorias: 2500,
        proteina: 220,
        gordura: 83,
        carboidrato: 218,
        treino: 'Costas + Bíceps',
        cardio: 'Cardio moderado (20–30 min)',
        refeicoesSugeridas: [
            'Café: omelete + abacate',
            'Almoço: peixe + salada + arroz reduzido',
            'Lanche: castanhas + whey',
            'Jantar: carne magra + legumes + azeite',
        ],
    },
    // Quinta — Pernas (HIGH CARB)
    {
        diaSemana: 4,
        nome: 'Quinta',
        nomeAbrev: 'Qui',
        grupoMuscular: 'Pernas',
        tipo: 'high',
        calorias: 2900,
        proteina: 220,
        gordura: 64,
        carboidrato: 360,
        treino: 'Pernas pesado',
        cardio: 'Cardio leve pós-treino ou descanso ativo',
        refeicoesSugeridas: [
            'Café: 4 claras + 2 ovos + aveia + banana',
            'Lanche pré-treino: iogurte grego + sementes',
            'Almoço: 200g frango + 200g arroz integral + salada + batata',
            'Pós-treino: whey + maçã',
            'Jantar: carne magra + quinoa + legumes',
            'Ceia: cottage ou iogurte',
        ],
    },
    // Sexta — Ombros/Braços (LOW CARB)
    {
        diaSemana: 5,
        nome: 'Sexta',
        nomeAbrev: 'Sex',
        grupoMuscular: 'Ombros / Braços',
        tipo: 'low',
        calorias: 2500,
        proteina: 220,
        gordura: 83,
        carboidrato: 218,
        treino: 'Ombros + Braços',
        cardio: 'HIIT curto 15–20 min ou moderado 25–30 min',
        refeicoesSugeridas: [
            'Café: ovos + queijo + café preto',
            'Almoço: frango + salada generosa + azeite',
            'Lanche: whey + castanhas',
            'Jantar: peixe + verduras + abacate',
        ],
    },
    // Sábado — Descanso
    {
        diaSemana: 6,
        nome: 'Sábado',
        nomeAbrev: 'Sáb',
        grupoMuscular: 'Descanso Ativo',
        tipo: 'rest',
        calorias: 2400,
        proteina: 220,
        gordura: 80,
        carboidrato: 200,
        treino: 'Descanso ativo / mobilidade / alongamento',
        cardio: 'Caminhada 30–40 min (opcional)',
        refeicoesSugeridas: [
            'Café: tapioca com ovo + suco natural',
            'Almoço: carne + arroz + feijão + salada (porção moderada)',
            'Lanche: frutas + iogurte',
            'Jantar: omelete + salada + pão integral',
        ],
    },
];

function getPlanoDia(diaSemana) {
    return PLANO_SEMANAL.find(d => d.diaSemana === diaSemana);
}

function getPlanoDiaByDate(date) {
    return getPlanoDia(date.getDay());
}

function getHoje() {
    return getPlanoDia(new Date().getDay());
}

function getTipoLabel(tipo) {
    switch (tipo) {
        case 'high': return '🔥 High Carb';
        case 'low': return '🥗 Low Carb';
        case 'rest': return '😴 Descanso';
        default: return tipo;
    }
}

function getTipoCor(tipo) {
    switch (tipo) {
        case 'high': return '#f59e0b';
        case 'low': return '#3b82f6';
        case 'rest': return '#64748b';
        default: return '#94a3b8';
    }
}
