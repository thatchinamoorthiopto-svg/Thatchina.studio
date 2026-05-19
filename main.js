if (window.tailwind) tailwind.config = { darkMode: 'class', content: [] };

/* ─── Storage helpers ─── */
function safeGet(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch { return defaultValue; }
}

function safeSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { }
}



/* ─── Data ─── */
const OFFICIAL_FALLBACK_DATA = {
  "profile": {
    "name": "Thatchina moorthi",
    "jobTitle": "Web Developer",
    "location": "Theni, India",
    "bio": "Future Entrepreneur | Future Startup Founder 🚀 | Web Developer & Creative BuilderVibe Coder | Exploring AI & Digital Innovation .",
    "linkedin": "https://www.linkedin.com/in/thatchinamoorthiopto01",
    "instagram": "https://www.instagram.com/thatchina_opto?utm_source=qr&igsh=MXEyemY1NHVudmhjcQ==",
    "github": "https://github.com/thatchinamoorthiopto-svg",
    "photo": "profile.jpg"
  },
  "projects": [
    {
      "title": "Universal Image Converter",
      "description": "High-performance, client-side batch image processor supporting multiple formats (PNG, JPG, WEBP, AVIF, SVG, BMP) with resolution scaling and premium UI.",
      "link": "https://image-converter.thatchina.studio",
      "image": "https://s.wordpress.com/mshots/v1/https%3A%2F%2Fimage-converter.thatchina.studio?w=900",
      "tags": ["HTML5", "TailwindCSS", "JS", "Canvas", "Batch Processing"]
    },
    {
      "title": "OptoRecord Clinical Suite",
      "description": "Comprehensive ophthalmic diagnostic suite featuring visual acuity, color vision, Amsler grid tests, and detailed clinical report generation.",
      "link": "https://optorecord.thatchina.studio",
      "image": "https://s.wordpress.com/mshots/v1/https%3A%2F%2Foptorecord.thatchina.studio?w=900",
      "tags": ["Web Apps", "UI/UX", "Clinical Tools", "PDF Export"]
    },
    {
      "title": "Rathnaa Sweets & Snacks",
      "description": "Luxury e-commerce storefront for sweets & snacks featuring optimized asset loading, fluid menus, and seamless WhatsApp-based ordering.",
      "link": "https://rathnaa-sweets.thatchina.studio",
      "image": "https://s.wordpress.com/mshots/v1/https%3A%2F%2Frathnaa-sweets.thatchina.studio?w=900",
      "tags": ["E-commerce", "WhatsApp API", "Tailored CSS", "Luxury Design"]
    }
  ]
};

window.fetchedData = null;

window.loadData = function (forceLocalStorage = false) {
    if (forceLocalStorage) {
        return {
            profile: safeGet('profile', {}),
            projects: safeGet('projects', [])
        };
    }
    // For other users/public visitors, fetch server data first, fallback to your hardcoded details
    return window.fetchedData || OFFICIAL_FALLBACK_DATA;
};

// Try to pre-fetch data.json
(async function() {
    try {
        const res = await fetch('data.json');
        if (res.ok) {
            const data = await res.json();
            window.fetchedData = data;
            
            // Seed local storage if empty (helps admins initialize instantly)
            if (!localStorage.getItem('profile') && data.profile) {
                safeSet('profile', data.profile);
            }
            if (!localStorage.getItem('projects') && data.projects) {
                safeSet('projects', data.projects);
            }
            
            // Trigger UI updates on pages if content has already loaded
            if (document.readyState === 'complete' || document.readyState === 'interactive') {
                triggerPageRenders();
            } else {
                document.addEventListener('DOMContentLoaded', triggerPageRenders);
            }
        }
    } catch (e) {
        console.log("No server-side data.json found, using local storage defaults.", e);
    }
})();

