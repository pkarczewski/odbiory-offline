// Simple screen navigation
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Show target screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }

    // Scroll to top
    const content = targetScreen?.querySelector('.content');
    if (content) {
        content.scrollTop = 0;
    }
}

// Add touch feedback to cards
document.querySelectorAll('.reception-card, .defect-card, .sync-item').forEach(card => {
    card.addEventListener('touchstart', () => {
        card.style.transform = 'scale(0.98)';
    });
    card.addEventListener('touchend', () => {
        card.style.transform = '';
    });
});

// Prevent double-tap zoom on buttons
document.querySelectorAll('button, .nav-item, .header-left, .header-right').forEach(el => {
    el.addEventListener('touchend', (e) => {
        e.preventDefault();
        el.click();
    });
});
