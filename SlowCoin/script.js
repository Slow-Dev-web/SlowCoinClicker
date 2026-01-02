// État du jeu
let coins = 0;
let coinsPerSecond = 0;
let coinsPerClick = 1;
let totalCoins = 0;
let totalClicks = 0;
let autoClickInterval = null;
let totalAutoClicksPerSecond = 0;

// Variables pour l'animation du compteur
let displayedCoins = 0;
let coinAnimationFrame = null;

// Variables pour l'authentification et le classement
let currentUser = null;
let leaderboardData = [];
const LEADERBOARD_API_URL = 'https://api.jsonbin.io/v3/b'; // JSONBin.io API
const LEADERBOARD_BIN_ID = '675a1234e41b4d34e0698a1a'; // ID du bin (à créer)
const API_KEY = '$2a$10$YOUR_API_KEY'; // Clé API JSONBin (optionnelle pour les bins publics)

// Structure des comptes utilisateurs (stockée dans localStorage)
// Format: { email: { pseudo, passwordHash, userId, createdAt } }

// Améliorations disponibles
const upgrades = [
    {
        id: 'autoClick',
        name: 'Auto-clic',
        icon: '🤖',
        description: 'Clique automatiquement sur la SlowCoin',
        baseCost: 500,
        clicksPerSecond: 1,
        owned: 0
    },
    {
        id: 'cursor',
        name: 'Curseur',
        icon: '🖱️',
        description: 'Génère 0.1 SlowCoin par seconde',
        baseCost: 15,
        coinsPerSecond: 0.1,
        owned: 0
    },
    {
        id: 'grandma',
        name: 'Grand-mère',
        icon: '👵',
        description: 'Génère 1 SlowCoin par seconde',
        baseCost: 100,
        coinsPerSecond: 1,
        owned: 0
    },
    {
        id: 'farm',
        name: 'Ferme',
        icon: '🚜',
        description: 'Génère 8 SlowCoins par seconde',
        baseCost: 1100,
        coinsPerSecond: 8,
        owned: 0
    },
    {
        id: 'mine',
        name: 'Mine',
        icon: '⛏️',
        description: 'Génère 47 SlowCoins par seconde',
        baseCost: 5000,
        coinsPerSecond: 47,
        owned: 0
    },
    {
        id: 'factory',
        name: 'Usine',
        icon: '🏭',
        description: 'Génère 260 SlowCoins par seconde',
        baseCost: 120000,
        coinsPerSecond: 260,
        owned: 0
    },
];

// Messages de statut
const statusMessages = [
    'Cliquez sur la SlowCoin pour commencer...',
    'Les SlowCoins s\'accumulent !',
    'Excellent travail !',
    'Vous progressez bien !',
    'Continuez comme ça !',
    'Impressionnant !',
    'Vous êtes sur la bonne voie !'
];

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    setupAuth();
    checkAuth();
});

// Configuration de la pièce
function setupCoin() {
    const coin = document.getElementById('coin');
    const clickEffect = document.getElementById('clickEffect');
    
    coin.addEventListener('click', () => {
        performClick();
    });
}

// Fonction pour effectuer un clic (utilisée aussi par l'auto-clic)
function performClick() {
    const coin = document.getElementById('coin');
    const clickEffect = document.getElementById('clickEffect');
    
    addCoins(coinsPerClick);
    totalClicks++;
    showClickEffect(clickEffect);
    animateCoin(coin);
    createCoinParticle(coinsPerClick);
    updateStatusMessage();
    updateDisplay();
}

// Ajouter des coins
function addCoins(amount) {
    coins += amount;
    totalCoins += amount;
    // Mettre à jour l'état des améliorations après chaque gain de coins
    updateAllUpgradesState();
}

// Afficher l'effet de clic
function showClickEffect(element) {
    element.classList.remove('active');
    // Forcer un reflow pour réinitialiser l'animation
    void element.offsetWidth;
    setTimeout(() => {
        element.classList.add('active');
    }, 10);
}

