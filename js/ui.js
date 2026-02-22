// ═══════════════════════════════════════════════════════
// PWAFit — UI Rendering Components
// ═══════════════════════════════════════════════════════

let selectedDate = new Date();

// ── Helpers ───────────────────────────────────────────

function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }

function isToday(date) {
    const t = new Date();
    return date.getFullYear() === t.getFullYear() &&
        date.getMonth() === t.getMonth() &&
        date.getDate() === t.getDate();
}

function setSelectedDate(date) {
    selectedDate = date;
    renderDashboard();
}

// ── SVG Progress Ring ─────────────────────────────────

function createProgressRing(size, strokeWidth, percent, color, innerHTML) {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (Math.min(percent, 100) / 100) * circumference;

    return `
    <div class="progress-ring-container" style="width:${size}px;height:${size}px">
      <svg class="progress-ring" width="${size}" height="${size}">
        <circle class="progress-ring__bg" cx="${size / 2}" cy="${size / 2}" r="${radius}" stroke-width="${strokeWidth}" />
        <circle class="progress-ring__fill" cx="${size / 2}" cy="${size / 2}" r="${radius}" stroke-width="${strokeWidth}"
          stroke="${color}" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" />
      </svg>
      <div class="progress-center">${innerHTML}</div>
    </div>
  `;
}

// ── Dashboard ─────────────────────────────────────────

function renderDashboard() {
    const plano = getPlanoDiaByDate(selectedDate);
    const totals = getDayTotals(selectedDate);
    const meals = getMealsByDate(selectedDate);
    const streak = getStreak();
    const result = checkDayResult(selectedDate);

    const calPct = plano ? Math.round((totals.calorias / plano.calorias) * 100) : 0;
    const protPct = plano ? Math.round((totals.proteina / plano.proteina) * 100) : 0;
    const gordPct = plano ? Math.round((totals.gordura / plano.gordura) * 100) : 0;
    const carbPct = plano ? Math.round((totals.carboidrato / plano.carboidrato) * 100) : 0;

    let calColor = '#667eea';
    if (calPct >= 95 && calPct <= 105) calColor = 'var(--accent-green)';
    else if (calPct > 115) calColor = 'var(--accent-red)';
    else if (calPct > 105) calColor = 'var(--accent-amber)';

    const page = $('#page-dashboard');
    page.innerHTML = `
    <!-- Header -->
    <div class="page-header">
      <div class="greeting">${getGreeting()} 💪</div>
      <h1>PWAFit</h1>
    </div>

    <!-- Day Selector -->
    ${renderDaySelector()}

    <!-- Main Progress Ring -->
    <div style="display:flex;justify-content:center;margin-top:12px">
      ${createProgressRing(200, 12, calPct, calColor, `
        <div class="cal-value" style="color:${calColor}">${totals.calorias}</div>
        <div class="cal-label">de ${plano ? plano.calorias : '--'} kcal</div>
        <div class="cal-meta">${calPct}%</div>
      `)}
    </div>

    <!-- Macros -->
    <div class="macros-row">
      ${renderMacroCard('🥩', 'Proteína', totals.proteina, plano ? plano.proteina : 220, protPct, 'var(--accent-red)')}
      ${renderMacroCard('🥑', 'Gordura', totals.gordura, plano ? plano.gordura : 80, gordPct, 'var(--accent-amber)')}
      ${renderMacroCard('🍚', 'Carbo', totals.carboidrato, plano ? plano.carboidrato : 250, carbPct, 'var(--accent-blue)')}
    </div>

    <!-- Training Card -->
    ${plano ? renderTrainingCard(plano) : ''}

    <!-- Streak Banner -->
    ${renderStreakBanner(streak)}

    <!-- Status Card -->
    ${totals.calorias > 0 ? renderStatusCard(result) : ''}

    <!-- Meals logged -->
    <div class="meals-section">
      <div class="section-header">
        <h2>Refeições</h2>
        <span class="meal-count">${meals.length} itens</span>
      </div>
      ${meals.length > 0 ? meals.map(m => renderMealItem(m)).join('') : renderEmptyMeals()}
    </div>

    <!-- Suggestions -->
    ${plano ? renderSuggestions(plano) : ''}
  `;

    // bind delete buttons
    page.querySelectorAll('.mi-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id;
            deleteMeal(id, selectedDate);
            renderDashboard();
        });
    });
}

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
}

