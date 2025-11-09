// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    checkAuthStatus();
    
    // Initialize form event listeners
    initAuthForms();
    
    // Toggle password visibility
    initPasswordToggles();
    
    // Switch between login and register tabs
    initTabSwitchers();
});

// Check authentication status and redirect if needed
function checkAuthStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentPage = window.location.pathname.split('/').pop();
    
    // If user is logged in and on index.html, redirect to voting.html
    if (isLoggedIn === 'true' && (currentPage === 'index.html' || currentPage === '')) {
        window.location.href = 'voting.html';
    }
    // If user is not logged in and on a protected page, redirect to index.html
    else if (isLoggedIn !== 'true' && currentPage !== 'index.html' && currentPage !== '') {
        window.location.href = 'index.html';
    }
}

// Initialize form submission handlers
function initAuthForms() {
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form submission
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// Handle login form submission
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const alertDiv = document.getElementById('loginAlert');
    
    // Basic validation
    if (!email || !password) {
        showAlert(alertDiv, 'Please fill in all fields', 'danger');
        return;
    }
    
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Login successful
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
        
        // Show success message and redirect
        showAlert(alertDiv, 'Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'voting.html';
        }, 1500);
    } else {
        // Login failed
        showAlert(alertDiv, 'Invalid email or password', 'danger');
    }
}

// Handle registration form submission
function handleRegister(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const termsChecked = document.getElementById('terms').checked;
    const alertDiv = document.getElementById('registerAlert');
    
    // Validation
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
        showAlert(alertDiv, 'Please fill in all fields', 'danger');
        return;
    }
    
    if (password !== confirmPassword) {
        showAlert(alertDiv, 'Passwords do not match', 'danger');
        return;
    }
    
    if (password.length < 6) {
        showAlert(alertDiv, 'Password must be at least 6 characters long', 'danger');
        return;
    }
    
    if (!termsChecked) {
        showAlert(alertDiv, 'You must accept the terms and conditions', 'danger');
        return;
    }
    
    // Check if email already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const emailExists = users.some(user => user.email === email);
    
    if (emailExists) {
        showAlert(alertDiv, 'Email already registered', 'danger');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        firstName,
        lastName,
        email,
        password, // In a real app, you should hash the password
        createdAt: new Date().toISOString()
    };
    
    // Save user to localStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Show success message and switch to login tab
    showAlert(alertDiv, 'Registration successful! You can now log in.', 'success');
    
    // Switch to login tab after a short delay
    setTimeout(() => {
        const loginTab = document.getElementById('login-tab');
        if (loginTab) {
            const tab = new bootstrap.Tab(loginTab);
            tab.show();
            
            // Clear register form
            document.getElementById('registerForm').reset();
        }
    }, 1500);
}

