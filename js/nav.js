// Check authentication status on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    setupNavigation();
    setupLogout();
});

// Check if user is logged in and update UI accordingly
function checkAuthStatus() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const currentPage = window.location.pathname.split('/').pop();
    const isIndexPage = currentPage === 'index.html' || currentPage === '';
    
    // If user is not logged in and not on index page, redirect to login
    if (!currentUser && !isIndexPage) {
        window.location.href = 'index.html';
        return;
    }
    
    // If user is logged in and on index page, redirect to voting
    if (currentUser && isIndexPage) {
        window.location.href = 'voting.html';
        return;
    }
    
    // Update UI if user is logged in
    if (currentUser) {
        updateUserUI(currentUser);
    }
}

// Update UI with current user info
function updateUserUI(user) {
    // Update profile dropdown
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const profileInitials = document.getElementById('profileInitials');
    const userNameElement = document.getElementById('userName');
    const userEmailElement = document.getElementById('userEmail');
    const userRoleElement = document.getElementById('userRole');
    const profileImage = document.getElementById('profileImage');
    
    // Format full name
    const fullName = `${user.firstName || user.first_name || ''} ${user.lastName || user.last_name || ''}`.trim();
    
    // Update header elements
    if (userNameElement) userNameElement.textContent = fullName || 'User';
    if (profileName) profileName.textContent = fullName || 'User';
    if (profileEmail) profileEmail.textContent = user.email || '';
    if (userEmailElement) userEmailElement.textContent = user.email || '';
    if (userRoleElement) userRoleElement.textContent = 'User';
    
    // Update profile image with initials
    if (profileImage && !profileImage.src.includes('ui-avatars.com')) {
        const firstName = user.firstName || user.first_name || '';
        const lastName = user.lastName || user.last_name || '';
        const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || 'U';
        profileImage.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || 'User')}&background=4e73df&color=fff`;
    }
    
    // Update profile initials in dropdown
    if (profileInitials) {
        const firstName = user.firstName || user.first_name || '';
        const lastName = user.lastName || user.last_name || '';
        const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || 'U';
        profileInitials.textContent = initials;
    }
    
    // Save updated user data to localStorage
    localStorage.setItem('currentUser', JSON.stringify(user));
}

// Setup navigation links
function setupNavigation() {
    // Home link
    const homeLinks = document.querySelectorAll('a[href*="voting.html"]');
    homeLinks.forEach(link => {
        link.href = 'voting.html';
        link.addEventListener('click', (e) => {
            if (!isLoggedIn()) {
                e.preventDefault();
                window.location.href = 'index.html';
            }
        });
    });
    
    // Results link
    const resultsLinks = document.querySelectorAll('a[href*="results.html"]');
    resultsLinks.forEach(link => {
        link.href = 'results.html';
        link.addEventListener('click', (e) => {
            if (!isLoggedIn()) {
                e.preventDefault();
                window.location.href = 'index.html';
            }
        });
    });
    
    // Graph link
    const graphLinks = document.querySelectorAll('a[href*="graph.html"]');
    graphLinks.forEach(link => {
        link.href = 'graph.html';
        link.addEventListener('click', (e) => {
            if (!isLoggedIn()) {
                e.preventDefault();
                window.location.href = 'index.html';
            }
        });
    });
}

// Setup logout functionality
function setupLogout() {
    const logoutButtons = document.querySelectorAll('#logoutBtn');
    logoutButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    });
}

// Check if user is logged in
function isLoggedIn() {
    return !!localStorage.getItem('currentUser');
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Function to update user profile
function updateUserProfile(updatedData) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Update current user data
    const updatedUser = { ...currentUser, ...updatedData };
    
    // Update in users array
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...updatedData };
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Update current user in localStorage
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    // Update UI
    updateUserUI(updatedUser);
    
    return updatedUser;
}

// Make functions available globally
window.logout = logout;
window.isLoggedIn = isLoggedIn;
window.updateUserProfile = updateUserProfile;
