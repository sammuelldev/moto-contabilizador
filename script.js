(function() {
    "use strict";

    const USERS = ['samuel', 'luan', 'kaio'];
    const USER_EMOJIS = {
        samuel: '🤓',
        luan: '🧐',
        kaio: '😎'
    };

    let currentUser = null;
    let db = null;
    let helpers = null;
    let unsubscribe = null;

    // DOM elements
    const homeScreen = document.getElementById('homeScreen');
    const profileScreen = document.getElementById('profileScreen');
    const counterSamuel = document.getElementById('counterDisplay-samuel');
    const counterLuan = document.getElementById('counterDisplay-luan');
    const counterKaio = document.getElementById('counterDisplay-kaio');
    const totalCounter = document.getElementById('totalCounter');
    const profileUserName = document.getElementById('profileUserName');
    const profileCounter = document.getElementById('profileCounter');
    const profileAvatar = document.getElementById('profileAvatar');
    const incrementBtn = document.getElementById('incrementBtn');
    const decrementBtn = document.getElementById('decrementBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userCards = document.querySelectorAll('.user-card');
    const syncStatus = document.getElementById('syncStatus');

    // Aguarda Firebase carregar
    function waitForFirebase() {
        return new Promise((resolve) => {
            const check = setInterval(() => {
                if (window.firebaseDB && window.firebaseHelpers) {
                    clearInterval(check);
                    db = window.firebaseDB;
                    helpers = window.firebaseHelpers;
                    resolve();
                }
            }, 50);
        });
    }

    // Atualiza UI com dados
    function updateUI(data) {
        if (!data) data = { samuel: 0, luan: 0, kaio: 0 };
        
        // Atualiza contadores da home
        counterSamuel.textContent = data.samuel || 0;
        counterLuan.textContent = data.luan || 0;
        counterKaio.textContent = data.kaio || 0;
        
        // Atualiza total
        const total = (data.samuel || 0) + (data.luan || 0) + (data.kaio || 0);
        totalCounter.textContent = total;
        
        // Atualiza perfil se logado
        if (currentUser) {
            profileCounter.textContent = data[currentUser] || 0;
        }
        
        syncStatus.textContent = '⚡ online';
    }

    // Sincronização em tempo real
    async function startSync() {
        const { doc, setDoc, onSnapshot, getDoc } = helpers;
        const docRef = doc(db, 'counters', 'users');
        
        try {
            // Verifica se documento existe
            const docSnap = await getDoc(docRef);
            if (!docSnap.exists()) {
                await setDoc(docRef, { samuel: 0, luan: 0, kaio: 0 });
            }
            
            // Escuta mudanças
            unsubscribe = onSnapshot(docRef, (snapshot) => {
                if (snapshot.exists()) {
                    updateUI(snapshot.data());
                }
            }, (error) => {
                console.error('Erro sync:', error);
                syncStatus.textContent = '⚠️ offline';
            });
            
        } catch (error) {
            console.error('Erro ao iniciar sync:', error);
            syncStatus.textContent = '❌ erro';
        }
    }

    // Atualiza contador no Firebase
    async function updateCounter(username, increment = true) {
        if (!db || !helpers) return;
        
        const { doc, getDoc, setDoc } = helpers;
        const docRef = doc(db, 'counters', 'users');
        
        try {
            const docSnap = await getDoc(docRef);
            const data = docSnap.exists() ? docSnap.data() : { samuel: 0, luan: 0, kaio: 0 };
            
            if (increment) {
                data[username] = (data[username] || 0) + 1;
            } else {
                data[username] = Math.max(0, (data[username] || 0) - 1);
            }
            
            await setDoc(docRef, data);
        } catch (error) {
            console.error('Erro ao atualizar:', error);
        }
    }

    // Navegação
    function showProfile(username) {
        currentUser = username;
        profileUserName.textContent = username.charAt(0).toUpperCase() + username.slice(1);
        profileAvatar.textContent = USER_EMOJIS[username];
        homeScreen.classList.add('hidden');
        profileScreen.classList.remove('hidden');
    }

    function showHome() {
        currentUser = null;
        homeScreen.classList.remove('hidden');
        profileScreen.classList.add('hidden');
    }

    // Event handlers
    async function handleIncrement() {
        if (!currentUser) return;
        await updateCounter(currentUser, true);
        incrementBtn.style.transform = 'scale(0.95)';
        setTimeout(() => incrementBtn.style.transform = '', 100);
    }

    async function handleDecrement() {
        if (!currentUser) return;
        await updateCounter(currentUser, false);
        decrementBtn.style.transform = 'scale(0.95)';
        setTimeout(() => decrementBtn.style.transform = '', 100);
    }

    // Inicialização
    async function init() {
        await waitForFirebase();
        await startSync();
        showHome();
        
        // Event listeners
        userCards.forEach(card => {
            card.addEventListener('click', () => {
                const user = card.dataset.user;
                if (user) {
                    card.style.transform = 'scale(0.97)';
                    setTimeout(() => card.style.transform = '', 120);
                    showProfile(user);
                }
            });
        });
        
        incrementBtn.addEventListener('click', handleIncrement);
        decrementBtn.addEventListener('click', handleDecrement);
        logoutBtn.addEventListener('click', showHome);
        
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && currentUser) showHome();
        });
    }

    init();

    // Cleanup
    window.addEventListener('beforeunload', () => {
        if (unsubscribe) unsubscribe();
    });
})();