// Initialize password visibility toggles
function initPasswordToggles() {
    const toggleButtons = document.querySelectorAll('.toggle-password');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.previousElementSibling;
            const icon = this.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

// Initialize tab switchers between login and register
function initTabSwitchers() {
    // Show register form when clicking "Register" link
    const showRegister = document.getElementById('showRegister');
    if (showRegister) {
        showRegister.addEventListener('click', function(e) {
            e.preventDefault();
            const registerTab = document.getElementById('register-tab');
            if (registerTab) {
                const tab = new bootstrap.Tab(registerTab);
                tab.show();
            }
        });
    }
    
    // Show login form when clicking "Login" link
    const showLogin = document.getElementById('showLogin');
    if (showLogin) {
        showLogin.addEventListener('click', function(e) {
            e.preventDefault();
            const loginTab = document.getElementById('login-tab');
            if (loginTab) {
                const tab = new bootstrap.Tab(loginTab);
                tab.show();
            }
        });
    }
}

// Show alert message
function showAlert(element, message, type) {
    if (!element) return;
    
    element.textContent = message;
    element.className = `alert alert-${type}`;
    element.classList.remove('d-none');
    
    // Auto-hide alert after 5 seconds
    setTimeout(() => {
        element.classList.add('d-none');
    }, 5000);
}

// Logout function (can be called from other pages)
function logout() {
    localStorage.removeItem('currentUser');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = 'index.html';
}

// Make logout function available globally
window.logout = logout;


// Flask API //

// js/auth.js - Full Authentication Logic with Flask API Integration

const API_BASE_URL = 'http://127.0.0.1:5000'; // Change if your backend runs on different host/port

// DOM Elements
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginAlert = document.getElementById('loginAlert');
const registerAlert = document.getElementById('registerAlert');
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');

// Utility: Show Alert
function showAlert(alertElement, message, type = 'danger') {
    if (!alertElement) return;
    alertElement.textContent = message;
    alertElement.className = `alert alert-${type} alert-dismissible fade show`;
    alertElement.classList.remove('d-none');

    setTimeout(() => {
        alertElement.classList.add('d-none');
    }, 5000);
}

// Utility: Hide Alert
function hideAlert(alertElement) {
    if (alertElement) alertElement.classList.add('d-none');
}

// Toggle Password Visibility
document.querySelectorAll('.toggle-password').forEach(button => {
    button.addEventListener('click', function () {
        const input = this.closest('.input-group').querySelector('input');
        const icon = this.querySelector('i');
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.replace('fa-eye', 'fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.replace('fa-eye-slash', 'fa-eye');
        }
    });
});

// Switch to Register Tab
showRegister?.addEventListener('click', (e) => {
    e.preventDefault();
    const registerTab = new bootstrap.Tab(document.getElementById('register-tab'));
    registerTab.show();
    hideAlert(loginAlert);
});

// Switch to Login Tab
showLogin?.addEventListener('click', (e) => {
    e.preventDefault();
    const loginTab = new bootstrap.Tab(document.getElementById('login-tab'));
    loginTab.show();
    hideAlert(registerAlert);
});

// ====================
// REGISTER USER
// ====================
registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(registerAlert);

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms').checked;

    // Client-side validation
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
        return showAlert(registerAlert, 'All fields are required.', 'danger');
    }
    if (password !== confirmPassword) {
        return showAlert(registerAlert, 'Passwords do not match.', 'danger');
    }
    if (password.length < 6) {
        return showAlert(registerAlert, 'Password must be at least 6 characters.', 'danger');
    }
    if (!terms) {
        return showAlert(registerAlert, 'You must agree to the terms.', 'danger');
    }

    try {
        const response = await axios.post(`${API_BASE_URL}/api/register`, {
            first_name: firstName,
            last_name: lastName,
            email: email,
            password: password
        });

        showAlert(registerAlert, response.data.message || 'Registered successfully!', 'success');

        // Auto-switch to login after 1.5s
        setTimeout(() => {
            const loginTab = new bootstrap.Tab(document.getElementById('login-tab'));
            loginTab.show();

            // Pre-fill login form
            document.getElementById('loginEmail').value = email;
            document.getElementById('loginPassword').focus();

            // Reset register form
            registerForm.reset();
            hideAlert(registerAlert);
        }, 1500);

    } catch (error) {
        const msg = error.response?.data?.error || 'Registration failed. Try again.';
        showAlert(registerAlert, msg, 'danger');
    }
});

// ====================
// LOGIN USER
// ====================
loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(loginAlert);

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        return showAlert(loginAlert, 'Please enter email and password.', 'danger');
    }

    try {
        const response = await axios.post(`${API_BASE_URL}/api/login`, {
            email: email,
            password: password
        });

        const user = response.data.user;
        showAlert(loginAlert, `Welcome, ${user.first_name}!`, 'success');

        // Save user session
        localStorage.setItem('currentUser', JSON.stringify({
            user_id: user.user_id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            logged_in: true,
            login_time: new Date().toISOString()
        }));

        // Redirect after delay
        setTimeout(() => {
            window.location.href = 'voting.html'; // Change to your dashboard/voting page
        }, 1000);

    } catch (error) {
        const msg = error.response?.data?.error || 'Invalid email or password.';
        showAlert(loginAlert, msg, 'danger');
    }
});

// ====================
// CHECK LOGIN STATUS ON PAGE LOAD
// ====================
document.addEventListener('DOMContentLoaded', () => {
    const currentUser = localStorage.getItem('currentUser');
    const isOnIndex = window.location.pathname.includes('index.html') || window.location.pathname === '/';

    if (currentUser && isOnIndex) {
        // Optional: Redirect logged-in users away from login page
        // window.location.href = 'voting.html';
    }

    // Initialize Bootstrap tooltips
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(el => new bootstrap.Tooltip(el));
});