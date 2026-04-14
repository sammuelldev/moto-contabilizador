(function() {
    "use strict";

    /* ---------- CONSTANTES & DADOS ---------- */
    const STORAGE_KEY = 'moto_daily_counters';
    const USERS = ['samuel', 'luan', 'kaio'];
    
    // Mapeamento de emojis
    const USER_EMOJIS = {
        samuel: '🤓',
        luan: '🧐',
        kaio: '😎'
    };

    // Estado da aplicação
    let currentUser = null;

    // Referências DOM
    const homeScreen = document.getElementById('homeScreen');
    const profileScreen = document.getElementById('profileScreen');
    
    const counterDisplaySamuel = document.getElementById('counterDisplay-samuel');
    const counterDisplayLuan = document.getElementById('counterDisplay-luan');
    const counterDisplayKaio = document.getElementById('counterDisplay-kaio');
    const totalCounter = document.getElementById('totalCounter');
    
    const profileUserName = document.getElementById('profileUserName');
    const profileCounter = document.getElementById('profileCounter');
    const profileAvatar = document.getElementById('profileAvatar');
    
    const incrementBtn = document.getElementById('incrementBtn');
    const decrementBtn = document.getElementById('decrementBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userCards = document.querySelectorAll('.user-card');

    /* ---------- INICIALIZAÇÃO / PERSISTÊNCIA ---------- */
    function initializeStorage() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            const defaultData = { samuel: 0, luan: 0, kaio: 0 };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
            return defaultData;
        }
        try {
            const parsed = JSON.parse(stored);
            let needsUpdate = false;
            USERS.forEach(u => {
                if (typeof parsed[u] !== 'number') {
                    parsed[u] = 0;
                    needsUpdate = true;
                }
            });
            if (needsUpdate) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
            }
            return parsed;
        } catch (e) {
            const fallback = { samuel: 0, luan: 0, kaio: 0 };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
            return fallback;
        }
    }

    function getCounters() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return initializeStorage();
        return JSON.parse(raw);
    }

    function saveCounters(counters) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(counters));
    }

    // Calcula o total somando os 3 usuários
    function calculateTotal() {
        const counters = getCounters();
        return (counters.samuel || 0) + (counters.luan || 0) + (counters.kaio || 0);
    }

    function updateTotalDisplay() {
        if (totalCounter) {
            totalCounter.textContent = calculateTotal();
        }
    }

    function incrementUserCounter(username) {
        const counters = getCounters();
        if (typeof counters[username] === 'number') {
            counters[username] += 1; // Agora incrementa de 1 em 1
        } else {
            counters[username] = 1;
        }
        saveCounters(counters);
        return counters;
    }

    function decrementUserCounter(username) {
        const counters = getCounters();
        if (typeof counters[username] === 'number' && counters[username] > 0) {
            counters[username] -= 1;
        }
        saveCounters(counters);
        return counters;
    }

    /* ---------- ATUALIZAÇÃO DA UI ---------- */
    function refreshHomeCounters() {
        const counters = getCounters();
        if (counterDisplaySamuel) counterDisplaySamuel.textContent = counters.samuel ?? 0;
        if (counterDisplayLuan) counterDisplayLuan.textContent = counters.luan ?? 0;
        if (counterDisplayKaio) counterDisplayKaio.textContent = counters.kaio ?? 0;
        updateTotalDisplay();
    }

    function refreshProfileUI() {
        if (!currentUser) return;
        const counters = getCounters();
        const userCount = counters[currentUser] ?? 0;
        
        profileUserName.textContent = currentUser.charAt(0).toUpperCase() + currentUser.slice(1);
        profileCounter.textContent = userCount;
        profileAvatar.textContent = USER_EMOJIS[currentUser];
        
        profileCounter.classList.add('pulse-animation');
        setTimeout(() => profileCounter.classList.remove('pulse-animation'), 300);
        
        refreshHomeCounters();
    }

    /* ---------- TRANSIÇÃO DE TELAS ---------- */
    function showHomeScreen() {
        homeScreen.classList.remove('hidden');
        profileScreen.classList.add('hidden');
        currentUser = null;
        refreshHomeCounters();
    }

    function showProfileScreen(username) {
        if (!USERS.includes(username)) return;
        
        currentUser = username;
        const counters = getCounters();
        profileUserName.textContent = username.charAt(0).toUpperCase() + username.slice(1);
        profileCounter.textContent = counters[username] ?? 0;
        profileAvatar.textContent = USER_EMOJIS[username];
        
        homeScreen.classList.add('hidden');
        profileScreen.classList.remove('hidden');
        
        profileCounter.classList.add('pulse-animation');
        setTimeout(() => profileCounter.classList.remove('pulse-animation'), 300);
    }

    /* ---------- EVENT HANDLERS ---------- */
    userCards.forEach(card => {
        card.addEventListener('click', (e) => {
            const username = card.getAttribute('data-user');
            if (username) {
                card.style.transform = 'scale(0.97)';
                setTimeout(() => card.style.transform = '', 120);
                showProfileScreen(username);
            }
        });
    });

    function handleIncrement() {
        if (!currentUser) {
            showHomeScreen();
            return;
        }
        
        const newCounters = incrementUserCounter(currentUser);
        const newValue = newCounters[currentUser];
        
        profileCounter.textContent = newValue;
        profileCounter.classList.add('pulse-animation');
        setTimeout(() => profileCounter.classList.remove('pulse-animation'), 300);
        
        refreshHomeCounters();
        
        incrementBtn.style.transform = 'scale(0.97)';
        setTimeout(() => incrementBtn.style.transform = '', 100);
    }

    function handleDecrement() {
        if (!currentUser) {
            showHomeScreen();
            return;
        }
        
        const counters = getCounters();
        if (counters[currentUser] <= 0) return; // Não permite negativo
        
        const newCounters = decrementUserCounter(currentUser);
        const newValue = newCounters[currentUser];
        
        profileCounter.textContent = newValue;
        profileCounter.classList.add('pulse-animation');
        setTimeout(() => profileCounter.classList.remove('pulse-animation'), 300);
        
        refreshHomeCounters();
        
        decrementBtn.style.transform = 'scale(0.97)';
        setTimeout(() => decrementBtn.style.transform = '', 100);
    }

    function handleLogout() {
        showHomeScreen();
    }

    if (incrementBtn) {
        incrementBtn.addEventListener('click', handleIncrement);
    }
    
    if (decrementBtn) {
        decrementBtn.addEventListener('click', handleDecrement);
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && currentUser) {
            handleLogout();
        }
    });

    /* ---------- INICIALIZAÇÃO ---------- */
    function initApp() {
        initializeStorage();
        showHomeScreen();
        refreshHomeCounters();
        currentUser = null;
    }

    initApp();

    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
            refreshHomeCounters();
            if (currentUser) {
                const counters = getCounters();
                profileCounter.textContent = counters[currentUser] ?? 0;
            }
        }
    });
})();