function renderDaySelector() {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);

    let html = '<div class="day-selector">';
    for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const plano = getPlanoDiaByDate(d);
        const tots = getDayTotals(d);
        const status = getStatusDia(tots.calorias, plano ? plano.calorias : 2640);
        const isSel = dateKey(d) === dateKey(selectedDate);
        const isTod = isToday(d);

        html += `
      <div class="day-chip ${isSel ? 'active' : ''} ${isTod ? 'today' : ''} status-${status}"
           onclick="setSelectedDate(new Date(${d.getTime()}))">
        <span class="day-label">${plano ? plano.nomeAbrev : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()]}</span>
        <span class="day-number">${d.getDate()}</span>
        <span class="day-dot"></span>
      </div>
    `;
    }
    html += '</div>';
    return html;
}

function renderMacroCard(icon, name, atual, meta, pct, color) {
    return `
    <div class="macro-card">
      <div class="macro-icon">${icon}</div>
      <div class="macro-name">${name}</div>
      <div class="macro-value">${atual}g</div>
      <div class="macro-target">de ${meta}g</div>
      <div class="macro-bar-bg">
        <div class="macro-bar-fill" style="width:${Math.min(pct, 100)}%;background:${color}"></div>
      </div>
    </div>
  `;
}

function renderTrainingCard(plano) {
    return `
    <div class="training-card ${plano.tipo}">
      <div class="tc-badge">${getTipoLabel(plano.tipo)}</div>
      <div class="tc-group">${plano.grupoMuscular}</div>
      <div class="tc-detail">${plano.treino}</div>
      <div class="tc-cardio">🏃 ${plano.cardio}</div>
    </div>
  `;
}

function renderStreakBanner(streak) {
    const next = getNextBadge(streak.current);
    return `
    <div class="streak-banner">
      <div class="sb-fire">${streak.current > 0 ? '🔥' : '💤'}</div>
      <div class="sb-info">
        <div class="sb-count">${streak.current} dias</div>
        <div class="sb-label">Streak atual (recorde: ${streak.best})</div>
        ${next ? `<div class="sb-next">Próximo badge: ${next.nome} (${next.streak - streak.current} dias)</div>` : ''}
      </div>
    </div>
  `;
}

function renderStatusCard(result) {
    if (result.tipo === 'vazio') return '';
    const icons = { recompensa: '🎉', sancao: '⚠️', aviso: '🔶', subconsumo: '🔵', neutro: '✅' };
    return `
    <div class="status-card ${result.tipo}">
      <div class="sc-icon">${icons[result.tipo] || '📊'}</div>
      <div class="sc-text">
        <h3>${result.msg}</h3>
        <p>${result.detalhe}</p>
        ${result.dica ? `<p style="margin-top:4px;font-style:italic">${result.dica}</p>` : ''}
      </div>
    </div>
  `;
}

function renderMealItem(meal) {
    const cat = CATEGORIAS_REFEICAO.find(c => c.id === meal.categoria) || CATEGORIAS_REFEICAO[6];
    return `
    <div class="meal-item">
      <div class="mi-icon" style="background:${cat.cor}22">${cat.icone}</div>
      <div class="mi-info">
        <div class="mi-name">${meal.nome}</div>
        <div class="mi-time">${meal.horario} · ${cat.nome}</div>
      </div>
      <div style="text-align:right">
        <div class="mi-cal">${meal.calorias} kcal</div>
        <div class="mi-macros-mini">P${meal.proteina} G${meal.gordura} C${meal.carboidrato}</div>
      </div>
      <button class="mi-delete" data-id="${meal.id}" title="Remover">✕</button>
    </div>
  `;
}

