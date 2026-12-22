// Theme Loader - DP CARS
(async function() {
    try {
        const host = window.location.hostname;
        const isLocalhost = host === 'localhost' || host === '127.0.0.1';
        const isPrivateNetwork =
            /^10\./.test(host) ||
            /^192\.168\./.test(host) ||
            /^172\.(1[6-9]|2\d|3[01])\./.test(host);
        if (isLocalhost || isPrivateNetwork) return;

        const res = await fetch('/api/config/theme');
        if (!res.ok) return;
        const data = await res.json();

        const themes = {
            blue: { primary: '#2563eb', accent: '#1d4ed8', secondary: '#60a5fa' },
            red: { primary: '#e11d48', accent: '#b91c1c', secondary: '#38bdf8' },
            orange: { primary: '#f97316', accent: '#ea580c', secondary: '#fdba74' },
            gold: { primary: '#d4af37', accent: '#b8860b', secondary: '#fde047' }
        };

        const hexToRgb = (hex) => {
            const h = String(hex || '').replace('#', '').trim();
            const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
            return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) || 0);
        };
        const mixHex = (hex, target, amount) => {
            const a = hexToRgb(hex), b = hexToRgb(target);
            return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('');
        };

        // Accetta sia un preset ("blue", "red"...) sia un oggetto personalizzato { primary, accent, secondary }
        const isColor = (v) => typeof v === 'string' && /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v.trim());
        const resolveTheme = (raw) => {
            if (raw && typeof raw === 'object' && isColor(raw.primary)) {
                const primary = raw.primary.trim();
                return {
                    primary,
                    accent: isColor(raw.accent) ? raw.accent.trim() : mixHex(primary, '#000000', .22),
                    secondary: isColor(raw.secondary) ? raw.secondary.trim() : mixHex(primary, '#ffffff', .35)
                };
            }
            if (typeof raw === 'string') {
                const t = raw.trim();
                if (t.startsWith('{')) {
                    try { return resolveTheme(JSON.parse(t)); } catch (e) { return null; }
                }
                return themes[t] || null;
            }
            return null;
        };

        const theme = resolveTheme(data.value);
        if (theme) {
            const styleId = 'dynamic-theme-vars';
            let styleEl = document.getElementById(styleId);
            if (!styleEl) {
                styleEl = document.createElement('style');
                styleEl.id = styleId;
                document.head.appendChild(styleEl);
            }
            styleEl.innerHTML = `
                :root {
                    --primary-sport: ${theme.primary} !important;
                    --accent-red: ${theme.accent} !important;
                    --secondary-sport: ${theme.secondary} !important;
                }
            `;
            // Update theme-color meta if exists
            const metaTheme = document.querySelector('meta[name="theme-color"]');
            if (metaTheme) metaTheme.setAttribute('content', theme.primary);
        }
    } catch (e) { console.error('Theme load error:', e); }
})();
