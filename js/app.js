/**
 * Helplytics AI - Routing & Layout Lifecycle Manager
 */
document.addEventListener("DOMContentLoaded", () => {
    // Global Authentication Guard
    const path = window.location.pathname;
    const currentPage = path.split("/").pop();
    const currentUser = StorageEngine.getCurrentUser();

    const securePages = ['dashboard.html', 'create.html', 'feed.html', 'detail.html'];
    if (securePages.includes(currentPage) && !currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // Dynamic Navigation Header Injection
    const navContainer = document.getElementById('global-nav');
    if (navContainer) {
        navContainer.innerHTML = `
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div class="flex items-center space-x-3 cursor-pointer" onclick="window.location.href='index.html'">
                    <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">H</div>
                    <span class="font-bold text-xl tracking-tight text-white bg-clip-text">Helplytics<span class="text-indigo-400 font-medium text-xs ml-1 px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">AI</span></span>
                </div>
                <div class="flex items-center space-x-6">
                    ${currentUser ? `
                        <a href="dashboard.html" class="text-gray-300 hover:text-white text-sm font-medium transition">Dashboard</a>
                        <a href="feed.html" class="text-gray-300 hover:text-white text-sm font-medium transition">Explore Feed</a>
                        <div class="flex items-center space-x-3 pl-4 border-l border-gray-800">
                            <div class="text-right">
                                <p class="text-xs text-gray-400 font-medium">${currentUser.name}</p>
                                <p class="text-[10px] text-emerald-400 font-bold flex items-center justify-end">💎 ${currentUser.trustScore || 100}</p>
                            </div>
                            <button id="logout-btn" class="text-xs bg-gray-800 hover:bg-red-900/40 hover:text-red-400 text-gray-400 px-3 py-1.5 rounded-lg border border-gray-700/60 transition">Exit</button>
                        </div>
                    ` : `
                        <a href="login.html" class="text-gray-300 hover:text-white text-sm font-medium transition">Login</a>
                        <a href="login.html" class="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition shadow-lg shadow-indigo-600/20">Get Started</a>
                    `}
                </div>
            </div>
        `;

        if (currentUser) {
            document.getElementById('logout-btn').addEventListener('click', () => StorageEngine.logout());
        }
    }

    // Explicit Page Handlers Execution
    if (currentPage === 'login.html') initLoginPage();
    if (currentPage === 'dashboard.html') initDashboardPage();
    if (currentPage === 'create.html') initCreatePage();
    if (currentPage === 'feed.html') initFeedPage();
    if (currentPage === 'detail.html') initDetailPage();
});

/**
 * Toast Notification System (Bonus Feature)
 */
function showNotification(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-5 right-5 z-50 transform translate-y-0 opacity-100 transition-all duration-300 glass-card px-5 py-3.5 rounded-xl border flex items-center space-x-3 shadow-xl ${
        type === 'success' ? 'border-emerald-500/30 text-emerald-400' : 'border-indigo-500/30 text-indigo-400'
    }`;
    toast.innerHTML = `
        <div class="w-2 h-2 rounded-full ${type === 'success' ? 'bg-emerald-400' : 'bg-indigo-400'}"></div>
        <span class="text-sm font-medium text-gray-200">${message}</span>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate-y-2';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* Page Module Implementations */

function initLoginPage() {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('username').value.trim();
        const role = document.getElementById('user-role').value;

        if (!name) return;

        // Fetch user context if returning, or assign baseline properties
        const allUsers = StorageEngine.getAllUsers();
        const match = allUsers.find(u => u.name.toLowerCase() === name.toLowerCase());
        
        const userPayload = {
            name: name,
            role: role,
            trustScore: match ? match.trustScore : 100
        };

        StorageEngine.setCurrentUser(userPayload);
        window.location.href = 'dashboard.html';
    });
}

