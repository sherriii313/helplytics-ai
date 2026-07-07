/**
 * Helplytics AI - LocalStorage State Controller
 */
const StorageEngine = {
    // Initialize Default Data Structures if empty
    init() {
        if (!localStorage.getItem('helplytics_requests')) {
            localStorage.setItem('helplytics_requests', JSON.stringify([]));
        }
        if (!localStorage.getItem('helplytics_users')) {
            // Seed sample leaderboard data
            const dummyLeaderboard = [
                { name: "Alex Rivera", role: "Both", trustScore: 450 },
                { name: "Sarah Chen", role: "Can Help", trustScore: 380 },
                { name: "Marcus Vance", role: "Can Help", trustScore: 290 }
            ];
            localStorage.setItem('helplytics_users', JSON.stringify(dummyLeaderboard));
        }
    },

    // User Operations
    setCurrentUser(user) {
        localStorage.setItem('helplytics_current_user', JSON.stringify(user));
        // Also add or update in leaderboard system
        let users = this.getAllUsers();
        if (!users.some(u => u.name.toLowerCase() === user.name.toLowerCase())) {
            users.push({ name: user.name, role: user.role, trustScore: 100 }); // Base starting score
            localStorage.setItem('helplytics_users', JSON.stringify(users));
        }
    },

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('helplytics_current_user')) || null;
    },

    logout() {
        localStorage.removeItem('helplytics_current_user');
        window.location.href = 'index.html';
    },

    getAllUsers() {
        return JSON.parse(localStorage.getItem('helplytics_users')) || [];
    },

    updateUserScore(name, points) {
        let users = this.getAllUsers();
        users = users.map(u => {
            if (u.name.toLowerCase() === name.toLowerCase()) {
                u.trustScore = (u.trustScore || 100) + points;
            }
            return u;
        });
        localStorage.setItem('helplytics_users', JSON.stringify(users));
        
        // Sync current session if applicable
        let current = this.getCurrentUser();
        if (current && current.name.toLowerCase() === name.toLowerCase()) {
            current.trustScore = (current.trustScore || 100) + points;
            localStorage.setItem('helplytics_current_user', JSON.stringify(current));
        }
    },

    // Request Operations
    getRequests() {
        return JSON.parse(localStorage.getItem('helplytics_requests')) || [];
    },

    saveRequest(request) {
        const requests = this.getRequests();
        requests.unshift(request); // Newest requests first
        localStorage.setItem('helplytics_requests', JSON.stringify(requests));
    },

    getRequestById(id) {
        return this.getRequests().find(req => req.id === parseInt(id));
    },

    updateRequestStatus(id, status) {
        let requests = this.getRequests();
        requests = requests.map(req => {
            if (req.id === parseInt(id)) {
                req.status = status;
            }
            return req;
        });
        localStorage.setItem('helplytics_requests', JSON.stringify(requests));
    }
};

// Auto initialize on script load
StorageEngine.init();