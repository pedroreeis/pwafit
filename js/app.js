// ═══════════════════════════════════════════════════════
// PWAFit — App Initialization & Router
// ═══════════════════════════════════════════════════════

let currentPage = 'dashboard';

function navigateTo(page) {
    currentPage = page;

    // hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + page);
    if (target) target.classList.add('active');

    // update nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.classList.add('active');

    // render page contents
    switch (page) {
        case 'dashboard': renderDashboard(); break;
        case 'add': renderAddMeal(); break;
        case 'week': renderWeek(); break;
        case 'profile': renderProfile(); break;
    }

    // scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Init ──────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    // Register service worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => { });
    }

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            if (page) navigateTo(page);
        });
    });

    // Initial render
    navigateTo('dashboard');
});