function triggerPageRenders() {
    if (typeof window.loadProfileToPage === 'function') {
        window.loadProfileToPage();
    }
    if (typeof window.renderFeatured === 'function') {
        window.renderFeatured();
    }
    
    // For website.html grid rendering
    const grid = document.getElementById('websites-grid');
    const searchInput = document.getElementById('search-input');
    if (grid && searchInput && typeof window.filterProjects === 'function') {
        const data = window.loadData();
        if (Array.isArray(data.projects)) {
            window.allProjects = data.projects;
            if (typeof window.buildTagFilters === 'function') {
                window.buildTagFilters(data.projects);
            }
            window.filterProjects();
        }
    }
}


/* ─── Toast ─── */
window.showToast = function (msg, type = 'default') {
    let el = document.getElementById('toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'toast';
        el.className = 'toast';
        el.innerHTML = '<span class="toast-icon"></span><span class="toast-msg"></span>';
        document.body.appendChild(el);
    }
    const icons = { success: '✓', error: '✕', default: 'ℹ' };
    el.querySelector('.toast-icon').textContent = icons[type] || icons.default;
    el.querySelector('.toast-msg').textContent = msg;
    el.className = `toast toast-${type} show`;
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
};

/* ─── Copy to clipboard ─── */
window.copyToClipboard = function (text, btn) {
    navigator.clipboard.writeText(text).then(() => {
        if (btn) {
            const orig = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            btn.classList.add('copied');
            setTimeout(() => { btn.innerHTML = orig; btn.classList.remove('copied'); }, 2000);
        }
        showToast('URL copied to clipboard!', 'success');
    }).catch(() => showToast('Failed to copy', 'error'));
};

/* ─── Load profile into index page ─── */
window.loadProfileToPage = function () {
    const { profile } = window.loadData();
    const nameEl = document.getElementById('hero-name');
    const bioEl = document.getElementById('profile-bio');
    const imgEl = document.getElementById('hero-profile-img');
    const llEl = document.getElementById('linkedin-link');
    const igEl = document.getElementById('instagram-link');
    const ghEl = document.getElementById('github-link');

    if (nameEl && profile.name) nameEl.textContent = profile.name;
    if (bioEl) bioEl.textContent = profile.bio || 'Vibe Developer based in Chennai, India. I turn ideas into clean websites, landing pages, and polished digital experiences.';
    const titleEl = document.getElementById('hero-title');
    if (titleEl) titleEl.textContent = profile.jobTitle || 'Vibe Developer & UI Creator';
    if (imgEl && profile.photo) imgEl.src = profile.photo;
    if (llEl && profile.linkedin) llEl.href = profile.linkedin;
    if (igEl && profile.instagram) igEl.href = profile.instagram;
    if (ghEl && profile.github) ghEl.href = profile.github;
};

/* Website preview helper */
window.getWebsitePreviewImage = function (url) {
    const raw = String(url || '').trim();
    if (!raw) return `https://placehold.co/900x650/101827/67e8f9?text=Website+Preview`;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return `https://s.wordpress.com/mshots/v1/${encodeURIComponent(normalized)}?w=900`;
};

window.handleProjectImageError = function (img) {
    const fallback = 'https://placehold.co/900x650/101827/67e8f9?text=Website+Preview';
    if (img && img.src !== fallback) img.src = fallback;
};


window.normalizeProjectImages = function () {
    const projects = safeGet('projects', []);
    let changed = false;
    projects.forEach(project => {
        const image = String(project.image || '');
        if (!image || image.includes('image.thum.io')) {
            project.image = window.getWebsitePreviewImage(project.link);
            changed = true;
        }
    });
    if (changed) safeSet('projects', projects);
    return projects;
};

/* ─── Custom Cursor ─── */
function initCursor() {
    // Disable custom cursor on touch/mobile devices (improves performance and responsiveness)
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 768);
    if (isTouch) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    // Initial position to avoid cursor flashing at top-left
    let cursorX = -100;
    let cursorY = -100;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';

    document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
    });

    const addHoverEffect = () => {
        const hoverElements = document.querySelectorAll('a, button, .project-card, .feature-card, .glass-card');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });
    };

    // Add effect initially and after content loads
    addHoverEffect();
    setTimeout(addHoverEffect, 500);
}

document.addEventListener('DOMContentLoaded', () => {
    initCursor();
});