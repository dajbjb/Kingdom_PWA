/**
 * KINGDOM V4 CORE
 * Architect: Antigravity
 * Stack: Vanilla ES6+
 */

class KingdomApp {
    constructor() {
        this.config = {
            pins: { david: '777', avia: '111' },
            aiImages: [
                'https://images.unsplash.com/photo-1621600411688-4be93cd68504?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80'
            ]
        };

        this.state = {
            user: null, // 'david' | 'avia'
            db: null,
            view: 'home'
        };

        this.init();
    }

    async init() {
        this.loadDB();
        this.checkSession();
        this.fx.particles();

        // Expose API for HTML
        window.app = {
            auth: (role) => this.auth.preLogin(role),
            logout: () => this.auth.logout(),
            nav: (view) => this.ui.navigate(view),
            features: {
                upload: () => this.features.triggerUpload(),
                updateStatus: () => this.features.updateStatus()
            },
            settings: {
                setTheme: (t) => this.ui.setTheme(t)
            }
        };
    }

    /* --- DATABASE --- */
    loadDB() {
        const raw = localStorage.getItem('kingdom_v4_db');
        if (raw) {
            this.state.db = JSON.parse(raw);
        } else {
            // Seed
            this.state.db = {
                feed: [
                    { id: 1, user: 'david', img: this.config.aiImages[0], caption: 'System initialized. Welcome to V4.', date: Date.now() },
                    { id: 2, user: 'avia', img: this.config.aiImages[1], caption: 'Every moment is a treasure.', date: Date.now() - 100000 }
                ],
                status: {
                    david: { text: 'Online 🟢', date: Date.now() },
                    avia: { text: 'Dreaming 🌙', date: Date.now() }
                },
                theme: 'pink'
            };
            this.saveDB();
        }
        this.ui.setTheme(this.state.db.theme);
    }

    saveDB() {
        localStorage.setItem('kingdom_v4_db', JSON.stringify(this.state.db));
    }

    /* --- AUTHENTICATION --- */
    checkSession() {
        const savedUser = localStorage.getItem('kingdom_user');
        if (savedUser) {
            this.auth.login(savedUser, true);
        }
    }

    auth = {
        preLogin: (role) => {
            const input = document.getElementById('pin-pad');
            input.style.display = 'block';
            input.focus();
            input.onkeyup = (e) => {
                if (input.value.length === 3) {
                    if (input.value === this.config.pins[role]) {
                        this.auth.login(role);
                    } else {
                        input.style.borderColor = 'red';
                        setTimeout(() => input.style.borderColor = 'rgba(255,255,255,0.2)', 1000);
                        input.value = '';
                    }
                }
            };
        },
        login: (role, auto = false) => {
            this.state.user = role;
            localStorage.setItem('kingdom_user', role);

            // UI Transition
            const loginScreen = document.getElementById('login-screen');
            const appRoot = document.getElementById('app-root');
            const nav = document.getElementById('main-nav');

            if (!auto) {
                loginScreen.style.opacity = 0;
                setTimeout(() => loginScreen.style.display = 'none', 800);
            } else {
                loginScreen.style.display = 'none';
            }

            appRoot.style.display = 'block';
            nav.classList.remove('hidden');

            this.ui.renderHome();
            this.ui.renderGallery();
        },
        logout: () => {
            localStorage.removeItem('kingdom_user');
            location.reload();
        }
    };