// Animer la pièce
function animateCoin(coin) {
    coin.style.transform = 'scale(0.9) rotate(-5deg)';
    coin.style.transition = 'transform 0.1s ease-out';
    setTimeout(() => {
        coin.style.transform = 'scale(1.05) rotate(5deg)';
        setTimeout(() => {
            coin.style.transform = 'scale(1) rotate(0deg)';
        }, 100);
    }, 100);
}

// Créer une particule de coin qui monte
function createCoinParticle(amount) {
    const coin = document.getElementById('coin');
    const coinRect = coin.getBoundingClientRect();
    const particle = document.createElement('div');
    particle.className = 'coin-particle';
    particle.textContent = '+' + formatNumber(amount);
    particle.style.left = coinRect.left + coinRect.width / 2 + 'px';
    particle.style.top = coinRect.top + coinRect.height / 2 + 'px';
    document.body.appendChild(particle);
    
    // Animation de la particule
    setTimeout(() => {
        particle.style.transform = 'translateY(-100px) scale(1.5)';
        particle.style.opacity = '0';
    }, 10);
    
    // Supprimer la particule après l'animation
    setTimeout(() => {
        particle.remove();
    }, 1000);
}

// Configuration des améliorations
function setupUpgrades() {
    const upgradesContainer = document.getElementById('upgrades');
    
    upgrades.forEach(upgrade => {
        const upgradeElement = createUpgradeElement(upgrade);
        upgradesContainer.appendChild(upgradeElement);
    });
}

// Créer un élément d'amélioration
function createUpgradeElement(upgrade) {
    const div = document.createElement('div');
    div.className = 'upgrade';
    div.id = `upgrade-${upgrade.id}`;
    
    const icon = document.createElement('div');
    icon.className = 'upgrade-icon';
    icon.textContent = upgrade.icon || '📦';
    
    const info = document.createElement('div');
    info.className = 'upgrade-info';
    
    const name = document.createElement('div');
    name.className = 'upgrade-name';
    name.textContent = upgrade.name;
    
    const description = document.createElement('div');
    description.className = 'upgrade-description';
    description.textContent = upgrade.description;
    
    const cost = document.createElement('div');
    cost.className = 'upgrade-cost';
    cost.id = `cost-${upgrade.id}`;
    
    const owned = document.createElement('div');
    owned.className = 'upgrade-owned';
    owned.id = `owned-${upgrade.id}`;
    
    info.appendChild(name);
    info.appendChild(description);
    info.appendChild(cost);
    
    div.appendChild(icon);
    div.appendChild(info);
    div.appendChild(owned);
    
    div.addEventListener('click', () => {
        if (!div.classList.contains('disabled')) {
            buyUpgrade(upgrade);
        }
    });
    
    return div;
}

// Acheter une amélioration
function buyUpgrade(upgrade) {
    const cost = getUpgradeCost(upgrade);
    
    if (coins >= cost) {
        coins -= cost;
        upgrade.owned++;
        
        if (upgrade.coinsPerSecond) {
            coinsPerSecond += upgrade.coinsPerSecond;
        }
        
        if (upgrade.clickMultiplier) {
            coinsPerClick *= upgrade.clickMultiplier;
        }
        
        if (upgrade.clicksPerSecond) {
            startAutoClick(); // Recalcule et redémarre l'auto-clic
        }
        
        updateDisplay();
        updateUpgradeDisplay(upgrade);
    }
}

// Calculer le coût d'une amélioration
function getUpgradeCost(upgrade) {
    // Le coût augmente de 15% à chaque achat
    return Math.floor(upgrade.baseCost * Math.pow(1.15, upgrade.owned));
}