function renderEmptyMeals() {
    return `
    <div class="empty-meals">
      <div class="em-icon">🍽️</div>
      <p>Nenhuma refeição registrada</p>
      <p style="margin-top:4px;font-size:0.75rem;">Toque no <strong>+</strong> para adicionar</p>
    </div>
  `;
}

function renderSuggestions(plano) {
    if (!plano.refeicoesSugeridas || plano.refeicoesSugeridas.length === 0) return '';
    return `
    <div class="suggestions-section">
      <h3>💡 Sugestões para ${plano.nome}</h3>
      ${plano.refeicoesSugeridas.map(s => `<div class="suggestion-item">${s}</div>`).join('')}
    </div>
  `;
}

// ── Add Meal Page ─────────────────────────────────────

let selectedCategory = 'almoco';

function renderAddMeal() {
    const plano = getPlanoDiaByDate(selectedDate);
    const page = $('#page-add');
    page.innerHTML = `
    <div class="page-header">
      <h1>Adicionar Refeição</h1>
      <p style="color:var(--text-secondary);font-size:0.85rem;margin-top:4px">
        ${plano ? plano.nome + ' — ' + getTipoLabel(plano.tipo) : 'Hoje'}
      </p>
    </div>

    <form id="meal-form" autocomplete="off">
      <div class="form-group">
        <label>O que você comeu?</label>
        <input type="text" class="form-input" id="meal-name" placeholder="Ex: Peito de frango grelhado" required>
      </div>

      <div class="form-group">
        <label>Calorias (kcal)</label>
        <input type="number" class="form-input" id="meal-cal" placeholder="Ex: 350" required min="0" inputmode="numeric">
      </div>

      <div class="form-group">
        <label>Macros (gramas) — opcional</label>
        <div class="macros-grid">
          <input type="number" class="form-input" id="meal-prot" placeholder="Prot" min="0" inputmode="numeric">
          <input type="number" class="form-input" id="meal-gord" placeholder="Gord" min="0" inputmode="numeric">
          <input type="number" class="form-input" id="meal-carb" placeholder="Carbo" min="0" inputmode="numeric">
        </div>
      </div>

      <div class="form-group">
        <label>Categoria</label>
        <div class="category-grid">
          ${CATEGORIAS_REFEICAO.map(c => `
            <button type="button" class="cat-btn ${c.id === selectedCategory ? 'active' : ''}" data-cat="${c.id}">
              <span class="cat-icon">${c.icone}</span>
              ${c.nome.split(' ')[0]}
            </button>
          `).join('')}
        </div>
      </div>

      <button type="submit" class="btn-primary">Salvar Refeição</button>
    </form>
  `;

    // Category buttons
    page.querySelectorAll('.cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedCategory = btn.dataset.cat;
            page.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Form submit
    $('#meal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const meal = {
            nome: $('#meal-name').value.trim(),
            calorias: $('#meal-cal').value,
            proteina: $('#meal-prot').value || 0,
            gordura: $('#meal-gord').value || 0,
            carboidrato: $('#meal-carb').value || 0,
            categoria: selectedCategory,
        };

        if (!meal.nome || !meal.calorias) return;

        saveMeal(meal, selectedDate);

        // check result after adding
        const result = checkDayResult(selectedDate);
        if (result.tipo === 'recompensa') {
            updateStreak(true);
            showRewardAnimation();
        } else if (result.tipo === 'sancao') {
            updateStreak(false);
            showSancaoAnimation();
        }

        // navigate to dashboard
        navigateTo('dashboard');
    });
}

// ── Week View ─────────────────────────────────────────

