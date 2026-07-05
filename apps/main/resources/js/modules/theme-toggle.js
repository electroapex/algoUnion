export function initThemeToggle() {
    const desktopToggle = document.getElementById('theme-toggle-desktop');
    const mobileToggle = document.getElementById('theme-toggle-mobile');

    function toggleTheme() {
        const isDark = document.documentElement.classList.contains('dark');
        if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    }

    if (desktopToggle) {
        desktopToggle.addEventListener('click', toggleTheme);
    }

    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleTheme);
    }
}