// Mettre à jour l'affichage d'une amélioration
function updateUpgradeDisplay(upgrade) {
    const costElement = document.getElementById(`cost-${upgrade.id}`);
    const ownedElement = document.getElementById(`owned-${upgrade.id}`);
    const upgradeElement = document.getElementById(`upgrade-${upgrade.id}`);
    
    const cost = getUpgradeCost(upgrade);
    costElement.textContent = `${formatNumber(cost)} SlowCoins`;
    ownedElement.textContent = upgrade.owned;
    
    // Désactiver si pas assez de coins
    if (coins < cost) {
        upgradeElement.classList.add('disabled');
    } else {
        upgradeElement.classList.remove('disabled');
    }
}

// Mettre à jour l'état de toutes les améliorations
function updateAllUpgradesState() {
    upgrades.forEach(upgrade => {
        updateUpgradeDisplay(upgrade);
    });
}

// Animer le compteur de coins de manière progressive
function animateCoinCounter() {
    if (coinAnimationFrame) {
        cancelAnimationFrame(coinAnimationFrame);
    }
    
    const targetCoins = coins;
    const startCoins = displayedCoins;
    const difference = targetCoins - startCoins;
    
    // Si la différence est petite, animer rapidement, sinon plus lentement
    const duration = Math.abs(difference) < 100 ? 300 : 600;
    const startTime = Date.now();
    
    const coinCountElement = document.getElementById('coinCount');
    
    // Ajouter une classe pour l'animation visuelle
    coinCountElement.classList.add('animating');
    setTimeout(() => {
        coinCountElement.classList.remove('animating');
    }, duration);
    
    function updateCounter() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Fonction d'easing pour une animation plus fluide
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        
        displayedCoins = startCoins + (difference * easeOutCubic);
        coinCountElement.textContent = formatNumber(Math.floor(displayedCoins));
        
        if (progress < 1) {
            coinAnimationFrame = requestAnimationFrame(updateCounter);
        } else {
            displayedCoins = targetCoins;
            coinCountElement.textContent = formatNumber(coins);
            coinAnimationFrame = null;
        }
    }
    
    updateCounter();
}

// Mettre à jour l'affichage général
function updateDisplay() {
    animateCoinCounter();
    document.getElementById('coinsPerSecond').textContent = formatNumber(coinsPerSecond);
    document.getElementById('totalCoins').textContent = formatNumber(totalCoins);
    document.getElementById('totalClicks').textContent = formatNumber(totalClicks);
    
    // Mettre à jour toutes les améliorations
    updateAllUpgradesState();
}

// Mettre à jour le message de statut
function updateStatusMessage() {
    const statusElement = document.getElementById('statusMessage');
    if (totalClicks === 0) {
        statusElement.textContent = statusMessages[0];
    } else if (totalClicks < 10) {
        statusElement.textContent = statusMessages[1];
    } else if (totalClicks < 50) {
        statusElement.textContent = statusMessages[2];
    } else if (totalClicks < 100) {
        statusElement.textContent = statusMessages[3];
    } else if (totalClicks < 500) {
        statusElement.textContent = statusMessages[4];
    } else if (totalClicks < 1000) {
        statusElement.textContent = statusMessages[5];
    } else {
        statusElement.textContent = statusMessages[6];
    }
}

// Génération automatique de coins
function startAutoGeneration() {
    setInterval(() => {
        if (coinsPerSecond > 0) {
            addCoins(coinsPerSecond);
        }
    }, 1000);
}

// Démarrer l'auto-clic
function startAutoClick() {
    // Arrêter l'intervalle existant s'il y en a un
    if (autoClickInterval) {
        clearInterval(autoClickInterval);
    }
    
    // Recalculer le total de clics par seconde
    totalAutoClicksPerSecond = 0;
    upgrades.forEach(upgrade => {
        if (upgrade.clicksPerSecond) {
            totalAutoClicksPerSecond += upgrade.clicksPerSecond * upgrade.owned;
        }
    });
    
    // Si on a des auto-clics, démarrer l'intervalle
    if (totalAutoClicksPerSecond > 0) {
        const intervalMs = 1000 / totalAutoClicksPerSecond;
        autoClickInterval = setInterval(() => {
            performClick();
        }, intervalMs);
    }
}

