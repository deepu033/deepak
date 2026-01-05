// Authentication System
const Auth = {
    // Initialize default users
    initUsers: () => {
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: 1,
                    name: 'Admin User',
                    email: 'admin@eventhub.com',
                    username: 'admin',
                    password: 'admin123', // In production, this should be hashed
                    role: 'admin',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    name: 'Event Organizer',
                    email: 'organizer@eventhub.com',
                    username: 'organizer',
                    password: 'organizer123',
                    role: 'organizer',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }
    },

    // Get all users
    getUsers: () => {
        return JSON.parse(localStorage.getItem('users') || '[]');
    },

    // Save users
    saveUsers: (users) => {
        localStorage.setItem('users', JSON.stringify(users));
    },

    // Register new user
    register: (userData) => {
        const users = Auth.getUsers();
        const existingUser = users.find(u => 
            u.username === userData.username || u.email === userData.email
        );

        if (existingUser) {
            return { success: false, message: 'Username or email already exists' };
        }

        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            ...userData,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        Auth.saveUsers(users);
        return { success: true, message: 'Registration successful!' };
    },

    // Login
    login: (username, password) => {
        const users = Auth.getUsers();
        const user = users.find(u => 
            (u.username === username || u.email === username) && u.password === password
        );

        if (user) {
            const session = {
                userId: user.id,
                username: user.username,
                name: user.name,
                email: user.email,
                role: user.role,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('currentUser', JSON.stringify(session));
            return { success: true, user: session };
        }

        return { success: false, message: 'Invalid username or password' };
    },

    // Logout
    logout: () => {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberMe');
        // Show login form on the same page instead of redirecting
        if (typeof showLogin === 'function') {
            showLogin();
        }
    },

    // Get current user
    getCurrentUser: () => {
        const userStr = localStorage.getItem('currentUser');
        return userStr ? JSON.parse(userStr) : null;
    },

    // Check if user is logged in
    isAuthenticated: () => {
        return Auth.getCurrentUser() !== null;
    },

    // Require authentication (redirect if not logged in)
    requireAuth: () => {
        // No longer redirect, let the index.html handle the display logic
        return Auth.isAuthenticated();
    }
};

// Initialize users on load
Auth.initUsers();

// Handle login form submission
const handleLogin = (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const errorDiv = document.getElementById('loginError');

    errorDiv.textContent = '';
    errorDiv.style.display = 'none';

    const result = Auth.login(username, password);

    if (result.success) {
        if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
        }
        // Show dashboard instead of redirecting
        if (typeof showDashboard === 'function') {
            showDashboard();
        }
    } else {
        errorDiv.textContent = result.message;
        errorDiv.style.display = 'block';
    }
};

// Handle register form submission
const handleRegister = (e) => {
    e.preventDefault();
    const errorDiv = document.getElementById('registerError');
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';

    const userData = {
        name: document.getElementById('regName').value,
        email: document.getElementById('regEmail').value,
        username: document.getElementById('regUsername').value,
        password: document.getElementById('regPassword').value,
        role: document.getElementById('regRole').value
    };

    const result = Auth.register(userData);

    if (result.success) {
        alert('Registration successful! Please login with your credentials.');
        closeModal('registerModal');
        document.getElementById('registerForm').reset();
    } else {
        errorDiv.textContent = result.message;
        errorDiv.style.display = 'block';
    }
};

// Show register modal
const showRegister = () => {
    openModal('registerModal');
};

// Make functions globally available
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.showRegister = showRegister;