    /* --- UI & RENDERER --- */
    ui = {
        navigate: (targetView) => {
            // Toggle active state on nav items
            document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
            // This logic assumes icons are in order: home, memories, settings. simpler to check index or just visually.
            // Simplified:
            const targetEl = document.getElementById(`view-${targetView}`);
            if (!targetEl) return;

            // Fade out current
            const current = document.querySelector('.view.active');
            if (current) current.classList.remove('active');

            // Fade in new
            setTimeout(() => {
                targetEl.classList.add('active');
            }, 50); // slight delay for smooth overlap or sequence

            this.state.view = targetView;
        },

        renderHome: () => {
            // Greeting
            const h = new Date().getHours();
            const greet = h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
            document.getElementById('greeting-text').innerText = `${greet}, ${this.state.user === 'david' ? 'King' : 'Queen'}`;

            // Status
            const partner = this.state.user === 'david' ? 'avia' : 'david';
            const container = document.getElementById('status-stack');

            container.innerHTML = `
                <div class="glass-panel" onclick="app.features.updateStatus()" style="padding: 20px; cursor: pointer; border-left: 3px solid var(--neon-cyan);">
                    <div style="font-size: 0.75rem; opacity: 0.6; text-transform: uppercase;">MY STATUS</div>
                    <div style="font-size: 1.2rem; font-weight: 600; margin-top: 4px;">"${this.state.db.status[this.state.user].text}"</div>
                </div>
                <div class="glass-panel" style="padding: 20px; border-left: 3px solid var(--neon-pink); opacity: 0.8;">
                    <div style="font-size: 0.75rem; opacity: 0.6; text-transform: uppercase;">${partner.toUpperCase()}'S STATUS</div>
                    <div style="font-size: 1.2rem; font-weight: 600; margin-top: 4px;">"${this.state.db.status[partner].text}"</div>
                </div>
             `;

            // Feed
            const feed = document.getElementById('feed-container');
            feed.innerHTML = this.state.db.feed.slice().sort((a, b) => b.date - a.date).map((item, i) => `
                <div class="glass-panel feed-item fade-in-up" style="animation-delay: ${i * 0.1}s">
                    <div class="feed-header">
                        <div class="avatar-small ${item.user === 'david' ? 'ring-david' : 'ring-avia'}"></div>
                        <div>
                            <div style="font-weight: 700; font-size: 0.9rem; text-transform: capitalize;">${item.user}</div>
                            <div style="font-size: 0.7rem; opacity: 0.5;">${new Date(item.date).toLocaleDateString()}</div>
                        </div>
                    </div>
                    <div class="feed-img-container">
                        <img src="${item.img}" class="feed-img" loading="lazy">
                    </div>
                    <div class="feed-caption">${item.caption}</div>
                </div>
             `).join('');
        },

        renderGallery: () => {
            const grid = document.getElementById('gallery-grid');
            grid.innerHTML = this.state.db.feed.map(item => `
                <div style="aspect-ratio: 1; border-radius: 12px; overflow: hidden; position: relative;">
                    <img src="${item.img}" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
            `).join('');
        },

        setTheme: (theme) => {
            this.state.db.theme = theme;
            this.saveDB();
            const root = document.documentElement;
            if (theme === 'cyan') {
                root.style.setProperty('--neon-pink', '#05d9e8'); // Main accent swap
            } else {
                root.style.setProperty('--neon-pink', '#ff2a6d');
            }
        }
    };

    /* --- FEATURES --- */
    features = {
        updateStatus: () => {
            const current = this.state.db.status[this.state.user].text;
            const text = prompt('Update Status:', current);
            if (text) {
                this.state.db.status[this.state.user] = { text, date: Date.now() };
                this.saveDB();
                this.ui.renderHome();
            }
        },

        triggerUpload: () => {
            const input = document.createElement('input');
            input.type = 'file'; input.accept = 'image/*';
            input.onchange = (e) => {
                if (e.target.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const img = new Image(); img.src = ev.target.result;
                        img.onload = () => {
                            // Compression Canvas
                            const canvas = document.createElement('canvas');
                            const w = 800;
                            const scale = w / img.width;
                            canvas.width = w; canvas.height = img.height * scale;
                            const ctx = canvas.getContext('2d');
                            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                            const compressed = canvas.toDataURL('image/jpeg', 0.8);
                            const caption = prompt('Caption:') || 'Memory captured.';

                            this.state.db.feed.unshift({
                                id: Date.now(),
                                user: this.state.user,
                                img: compressed,
                                caption: caption,
                                date: Date.now()
                            });
                            this.saveDB();
                            this.ui.renderHome();
                            this.ui.renderGallery();
                            this.ui.navigate('home');
                        };
                    };
                    reader.readAsDataURL(e.target.files[0]);
                }
            };
            input.click();
        }
    };

    /* --- FX --- */
    fx = {
        particles: () => {
            const container = document.getElementById('particles');
            setInterval(() => {
                const p = document.createElement('div');
                p.className = 'particle';
                const size = Math.random() * 4 + 2;
                p.style.width = size + 'px'; p.style.height = size + 'px';
                p.style.left = Math.random() * 100 + '%';
                p.style.bottom = '-10px';
                p.style.animationDuration = (Math.random() * 5 + 5) + 's';
                container.appendChild(p);
                setTimeout(() => p.remove(), 10000);
            }, 600);
        }
    };
}

// Start
const appInstance = new KingdomApp();