// Formater les nombres
function formatNumber(num) {
    if (num >= 1e12) {
        return (num / 1e12).toFixed(2) + 'T';
    }
    if (num >= 1e9) {
        return (num / 1e9).toFixed(2) + 'B';
    }
    if (num >= 1e6) {
        return (num / 1e6).toFixed(2) + 'M';
    }
    if (num >= 1e3) {
        return (num / 1e3).toFixed(2) + 'K';
    }
    return Math.floor(num).toLocaleString();
}

// Sauvegarder la partie
function saveGame() {
    if (!currentUser) return;
    
    const gameState = {
        coins: coins,
        coinsPerSecond: coinsPerSecond,
        coinsPerClick: coinsPerClick,
        totalCoins: totalCoins,
        totalClicks: totalClicks,
        upgrades: upgrades.map(u => ({
            id: u.id,
            owned: u.owned
        }))
    };
    localStorage.setItem(`slowcoinGame_${currentUser.userId}`, JSON.stringify(gameState));
}

// Charger la partie
function loadGame() {
    if (!currentUser) return;
    
    // Charger les données spécifiques à l'utilisateur
    const saved = localStorage.getItem(`slowcoinGame_${currentUser.userId}`);
    if (saved) {
        const gameState = JSON.parse(saved);
        coins = gameState.coins || 0;
        coinsPerSecond = gameState.coinsPerSecond || 0;
        coinsPerClick = gameState.coinsPerClick || 1;
        totalCoins = gameState.totalCoins || 0;
        totalClicks = gameState.totalClicks || 0;
        
        // Restaurer les améliorations
        if (gameState.upgrades) {
            gameState.upgrades.forEach(savedUpgrade => {
                const upgrade = upgrades.find(u => u.id === savedUpgrade.id);
                if (upgrade) {
                    upgrade.owned = savedUpgrade.owned || 0;
                }
            });
        }
        
        // Recalculer coinsPerSecond et coinsPerClick
        coinsPerSecond = 0;
        coinsPerClick = 1;
        upgrades.forEach(upgrade => {
            if (upgrade.coinsPerSecond) {
                coinsPerSecond += upgrade.coinsPerSecond * upgrade.owned;
            }
            if (upgrade.clickMultiplier) {
                coinsPerClick = Math.pow(upgrade.clickMultiplier, upgrade.owned);
            }
        });
    }
}

// ==================== SYSTÈME D'AUTHENTIFICATION ====================

// Configuration de l'authentification
function setupAuth() {
    // Tabs de connexion/inscription
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            switchAuthTab(tabName);
        });
    });
    
    // Bouton de connexion
    document.getElementById('loginBtn').addEventListener('click', handleLogin);
    
    // Bouton d'inscription
    document.getElementById('registerBtn').addEventListener('click', handleRegister);
    
    // Entrée pour soumettre les formulaires
    document.getElementById('loginPassword').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });
    
    document.getElementById('registerPassword').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleRegister();
    });
    
    // Bouton de déconnexion
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

// Changer d'onglet (connexion/inscription)
function switchAuthTab(tabName) {
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.toggle('active', form.id === `${tabName}Form`);
    });
    
    // Réinitialiser les erreurs
    document.getElementById('loginError').textContent = '';
    document.getElementById('registerError').textContent = '';
}

// Vérifier si l'utilisateur est connecté
function checkAuth() {
    const savedSession = localStorage.getItem('slowcoinSession');
    if (savedSession) {
        try {
            const session = JSON.parse(savedSession);
            const accounts = getAccounts();
            
            if (accounts[session.email] && accounts[session.email].userId === session.userId) {
                currentUser = {
                    email: session.email,
                    pseudo: accounts[session.email].pseudo,
                    userId: session.userId
                };
                startGame();
                return;
            }
        } catch (e) {
            console.error('Erreur lors de la vérification de session:', e);
        }
    }
    
    // Afficher la modal de connexion
    showAuthModal();
}

