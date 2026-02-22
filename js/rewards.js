// ═══════════════════════════════════════════════════════
// PWAFit — Sistema de Recompensas & Sanções
// ═══════════════════════════════════════════════════════

const BADGES = [
    { streak: 3, nome: '🥉 Consistente', desc: '3 dias seguidos na meta!' },
    { streak: 7, nome: '🥈 Semana Perfeita', desc: '7 dias na meta!' },
    { streak: 14, nome: '🥇 Guerreiro', desc: '14 dias seguidos!' },
    { streak: 30, nome: '🏆 Lendário', desc: '30 dias de disciplina!' },
];

function checkDayResult(date) {
    const plano = getPlanoDiaByDate(date || new Date());
    const totals = getDayTotals(date || new Date());

    if (totals.calorias === 0) {
        return { tipo: 'vazio', msg: '', plano, totals };
    }

    const meta = plano.calorias;
    const diff = ((totals.calorias - meta) / meta) * 100;

    let result;

    if (Math.abs(diff) <= LIMITES.recompensa) {
        result = {
            tipo: 'recompensa',
            msg: '🎉 Meta atingida! Parabéns!',
            detalhe: `Você consumiu ${totals.calorias} kcal (meta: ${meta}). Excelente controle!`,
            cor: '#10b981',
        };
    } else if (diff > LIMITES.sancao) {
        result = {
            tipo: 'sancao',
            msg: '⚠️ Calorias acima do limite!',
            detalhe: `Consumiu ${totals.calorias} kcal — ${Math.round(diff)}% acima da meta. Amanhã: foco em proteina e verduras.`,
            cor: '#ef4444',
            dica: 'Dica: beba mais água, evite carbos simples à noite e priorize proteína amanhã.',
        };
    } else if (diff > 0) {
        result = {
            tipo: 'aviso',
            msg: '🔶 Um pouco acima da meta',
            detalhe: `Consumiu ${totals.calorias} kcal — ${Math.round(diff)}% acima da meta. Quase lá!`,
            cor: '#f59e0b',
        };
    } else if (diff < -LIMITES.abaixoAviso) {
        result = {
            tipo: 'subconsumo',
            msg: '🔵 Consumo muito baixo!',
            detalhe: `Apenas ${totals.calorias} kcal — comer muito pouco prejudica a massa magra.`,
            cor: '#3b82f6',
            dica: 'Dica: adicione uma refeição rica em proteina. Déficit extremo ≠ resultado mais rápido.',
        };
    } else {
        result = {
            tipo: 'neutro',
            msg: '✅ Dia ok — quase na meta!',
            detalhe: `Consumiu ${totals.calorias} kcal de ${meta}. Bom progresso.`,
            cor: '#94a3b8',
        };
    }

    result.plano = plano;
    result.totals = totals;
    result.diff = diff;
    return result;
}

function getEarnedBadges(currentStreak) {
    return BADGES.filter(b => currentStreak >= b.streak);
}

function getNextBadge(currentStreak) {
    return BADGES.find(b => currentStreak < b.streak);
}

// ── Animações ─────────────────────────────────────────

function showRewardAnimation() {
    const overlay = document.createElement('div');
    overlay.className = 'reward-overlay';
    overlay.innerHTML = `
    <div class="reward-content">
      <div class="reward-icon">🎉</div>
      <div class="reward-title">META ATINGIDA!</div>
      <div class="reward-stars">${createConfetti()}</div>
    </div>
  `;
    document.body.appendChild(overlay);

    requestAnimationFrame(() => overlay.classList.add('active'));
    setTimeout(() => {
        overlay.classList.remove('active');
        setTimeout(() => overlay.remove(), 400);
    }, 2500);
}

function showSancaoAnimation() {
    const overlay = document.createElement('div');
    overlay.className = 'sancao-overlay';
    overlay.innerHTML = `
    <div class="sancao-content">
      <div class="sancao-icon">⚠️</div>
      <div class="sancao-title">ACIMA DO LIMITE</div>
      <p>Foco amanhã! 💪</p>
    </div>
  `;
    document.body.appendChild(overlay);

    requestAnimationFrame(() => overlay.classList.add('active'));
    document.body.classList.add('shake');
    setTimeout(() => {
        document.body.classList.remove('shake');
        overlay.classList.remove('active');
        setTimeout(() => overlay.remove(), 400);
    }, 2000);
}

function createConfetti() {
    const emojis = ['⭐', '🌟', '✨', '💪', '🔥', '🏋️'];
    let html = '';
    for (let i = 0; i < 12; i++) {
        const emoji = emojis[i % emojis.length];
        const delay = Math.random() * 0.5;
        const x = Math.random() * 100;
        html += `<span class="confetti-piece" style="left:${x}%;animation-delay:${delay}s">${emoji}</span>`;
    }
    return html;
}