function renderWeek() {
    const summary = getWeekSummary();
    const totalCal = summary.reduce((s, d) => s + d.totals.calorias, 0);
    const avgCal = Math.round(totalCal / 7);

    const page = $('#page-week');
    page.innerHTML = `
    <div class="page-header">
      <h1>Visão Semanal</h1>
      <p style="color:var(--text-secondary);font-size:0.85rem;margin-top:4px">
        Média: ${avgCal} kcal/dia · Meta: ~2.640 kcal/dia
      </p>
    </div>

    <div class="week-grid">
      ${summary.map(day => {
        const isTod = isToday(day.date);
        const statusColor = getStatusColor(day.status);
        return `
          <div class="week-day-card ${day.plano.tipo} ${isTod ? 'today' : ''}"
               onclick="setSelectedDate(new Date(${day.date.getTime()}));navigateTo('dashboard')">
            <div class="wdc-day">
              <div class="wdc-name">${day.plano.nomeAbrev}</div>
              <div class="wdc-date">${day.date.getDate()}</div>
            </div>
            <div class="wdc-info">
              <div class="wdc-muscle">${day.plano.grupoMuscular}</div>
              <div class="wdc-type" style="color:${getTipoCor(day.plano.tipo)}">${getTipoLabel(day.plano.tipo)}</div>
            </div>
            <div class="wdc-progress">
              <div class="wdc-pct" style="color:${statusColor}">${day.percentual}%</div>
              <div class="wdc-kcal">${day.totals.calorias} / ${day.plano.calorias}</div>
            </div>
          </div>
        `;
    }).join('')}
    </div>
  `;
}

function getStatusColor(status) {
    switch (status) {
        case 'perfeito': return 'var(--accent-green)';
        case 'sancao': return 'var(--accent-red)';
        case 'aviso': return 'var(--accent-amber)';
        case 'subconsumo': return 'var(--accent-blue)';
        case 'vazio': return 'var(--text-muted)';
        default: return 'var(--text-secondary)';
    }
}

// ── Profile Page ──────────────────────────────────────

function renderProfile() {
    const streak = getStreak();
    const earned = getEarnedBadges(streak.current);
    const allBadges = BADGES;
    const history = getRewardsHistory();

    const page = $('#page-profile');
    page.innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar">🏋️</div>
      <div class="profile-name">Atleta</div>
      <div class="profile-bio">Foco em definição · Carb Cycling</div>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-value text-amber">${streak.current}</div>
        <div class="stat-label">Streak</div>
      </div>
      <div class="stat-card">
        <div class="stat-value text-green">${streak.best}</div>
        <div class="stat-label">Recorde</div>
      </div>
      <div class="stat-card">
        <div class="stat-value text-blue">${earned.length}</div>
        <div class="stat-label">Badges</div>
      </div>
    </div>

    <div class="bio-cards">
      <div class="bio-card">
        <div class="bc-label">Peso</div>
        <div class="bc-value">${PERFIL.peso} <span class="bc-unit">kg</span></div>
      </div>
      <div class="bio-card">
        <div class="bc-label">Altura</div>
        <div class="bc-value">${PERFIL.altura} <span class="bc-unit">cm</span></div>
      </div>
      <div class="bio-card">
        <div class="bc-label">TMB</div>
        <div class="bc-value">${PERFIL.tmb} <span class="bc-unit">kcal</span></div>
      </div>
      <div class="bio-card">
        <div class="bc-label">TDEE</div>
        <div class="bc-value">${PERFIL.tdee} <span class="bc-unit">kcal</span></div>
      </div>
      <div class="bio-card">
        <div class="bc-label">Meta Média</div>
        <div class="bc-value">${PERFIL.mediaAlvo} <span class="bc-unit">kcal</span></div>
      </div>
      <div class="bio-card">
        <div class="bc-label">Proteína/kg</div>
        <div class="bc-value">${PERFIL.proteinaKg} <span class="bc-unit">g/kg</span></div>
      </div>
    </div>

    <div class="badges-section">
      <h3>🏅 Conquistas</h3>
      ${allBadges.map(b => {
        const unlocked = streak.current >= b.streak;
        return `
          <div class="badge-item ${unlocked ? '' : 'locked'}">
            <div class="bi-icon">${b.nome.split(' ')[0]}</div>
            <div class="bi-info">
              <div class="bi-name">${b.nome}</div>
              <div class="bi-desc">${unlocked ? b.desc : `Precisa de ${b.streak} dias de streak`}</div>
            </div>
          </div>
        `;
    }).join('')}
    </div>
  `;
}