// Afficher la modal d'authentification
function showAuthModal() {
    document.getElementById('authModal').style.display = 'flex';
    document.getElementById('gameContainer').style.display = 'none';
}

// Masquer la modal d'authentification
function hideAuthModal() {
    document.getElementById('authModal').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'grid';
}

// Gérer la connexion
function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    if (!email || !password) {
        errorDiv.textContent = 'Veuillez remplir tous les champs';
        return;
    }
    
    const accounts = getAccounts();
    const account = accounts[email];
    
    if (!account) {
        errorDiv.textContent = 'Email ou mot de passe incorrect';
        return;
    }
    
    if (!verifyPassword(password, account.passwordHash)) {
        errorDiv.textContent = 'Email ou mot de passe incorrect';
        return;
    }
    
    // Connexion réussie
    currentUser = {
        email: email,
        pseudo: account.pseudo,
        userId: account.userId
    };
    
    // Sauvegarder la session
    saveSession(currentUser);
    
    // Charger la partie de l'utilisateur
    loadGame();
    
    // Démarrer le jeu
    startGame();
    hideAuthModal();
}

// Gérer l'inscription
function handleRegister() {
    const pseudo = document.getElementById('registerPseudo').value.trim();
    const email = document.getElementById('registerEmail').value.trim().toLowerCase();
    const password = document.getElementById('registerPassword').value;
    const errorDiv = document.getElementById('registerError');
    
    if (!pseudo || !email || !password) {
        errorDiv.textContent = 'Veuillez remplir tous les champs';
        return;
    }
    
    if (pseudo.length < 3) {
        errorDiv.textContent = 'Le pseudo doit contenir au moins 3 caractères';
        return;
    }
    
    if (password.length < 6) {
        errorDiv.textContent = 'Le mot de passe doit contenir au moins 6 caractères';
        return;
    }
    
    if (!isValidEmail(email)) {
        errorDiv.textContent = 'Email invalide';
        return;
    }
    
    const accounts = getAccounts();
    
    // Vérifier si l'email existe déjà
    if (accounts[email]) {
        errorDiv.textContent = 'Cet email est déjà utilisé';
        return;
    }
    
    // Vérifier si le pseudo existe déjà
    const existingPseudo = Object.values(accounts).find(acc => acc.pseudo.toLowerCase() === pseudo.toLowerCase());
    if (existingPseudo) {
        errorDiv.textContent = 'Ce pseudo est déjà utilisé';
        return;
    }
    
    // Créer le compte
    const userId = generateUserId();
    accounts[email] = {
        pseudo: pseudo,
        passwordHash: hashPassword(password),
        userId: userId,
        createdAt: Date.now()
    };
    
    saveAccounts(accounts);
    
    // Connecter l'utilisateur
    currentUser = {
        email: email,
        pseudo: pseudo,
        userId: userId
    };
    
    saveSession(currentUser);
    
    // Démarrer le jeu
    loadGame();
    startGame();
    hideAuthModal();
}

// Gérer la déconnexion
function handleLogout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        currentUser = null;
        localStorage.removeItem('slowcoinSession');
        showAuthModal();
        
        // Réinitialiser les champs de connexion
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
    }
}

// Obtenir les comptes
function getAccounts() {
    try {
        const stored = localStorage.getItem('slowcoinAccounts');
        return stored ? JSON.parse(stored) : {};
    } catch (e) {
        return {};
    }
}

// Sauvegarder les comptes
function saveAccounts(accounts) {
    localStorage.setItem('slowcoinAccounts', JSON.stringify(accounts));
}

// Sauvegarder la session
function saveSession(user) {
    localStorage.setItem('slowcoinSession', JSON.stringify({
        email: user.email,
        userId: user.userId
    }));
}

// Hasher le mot de passe (simple hash pour démo, utiliser bcrypt en production)
function hashPassword(password) {
    // Hash simple pour démo (ne pas utiliser en production)
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString();
}