function initDashboardPage() {
    const user = StorageEngine.getCurrentUser();
    const requests = StorageEngine.getRequests();
    const usersList = StorageEngine.getAllUsers();

    document.getElementById('user-welcome').innerText = `Welcome back, ${user.name}`;
    document.getElementById('stat-total-req').innerText = requests.length;
    document.getElementById('stat-solved-req').innerText = requests.filter(r => r.status === 'solved').length;
    document.getElementById('user-trust-score').innerText = `💎 ${user.trustScore || 100}`;

    // Render Global Leaderboard (Bonus Feature)
    const sortedLeaderboard = usersList.sort((a, b) => b.trustScore - a.trustScore).slice(0, 5);
    const leaderboardContainer = document.getElementById('leaderboard-list');
    
    if (leaderboardContainer) {
        leaderboardContainer.innerHTML = sortedLeaderboard.map((u, i) => `
            <div class="flex items-center justify-between p-3 rounded-xl bg-gray-900/40 border border-gray-800/60">
                <div class="flex items-center space-x-3">
                    <span class="text-xs font-bold text-gray-500 w-4">#${i + 1}</span>
                    <div>
                        <p class="text-sm font-semibold text-gray-200">${u.name}</p>
                        <p class="text-[10px] text-gray-400">${u.role}</p>
                    </div>
                </div>
                <span class="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-lg border border-indigo-500/20">💎 ${u.trustScore}</span>
            </div>
        `).join('');
    }
}

function initCreatePage() {
    const titleInput = document.getElementById('req-title');
    const descInput = document.getElementById('req-desc');
    const aiTagContainer = document.getElementById('ai-tags-preview');
    const aiCatBadge = document.getElementById('ai-category-badge');
    const form = document.getElementById('create-request-form');

    function runAIPredictions() {
        const title = titleInput.value;
        const desc = descInput.value;

        if (title.length > 3 || desc.length > 5) {
            const tags = AIEngine.suggestTags(title, desc);
            const category = AIEngine.detectCategory(desc);

            aiTagContainer.innerHTML = tags.map(t => `<span class="bg-indigo-500/10 text-indigo-300 text-xs font-semibold px-2.5 py-1 rounded-lg border border-indigo-500/20 animate-pulse">${t}</span>`).join('');
            aiCatBadge.innerText = category;
            aiCatBadge.parentElement.classList.remove('hidden');
        } else {
            aiTagContainer.innerHTML = `<span class="text-xs text-gray-500 italic">Awaiting text entry...</span>`;
            aiCatBadge.parentElement.classList.add('hidden');
        }
    }

    titleInput.addEventListener('input', runAIPredictions);
    descInput.addEventListener('input', runAIPredictions);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!titleInput.value.trim() || !descInput.value.trim()) return;

        const finalTags = AIEngine.suggestTags(titleInput.value, descInput.value);
        const finalCategory = AIEngine.detectCategory(descInput.value);

        const newRequest = {
            id: Date.now(),
            title: titleInput.value.trim(),
            description: descInput.value.trim(),
            tags: finalTags,
            category: finalCategory,
            status: "open",
            creator: StorageEngine.getCurrentUser().name
        };

        StorageEngine.saveRequest(newRequest);
        showNotification("Support Ticket Synthesized via AI!");
        setTimeout(() => window.location.href = 'feed.html', 1000);
    });
}

