// Initialize profile settings when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeProfileSettings();
    loadProfileData();
});

// Initialize profile settings form and event listeners
function initializeProfileSettings() {
    const profileSettingsForm = document.getElementById('profileSettingsForm');
    const profileImageInput = document.getElementById('profileImageInput');
    const profileImagePreview = document.getElementById('profileImagePreview');
    const cancelProfileSettings = document.getElementById('cancelProfileSettings');
    const closeProfileSettingsBtn = document.getElementById('closeProfileSettingsModal');
    const profileSettingsModal = document.getElementById('profileSettingsModal');

    // Handle profile form submission
    if (profileSettingsForm) {
        profileSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProfileSettings();
        });
    }

        // Handle profile image change
    if (profileImageInput) {
        profileImageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                // Validate file type
                if (!file.type.match('image.*')) {
                    alert('Please select a valid image file (JPEG, PNG, etc.)');
                    return;
                }
                
                // Validate file size (max 2MB)
                if (file.size > 2 * 1024 * 1024) {
                    alert('Image size should be less than 2MB');
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = function(event) {
                    const imageData = event.target.result;
                    
                    // Update profile image preview
                    profileImagePreview.src = imageData;
                    
                    // Update all profile images on the page
                    updateAllProfileImages(imageData);
                    
                    // Save the image to user data (as base64)
                    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                    currentUser.profileImage = imageData;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    
                    // Also update in users array for consistency
                    const users = JSON.parse(localStorage.getItem('users') || '[]');
                    const userIndex = users.findIndex(u => u.email === currentUser.email);
                    if (userIndex !== -1) {
                        users[userIndex].profileImage = imageData;
                        localStorage.setItem('users', JSON.stringify(users));
                    }
                    
                    // Show success message
                    showToast('Profile image updated successfully!', 'success');
                };
                reader.onerror = function() {
                    showToast('Error reading the image file', 'error');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Close modal buttons
    const closeModal = () => {
        profileSettingsModal.classList.add('hidden');
    };

    if (cancelProfileSettings) {
        cancelProfileSettings.addEventListener('click', closeModal);
    }
    
    if (closeProfileSettingsBtn) {
        closeProfileSettingsBtn.addEventListener('click', closeModal);
    }
}

// Update all profile images on the page
function updateAllProfileImages(imageSrc) {
    // Update header profile image
    const headerProfileImages = document.querySelectorAll('#profileImage, .profile-image');
    headerProfileImages.forEach(img => {
        img.src = imageSrc;
    });
    
    // Update any other profile images in the page
    const allProfileImages = document.querySelectorAll('img[data-profile-image="true"]');
    allProfileImages.forEach(img => {
        img.src = imageSrc;
    });
}

// Show toast notification
function showToast(message, type = 'success') {
    // You can implement a toast notification system here
    // For now, we'll use a simple alert
    alert(message);
}

// Load current user data into profile settings form
function loadProfileData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser) return;

    // Update form fields
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const profileImagePreview = document.getElementById('profileImagePreview');

    if (fullNameInput) {
        const firstName = currentUser.firstName || currentUser.first_name || '';
        const lastName = currentUser.lastName || currentUser.last_name || '';
        fullNameInput.value = `${firstName} ${lastName}`.trim();
    }

    if (emailInput) {
        emailInput.value = currentUser.email || '';
    }

    // Set profile image
    if (currentUser.profileImage) {
        if (profileImagePreview) profileImagePreview.src = currentUser.profileImage;
        updateAllProfileImages(currentUser.profileImage);
    } else {
        // Generate initials avatar if no image is set
        const firstName = currentUser.firstName || currentUser.first_name || '';
        const lastName = currentUser.lastName || currentUser.last_name || '';
        const fullName = `${firstName} ${lastName}`.trim() || 'User';
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=4e73df&color=fff`;
        
        if (profileImagePreview) profileImagePreview.src = avatarUrl;
        updateAllProfileImages(avatarUrl);
    }
}

// Save profile settings
function saveProfileSettings() {
    const fullNameInput = document.getElementById('fullName');
    if (!fullNameInput) return;

    const fullName = fullNameInput.value.trim();
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Update user data
    const updatedData = {
        firstName: firstName,
        lastName: lastName,
        first_name: firstName, // Keep both formats for compatibility
        last_name: lastName   // Keep both formats for compatibility
    };

    // Update profile
    const updatedUser = window.updateUserProfile(updatedData);
    
    // Close the modal
    const profileSettingsModal = document.getElementById('profileSettingsModal');
    if (profileSettingsModal) {
        profileSettingsModal.classList.add('hidden');
    }

    // Show success message
    alert('Profile updated successfully!');
}

// Make functions available globally
window.loadProfileData = loadProfileData;