// Vérifier le mot de passe
function verifyPassword(password, hash) {
    return hashPassword(password) === hash;
}

// Générer un ID utilisateur unique
function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Valider l'email
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Démarrer le jeu
function startGame() {
    displayedCoins = coins; // Initialiser le compteur affiché
    setupCoin();
    setupUpgrades();
    setupLeaderboard();
    startAutoGeneration();
    startAutoClick(); // Démarrer l'auto-clic si des améliorations sont possédées
    updateDisplay();
    updateStatusMessage();
    updateUserDisplay();
    
    // Sauvegarder toutes les secondes
    setInterval(saveGame, 1000);
    
    // Charger le classement au démarrage et toutes les 10 secondes
    loadLeaderboard();
    setInterval(loadLeaderboard, 10000);
}

// Mettre à jour l'affichage de l'utilisateur
function updateUserDisplay() {
    const userPseudoElement = document.getElementById('currentUserPseudo');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (currentUser) {
        userPseudoElement.textContent = currentUser.pseudo;
        logoutBtn.style.display = 'block';
    } else {
        userPseudoElement.textContent = 'Non connecté';
        logoutBtn.style.display = 'none';
    }
}

// ==================== SYSTÈME DE CLASSEMENT ====================

// Configuration du classement
function setupLeaderboard() {
    const saveScoreBtn = document.getElementById('saveScoreBtn');
    
    // Bouton pour enregistrer le score
    saveScoreBtn.addEventListener('click', () => {
        if (currentUser) {
            saveScoreToLeaderboard();
        } else {
            alert('Veuillez vous connecter pour enregistrer votre score !');
            showAuthModal();
        }
    });
}

// Sauvegarder le score dans le classement
async function saveScoreToLeaderboard() {
    if (!currentUser) {
        alert('Veuillez vous connecter pour enregistrer votre score !');
        showAuthModal();
        return;
    }
    
    const score = {
        userId: currentUser.userId,
        name: currentUser.pseudo,
        email: currentUser.email,
        coins: totalCoins,
        currentCoins: coins,
        clicks: totalClicks,
        timestamp: Date.now()
    };
    
    try {
        // Récupérer les scores existants
        let scores = getLocalLeaderboard();
        
        // Vérifier si le joueur existe déjà (par userId)
        const existingIndex = scores.findIndex(s => s.userId === currentUser.userId);
        
        if (existingIndex >= 0) {
            // Mettre à jour le score si c'est meilleur
            if (scores[existingIndex].coins < totalCoins) {
                scores[existingIndex] = score;
            }
        } else {
            // Ajouter un nouveau score
            scores.push(score);
        }
        
        // Trier par coins totaux (décroissant)
        scores.sort((a, b) => b.coins - a.coins);
        
        // Garder seulement les 50 meilleurs
        scores = scores.slice(0, 50);
        
        // Sauvegarder localement
        saveLocalLeaderboard(scores);
        
        // Essayer de sauvegarder en ligne (si disponible)
        try {
            await saveLeaderboardOnline(scores);
        } catch (e) {
            console.log('Sauvegarde en ligne non disponible, utilisation du stockage local');
        }
        
        // Mettre à jour l'affichage
        displayLeaderboard(scores);
        
        // Message de confirmation
        const saveBtn = document.getElementById('saveScoreBtn');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = '✓ Enregistré !';
        saveBtn.style.background = '#4ade80';
        setTimeout(() => {
            saveBtn.textContent = originalText;
            saveBtn.style.background = '';
        }, 2000);
    } catch (error) {
        console.error('Erreur lors de la sauvegarde du score:', error);
        alert('Erreur lors de la sauvegarde du score');
    }
}

