// ═══════════════════════════════════════════════════════
// PWAFit — Persistência via localStorage
// ═══════════════════════════════════════════════════════

const STORAGE_KEYS = {
    meals: 'pwafit_meals',
    rewards: 'pwafit_rewards',
    streak: 'pwafit_streak',
};

// ── Helpers ───────────────────────────────────────────

function dateKey(date) {
    const d = date || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ── Meals CRUD ────────────────────────────────────────

function getAllMeals() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.meals)) || {};
    } catch {
        return {};
    }
}

function getMealsByDate(date) {
    const all = getAllMeals();
    const key = dateKey(date);
    return all[key] || [];
}

function saveMeal(meal, date) {
    const all = getAllMeals();
    const key = dateKey(date);
    if (!all[key]) all[key] = [];

    const entry = {
        id: generateId(),
        nome: meal.nome,
        calorias: Number(meal.calorias) || 0,
        proteina: Number(meal.proteina) || 0,
        gordura: Number(meal.gordura) || 0,
        carboidrato: Number(meal.carboidrato) || 0,
        categoria: meal.categoria || 'outro',
        horario: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        timestamp: Date.now(),
    };

    all[key].push(entry);
    localStorage.setItem(STORAGE_KEYS.meals, JSON.stringify(all));
    return entry;
}

function deleteMeal(mealId, date) {
    const all = getAllMeals();
    const key = dateKey(date);
    if (!all[key]) return;
    all[key] = all[key].filter(m => m.id !== mealId);
    localStorage.setItem(STORAGE_KEYS.meals, JSON.stringify(all));
}

// ── Totais do dia ─────────────────────────────────────

function getDayTotals(date) {
    const meals = getMealsByDate(date);
    return meals.reduce(
        (acc, m) => ({
            calorias: acc.calorias + m.calorias,
            proteina: acc.proteina + m.proteina,
            gordura: acc.gordura + m.gordura,
            carboidrato: acc.carboidrato + m.carboidrato,
            count: acc.count + 1,
        }),
        { calorias: 0, proteina: 0, gordura: 0, carboidrato: 0, count: 0 }
    );
}

// ── Streak ────────────────────────────────────────────

function getStreak() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.streak)) || { current: 0, best: 0, lastDate: null };
    } catch {
        return { current: 0, best: 0, lastDate: null };
    }
}

function updateStreak(hit) {
    const streak = getStreak();
    const today = dateKey();

    if (hit) {
        if (streak.lastDate === today) return streak; // already counted today
        streak.current += 1;
        if (streak.current > streak.best) streak.best = streak.current;
    } else {
        streak.current = 0;
    }

    streak.lastDate = today;
    localStorage.setItem(STORAGE_KEYS.streak, JSON.stringify(streak));
    return streak;
}

// ── Rewards History ───────────────────────────────────

function getRewardsHistory() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.rewards)) || [];
    } catch {
        return [];
    }
}

function addRewardEntry(entry) {
    const history = getRewardsHistory();
    history.push({
        ...entry,
        data: dateKey(),
        timestamp: Date.now(),
    });
    // keep last 60 entries
    if (history.length > 60) history.splice(0, history.length - 60);
    localStorage.setItem(STORAGE_KEYS.rewards, JSON.stringify(history));
}

// ── Week Summary ──────────────────────────────────────

function getWeekSummary(referenceDate) {
    const ref = referenceDate || new Date();
    const dayOfWeek = ref.getDay(); // 0 = dom
    const startOfWeek = new Date(ref);
    startOfWeek.setDate(ref.getDate() - dayOfWeek);

    const days = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const plano = getPlanoDia(d.getDay());
        const totals = getDayTotals(d);
        const pct = plano ? Math.round((totals.calorias / plano.calorias) * 100) : 0;

        days.push({
            date: new Date(d),
            dateKey: dateKey(d),
            plano,
            totals,
            percentual: pct,
            status: getStatusDia(totals.calorias, plano ? plano.calorias : 2640),
        });
    }
    return days;
}

function getStatusDia(consumido, meta) {
    if (consumido === 0) return 'vazio';
    const diff = ((consumido - meta) / meta) * 100;
    if (Math.abs(diff) <= LIMITES.recompensa) return 'perfeito';
    if (diff > LIMITES.sancao) return 'sancao';
    if (diff > LIMITES.avisoLeve) return 'aviso';
    if (diff < -LIMITES.abaixoAviso) return 'subconsumo';
    return 'neutro';
}