function initFeedPage() {
    const searchInput = document.getElementById('feed-search');
    const container = document.getElementById('feed-container');
    const requests = StorageEngine.getRequests();

    function renderFeed(filterText = "") {
        const filtered = requests.filter(r => 
            r.title.toLowerCase().includes(filterText.toLowerCase()) ||
            r.description.toLowerCase().includes(filterText.toLowerCase()) ||
            r.category.toLowerCase().includes(filterText.toLowerCase())
        );

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-12 glass-card rounded-2xl border border-gray-800">
                    <p class="text-gray-400 font-medium">No engineering requests match your parameters.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = filtered.map(r => `
            <div class="glass-card rounded-2xl p-6 border border-gray-800 hover:border-gray-700 transition event-card cursor-pointer flex flex-col justify-between" onclick="window.location.href='detail.html?id=${r.id}'">
                <div>
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-md border border-indigo-500/20">${r.category}</span>
                        <span class="w-2 h-2 rounded-full ${r.status === 'open' ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-gray-600'}"></span>
                    </div>
                    <h3 class="text-lg font-bold text-white mb-2 line-clamp-1">${r.title}</h3>
                    <p class="text-sm text-gray-400 mb-4 line-clamp-2">${r.description}</p>
                </div>
                <div>
                    <div class="flex flex-wrap gap-1.5 mb-4">
                        ${r.tags.map(t => `<span class="bg-gray-800/80 text-gray-300 text-xs px-2 py-0.5 rounded-md border border-gray-700/50">${t}</span>`).join('')}
                    </div>
                    <div class="pt-3 border-t border-gray-800/60 flex items-center justify-between text-xs text-gray-500">
                        <span>By: ${r.creator || 'Anonymous'}</span>
                        <span class="font-medium text-indigo-400 flex items-center hover:underline">View Spec →</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    searchInput.addEventListener('input', (e) => renderFeed(e.target.value));
    renderFeed(); // initial paint
}

function initDetailPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const requestId = urlParams.get('id');
    const req = StorageEngine.getRequestById(requestId);
    const user = StorageEngine.getCurrentUser();

    if (!req) {
        document.getElementById('detail-workspace').innerHTML = `<h1 class="text-xl text-center text-white font-medium">Resource Payload Matrix Not Found.</h1>`;
        return;
    }

    // Populate interface elements
    document.getElementById('det-category').innerText = req.category;
    document.getElementById('det-title').innerText = req.title;
    document.getElementById('det-desc').innerText = req.description;
    document.getElementById('det-creator').innerText = req.creator || 'Anonymous';
    
    // Status visualizer
    const statusDot = document.getElementById('det-status-dot');
    const statusText = document.getElementById('det-status-text');
    statusDot.className = `w-2\.5 h-2\.5 rounded-full ${req.status === 'open' ? 'bg-emerald-400 shadow-lg shadow-emerald-400/50' : 'bg-gray-500'}`;
    statusText.innerText = req.status.toUpperCase();

    // AI Summary Generation execution
    document.getElementById('det-ai-summary').innerText = `"${AIEngine.generateSummary(req.description)}"`;

    // Render tags
    document.getElementById('det-tags').innerHTML = req.tags.map(t => `<span class="bg-gray-800 text-gray-300 text-xs px-3 py-1 rounded-lg border border-gray-700/60 font-medium">${t}</span>`).join('');

    // Contextual Action Interfaces
    const primaryBtn = document.getElementById('btn-action-primary');
    const resolveBtn = document.getElementById('btn-action-resolve');

    if (req.status === 'solved') {
        primaryBtn.disabled = true;
        primaryBtn.className = "w-full bg-gray-800 text-gray-500 text-sm font-medium py-3 rounded-xl border border-gray-700 cursor-not-allowed text-center";
        primaryBtn.innerText = "Ticket Resolved";
        resolveBtn.classList.add('hidden');
    } else {
        // Ticket Open: Configure Action Event listeners
        primaryBtn.addEventListener('click', () => {
            if (user.name === req.creator) {
                showNotification("You cannot bid on your own issue ticket.", "error");
                return;
            }
            // Trust score allocation algorithm for helper
            StorageEngine.updateUserScore(user.name, 25);
            showNotification("Co-working intent registered! Trust Score tracking updated (+25)");
        });

        resolveBtn.addEventListener('click', () => {
            StorageEngine.updateRequestStatus(req.id, 'solved');
            // Allocation reward for creator completing the feedback loop
            StorageEngine.updateUserScore(req.creator, 15);
            showNotification("Status committed to ledger. Creator awarded +15 score.");
            setTimeout(() => window.location.reload(), 1200);
        });
    }
}