// Récupérer le classement local
function getLocalLeaderboard() {
    try {
        const stored = localStorage.getItem('slowcoinLeaderboard');
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

// Sauvegarder le classement local
function saveLocalLeaderboard(scores) {
    try {
        localStorage.setItem('slowcoinLeaderboard', JSON.stringify(scores));
    } catch (e) {
        console.error('Erreur lors de la sauvegarde locale:', e);
    }
}

// Sauvegarder le classement en ligne (utilise un service gratuit)
async function saveLeaderboardOnline(scores) {
    // Utilisation d'un service gratuit comme JSONBin.io
    // Pour l'instant, on utilise localStorage comme fallback
    // Vous pouvez remplacer cette fonction pour utiliser un vrai service API
    
    // Exemple avec JSONBin.io (nécessite une clé API)
    /*
    const response = await fetch(`${LEADERBOARD_API_URL}/${LEADERBOARD_BIN_ID}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': API_KEY
        },
        body: JSON.stringify({ scores: scores })
    });
    
    if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde en ligne');
    }
    */
    
    // Pour l'instant, on simule avec localStorage partagé
    // Dans un vrai projet, vous utiliseriez un backend
}

// Charger le classement
async function loadLeaderboard() {
    try {
        // Charger depuis le stockage local
        let scores = getLocalLeaderboard();
        
        // Essayer de charger depuis le serveur (si disponible)
        try {
            const onlineScores = await loadLeaderboardOnline();
            if (onlineScores && onlineScores.length > 0) {
                // Fusionner avec les scores locaux
                scores = mergeLeaderboards(scores, onlineScores);
                // Trier et garder les meilleurs
                scores.sort((a, b) => b.coins - a.coins);
                scores = scores.slice(0, 50);
            }
        } catch (e) {
            console.log('Chargement en ligne non disponible');
        }
        
        displayLeaderboard(scores);
        leaderboardData = scores;
    } catch (error) {
        console.error('Erreur lors du chargement du classement:', error);
        const leaderboardElement = document.getElementById('leaderboard');
        if (leaderboardElement) {
            leaderboardElement.innerHTML = '<div class="error">Erreur de chargement</div>';
        }
    }
}

// Charger le classement en ligne
async function loadLeaderboardOnline() {
    // Exemple avec JSONBin.io
    /*
    const response = await fetch(`${LEADERBOARD_API_URL}/${LEADERBOARD_BIN_ID}/latest`, {
        headers: {
            'X-Master-Key': API_KEY
        }
    });
    
    if (!response.ok) {
        throw new Error('Erreur lors du chargement');
    }
    
    const data = await response.json();
    return data.record.scores || [];
    */
    
    return [];
}

// Fusionner deux classements
function mergeLeaderboards(local, online) {
    const merged = [...local];
    
    online.forEach(onlineScore => {
        const existing = merged.find(s => s.name === onlineScore.name);
        if (!existing) {
            merged.push(onlineScore);
        } else if (onlineScore.coins > existing.coins) {
            const index = merged.indexOf(existing);
            merged[index] = onlineScore;
        }
    });
    
    return merged;
}

// Afficher le classement
function displayLeaderboard(scores) {
    const leaderboardElement = document.getElementById('leaderboard');
    if (!leaderboardElement) return;
    
    if (!scores || scores.length === 0) {
        leaderboardElement.innerHTML = '<div class="no-scores">Aucun score enregistré</div>';
        return;
    }
    
    // Trier par coins totaux
    scores.sort((a, b) => b.coins - a.coins);
    
    let html = '';
    scores.slice(0, 20).forEach((score, index) => {
        const isCurrentPlayer = currentUser && score.userId === currentUser.userId;
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
        const rank = index + 1;
        
        html += `
            <div class="leaderboard-item ${isCurrentPlayer ? 'current-player' : ''}">
                <div class="rank">${medal || rank}</div>
                <div class="player-name">${escapeHtml(score.name)}</div>
                <div class="player-score">${formatNumber(score.coins)}</div>
            </div>
        `;
    });
    
    leaderboardElement.innerHTML = html;
}

// Échapper le HTML pour éviter les injections
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

