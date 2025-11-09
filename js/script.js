// Track which cards have been voted on
const votedCards = new Set(JSON.parse(localStorage.getItem('votedCards')) || []);

// Sample data - in a real app, this would come from an API
let users = [
    {
        id: 1,
        name: 'John Doe',
        age: 28,
        gender: 'Male',
        image: 'https://randomuser.me/api/portraits/men/1.jpg',
        votes: 15,
        imageData: null
    },
    {
        id: 2,
        name: 'Jane Smith',
        age: 32,
        gender: 'Female',
        image: 'https://randomuser.me/api/portraits/women/1.jpg',
        votes: 23,
        imageData: null
    },
    {
        id: 3,
        name: 'Alex Johnson',
        age: 25,
        gender: 'Other',
        image: 'https://randomuser.me/api/portraits/lego/1.jpg',
        votes: 8,
        imageData: null
    }
];

// Sort users by votes in descending order
users.sort((a, b) => b.votes - a.votes);

// DOM Elements
const cardView = document.getElementById('cardView');
const tableView = document.getElementById('tableView');
const tableBody = document.getElementById('tableBody');
const cardViewBtn = document.getElementById('cardViewBtn');
const tableViewBtn = document.getElementById('tableViewBtn');
const addNewBtn = document.getElementById('addNewBtn');
const showResultsBtn = document.getElementById('showResultsBtn');
const resultsModal = document.getElementById('resultsModal');
const closeResultsModal = document.getElementById('closeResultsModal');
const closeResultsBtn = document.getElementById('closeResultsBtn');
const resultsBody = document.getElementById('resultsBody');
const totalVotesEl = document.getElementById('totalVotes');
const mostVotedEl = document.getElementById('mostVoted');
const mostVotedVotesEl = document.getElementById('mostVotedVotes');
const participationEl = document.getElementById('participation');
const participationBar = document.getElementById('participationBar');
const activeVotersEl = document.getElementById('activeVoters');
const votersChangeEl = document.getElementById('votersChange');
const votesChangeEl = document.getElementById('votesChange');
const leaderboardEl = document.getElementById('leaderboard');
const lastUpdatedEl = document.getElementById('lastUpdated');
const userModal = document.getElementById('userModal');
const imageModal = document.getElementById('imageModal');
const userForm = document.getElementById('userForm');
const closeModal = document.getElementById('closeModal');
const closeImageModal = document.getElementById('closeImageModal');
const cancelBtn = document.getElementById('cancelBtn');
const cancelImageBtn = document.getElementById('cancelImageBtn');
const saveImageBtn = document.getElementById('saveImageBtn');
const newImageInput = document.getElementById('newImage');
let currentUserId = null;
let currentImageChangeId = null;

// Helper function to show error messages
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-md shadow-lg';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 3000);
}

// Helper function to show success messages
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Initialize charts
function initCharts() {
    // Destroy existing charts if they exist
    if (genderChart) genderChart.destroy();
    if (ageChart) ageChart.destroy();
    
    // Process data for charts
    const genderData = processGenderData();
    const ageData = processAgeData();
    
    // Get chart contexts
    const genderCtx = document.getElementById('genderChart')?.getContext('2d');
    const ageCtx = document.getElementById('ageChart')?.getContext('2d');
    
    // Create charts if elements exist
    if (genderCtx) {
        genderChart = new Chart(genderCtx, {
            type: 'doughnut',
            data: {
                labels: genderData.labels,
                datasets: [{
                    data: genderData.data,
                    backgroundColor: [
                        'rgba(54, 162, 235, 0.7)',
                        'rgba(255, 99, 132, 0.7)',
                        'rgba(255, 206, 86, 0.7)'
                    ],
                    borderColor: [
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 99, 132, 1)',
                        'rgba(255, 206, 86, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            boxWidth: 12,
                            padding: 15
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }
    
    if (ageCtx) {
        ageChart = new Chart(ageCtx, {
            type: 'bar',
            data: {
                labels: ageData.labels,
                datasets: [{
                    label: 'Voters',
                    data: ageData.data,
                    backgroundColor: 'rgba(75, 192, 192, 0.7)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
}

// Process gender data for chart
function processGenderData() {
    const genderCount = {
        'Male': 0,
        'Female': 0,
        'Other': 0
    };
    
    users.forEach(user => {
        genderCount[user.gender] = (genderCount[user.gender] || 0) + 1;
    });
    
    return {
        labels: Object.keys(genderCount),
        data: Object.values(genderCount)
    };
}

// Process age data for chart
function processAgeData() {
    // Define age groups
    const ageGroups = [
        { label: 'Under 18', min: 0, max: 17 },
        { label: '18-25', min: 18, max: 25 },
        { label: '26-35', min: 26, max: 35 },
        { label: '36-50', min: 36, max: 50 },
        { label: '51-65', min: 51, max: 65 },
        { label: '66+', min: 66, max: 120 }
    ];
    
    // Initialize counts
    const ageCount = ageGroups.reduce((acc, group) => {
        acc[group.label] = 0;
        return acc;
    }, {});
    
    // Count users in each age group
    users.forEach(user => {
        const age = parseInt(user.age);
        const group = ageGroups.find(g => age >= g.min && age <= g.max);
        if (group) {
            ageCount[group.label]++;
        }
    });
    
    return {
        labels: Object.keys(ageCount),
        data: Object.values(ageCount)
    };
}

// Initialize charts
let genderChart, ageChart;

// Function to clean and validate users array
function cleanUsersData(users) {
    if (!Array.isArray(users)) return [];
    
    return users.filter(user => {
        // Remove any null/undefined items
        if (!user) return false;
        
        // Ensure required fields exist
        const hasRequiredFields = 
            user.id !== undefined && 
            user.name !== undefined && 
            user.age !== undefined &&
            user.gender !== undefined;
            
        // If missing required fields, log it for debugging
        if (!hasRequiredFields) {
            console.warn('Removing invalid user:', user);
            return false;
        }
        
        // Ensure votes is a number
        user.votes = parseInt(user.votes) || 0;
        
        // Set default image if not exists
        if (!user.image && !user.imageData) {
            user.image = 'https://via.placeholder.com/150';
        }
        
        return true;
    });
}

// Initialize the application
function initApp() {
    try {
        // Load users from localStorage if available
        const savedUsers = localStorage.getItem('users');
        if (savedUsers) {
            try {
                const parsedUsers = JSON.parse(savedUsers);
                users = cleanUsersData(parsedUsers);
                // Save cleaned data back to localStorage
                localStorage.setItem('users', JSON.stringify(users));
            } catch (e) {
                console.error('Error parsing users from localStorage:', e);
                // If error parsing, use sample data
                saveUsersToLocalStorage();
            }
        } else {
            // Initialize with sample data if no users exist
            saveUsersToLocalStorage();
        }
        
        // Load voted cards
        const savedVotes = localStorage.getItem('votedCards');
        if (savedVotes) {
            try {
                const votes = JSON.parse(savedVotes);
                if (Array.isArray(votes)) {
                    votes.forEach(id => votedCards.add(id));
                }
            } catch (e) {
                console.error('Error parsing votedCards:', e);
                votedCards.clear();
            }
        }
        
        renderCards();
        renderTable();
        setupEventListeners();
        
        // Only initialize charts if on results page
        if (document.getElementById('resultsChart')) {
            initCharts();
        }
        
    } catch (error) {
        console.error('Error initializing app:', error);
        showError('Error loading application data. Please refresh the page.');
    }
}

// Helper function to save current users to localStorage
function saveUsersToLocalStorage() {
    localStorage.setItem('users', JSON.stringify(users));
}

// Event Listeners
document.addEventListener('DOMContentLoaded', initApp);

function setupEventListeners() {
    // Toggle between card and table views
    if (cardViewBtn && tableViewBtn) {
        cardViewBtn.addEventListener('click', () => {
            cardView.classList.remove('hidden');
            tableView.classList.add('hidden');
            cardViewBtn.classList.remove('bg-gray-200', 'text-gray-700');
            cardViewBtn.classList.add('bg-blue-500', 'text-white');
            tableViewBtn.classList.remove('bg-blue-500', 'text-white');
            tableViewBtn.classList.add('bg-gray-200', 'text-gray-700');
        });

        tableViewBtn.addEventListener('click', () => {
            tableView.classList.remove('hidden');
            cardView.classList.add('hidden');
            tableViewBtn.classList.remove('bg-gray-200', 'text-gray-700');
            tableViewBtn.classList.add('bg-blue-500', 'text-white');
            cardViewBtn.classList.remove('bg-blue-500', 'text-white');
            cardViewBtn.classList.add('bg-gray-200', 'text-gray-700');
        });
    }

    // Modal controls
    if (addNewBtn) {
        addNewBtn.addEventListener('click', () => openUserModal());
    }
    
    if (showResultsBtn) {
        showResultsBtn.addEventListener('click', showResults);
    }
    
    if (closeModal) {
        closeModal.addEventListener('click', () => closeUserModal());
    }
    
    if (closeImageModal) {
        closeImageModal.addEventListener('click', () => closeImageChangeModal());
    }
    
    if (closeResultsModal) {
        closeResultsModal.addEventListener('click', () => resultsModal.classList.add('hidden'));
    }
    
    if (closeResultsBtn) {
        closeResultsBtn.addEventListener('click', () => resultsModal.classList.add('hidden'));
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => closeUserModal());
    }
    
    if (cancelImageBtn) {
        cancelImageBtn.addEventListener('click', () => closeImageChangeModal());
    }
    
    if (saveImageBtn) {
        saveImageBtn.addEventListener('click', saveImage);
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === resultsModal) {
            resultsModal.classList.add('hidden');
        }
    });

    // Form submission
    if (userForm) {
        userForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Add click event for dynamically created edit buttons
    document.addEventListener('click', (e) => {
        // Handle edit button clicks
        const editBtn = e.target.closest('.edit-btn');
        if (editBtn) {
            const userId = parseInt(editBtn.dataset.id);
            openUserModal(userId);
            return;
        }
        
        // Handle delete button clicks
        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
            const userId = parseInt(deleteBtn.dataset.id);
            handleDelete(userId);
            return;
        }
        
        // Handle vote button clicks
        const voteBtn = e.target.closest('.vote-btn');
        if (voteBtn && !voteBtn.disabled) {
            e.preventDefault();
            e.stopPropagation();
            const userId = parseInt(voteBtn.dataset.id);
            handleVote(userId);
            return;
        }
    });
}

// Render functions
function renderCards() {
    if (!cardView) return;
    
    // Filter out any invalid users
    const validUsers = users.filter(user => 
        user && 
        typeof user === 'object' && 
        user.id !== undefined && 
        user.name !== undefined
    );
    
    // If no valid users, show a message
    if (validUsers.length === 0) {
        cardView.innerHTML = `
            <div class="col-span-full text-center py-8">
                <div class="text-gray-500">
                    <i class="fas fa-users text-4xl mb-2"></i>
                    <p class="text-lg font-medium">No candidates available</p>
                    <p class="text-sm">Add a new candidate to get started</p>
                </div>
            </div>
        `;
        return;
    }
    
    // Calculate total votes for percentage calculation
    const totalVotes = validUsers.reduce((sum, user) => sum + (parseInt(user.votes) || 0), 0);
    
    // Sort users by votes in descending order
    const sortedUsers = [...validUsers].sort((a, b) => (parseInt(b.votes) || 0) - (parseInt(a.votes) || 0));
    
    // Clear the card view
    cardView.innerHTML = '';
    
    // Render each user card
    sortedUsers.forEach(user => {
        const userVotes = parseInt(user.votes) || 0;
        const votePercentage = totalVotes > 0 ? (userVotes / totalVotes) * 100 : 0;
        const hasVoted = votedCards.has(user.id);
        
        const card = document.createElement('div');
        card.className = 'user-card bg-white rounded-lg shadow-md overflow-hidden transition-transform hover:shadow-lg';
        card.innerHTML = `
            <div class="relative">
                <img src="${user.imageData || user.image}" alt="${user.name}" 
                     class="w-full h-48 object-cover">
                ${hasVoted ? `
                    <div class="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        <i class="fas fa-check mr-1"></i> Voted
                    </div>
                ` : ''}
            </div>
            <div class="p-4">
                <h3 class="text-xl font-semibold text-gray-800">${user.name}</h3>
                <div class="flex items-center text-sm text-gray-600 mt-1">
                    <span>Age: ${user.age}</span>
                    <span class="mx-2">•</span>
                    <span>${user.gender}</span>
                </div>
                
                <div class="mt-4">
                    <div class="flex justify-between text-sm mb-1">
                        <span class="font-medium">${userVotes} vote${userVotes !== 1 ? 's' : ''}</span>
                        <span class="font-medium">${votePercentage.toFixed(1)}% of total</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2.5">
                        <div class="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                             style="width: ${votePercentage}%;"></div>
                    </div>
                </div>
                
                <div class="mt-6 flex flex-wrap justify-center gap-3">
                    <button class="flex-1 flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium 
                                ${hasVoted ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-blue-100 hover:bg-blue-200 text-blue-700'} 
                                border ${hasVoted ? 'border-gray-200' : 'border-blue-200'} transition-colors vote-btn" 
                            data-id="${user.id}" 
                            ${hasVoted ? 'disabled' : ''}>
                        <i class="fas ${hasVoted ? 'fa-check' : 'fa-thumbs-up'} mr-2"></i>
                        ${hasVoted ? 'Voted' : 'Vote'}
                    </button>
                    <button class="flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium 
                                bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 edit-btn" 
                            data-id="${user.id}">
                        <i class="fas fa-edit mr-2 text-gray-600"></i>
                        Edit
                    </button>
                    <button class="flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium 
                                bg-white hover:bg-red-50 text-red-600 border border-red-200 delete-btn" 
                            data-id="${user.id}">
                        <i class="fas fa-trash-alt mr-2 text-red-500"></i>
                        Delete
                    </button>
                </div>
            </div>
        `;
        cardView.appendChild(card);
    });

        // Add event listeners using event delegation for better performance
    function handleCardClick(e) {
        const voteBtn = e.target.closest('.vote-btn');
        if (voteBtn && !voteBtn.disabled) {
            e.preventDefault();
            e.stopPropagation();
            const userId = parseInt(voteBtn.dataset.id);
            handleVote(userId);
            return;
        }
        
        const editBtn = e.target.closest('.edit-btn');
        if (editBtn) {
            const userId = parseInt(editBtn.dataset.id);
            openUserModal(userId);
            return;
        }
        
        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
            const userId = parseInt(deleteBtn.dataset.id);
            handleDelete(userId);
            return;
        }
    }
    
    // Add event listeners to both card and table containers
    if (cardView) {
        cardView.addEventListener('click', handleCardClick);
    }
    
    if (tableBody) {
        tableBody.addEventListener('click', (e) => {
            const voteBtn = e.target.closest('.vote-btn-table');
            if (voteBtn && !voteBtn.disabled) {
                const userId = parseInt(voteBtn.dataset.id);
                handleVote(userId);
                return;
            }
            
            const editBtn = e.target.closest('.edit-btn');
            if (editBtn) {
                const userId = parseInt(editBtn.dataset.id);
                openUserModal(userId);
                return;
            }
            
            const deleteBtn = e.target.closest('.delete-btn');
            if (deleteBtn) {
                const userId = parseInt(deleteBtn.dataset.id);
                if (confirm(`Are you sure you want to delete ${users.find(u => u.id === userId)?.name || 'this user'}?`)) {
                    handleDelete(userId);
                }
                return;
            }
        });
    }
}

function calculateRating(votes, maxVotes) {
    if (maxVotes === 0) return 0;
    return Math.min(5, Math.ceil((votes / maxVotes) * 5));
}

function renderTable() {
    tableBody.innerHTML = '';
    const totalVotes = users.reduce((sum, user) => sum + (user.votes || 0), 0);
    
    // Sort users by votes in descending order
    const sortedUsers = [...users].sort((a, b) => (b.votes || 0) - (a.votes || 0));
    
    sortedUsers.forEach((user, index) => {
        const row = document.createElement('tr');
        const votePercentage = totalVotes > 0 ? ((user.votes || 0) / totalVotes) * 100 : 0;
        const hasVoted = votedCards.has(user.id);
        
        row.innerHTML = `
            <td class="py-3 px-4">
                <div class="flex items-center">
                    <div class="relative">
                        <img src="${user.imageData || user.image || 'https://via.placeholder.com/40'}" 
                             alt="${user.name}" 
                             class="w-10 h-10 rounded-full object-cover mr-3">
                        ${hasVoted ? `
                        <div class="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                            <i class="fas fa-check text-[10px]"></i>
                        </div>` : ''}
                    </div>
                    <span class="font-medium">${user.name}</span>
                </div>
            </td>
            <td class="py-3 px-4">${user.age}</td>
            <td class="py-3 px-4">${user.gender}</td>
            <td class="py-3 px-4">
                <div class="flex items-center">
                    <span class="mr-2 font-medium">${user.votes || 0}</span>
                    <div class="w-20 bg-gray-200 rounded-full h-2">
                        <div class="bg-blue-500 h-2 rounded-full" style="width: ${votePercentage}%"></div>
                    </div>
                </div>
            </td>
            <td class="py-3 px-4 font-medium">${votePercentage.toFixed(1)}%</td>
            <td class="py-3 px-4">
                <div class="flex space-x-1">
                    <button class="action-btn ${hasVoted ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'} vote-btn-table" 
                            data-id="${user.id}" 
                            ${hasVoted ? 'disabled' : ''}
                            title="${hasVoted ? 'Already Voted' : 'Vote'}">
                        <i class="fas ${hasVoted ? 'fa-check' : 'fa-thumbs-up'}"></i>
                    </button>
                    <button class="action-btn bg-green-100 text-green-600 hover:bg-green-200 edit-btn" 
                            data-id="${user.id}"
                            title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn bg-red-100 text-red-600 hover:bg-red-200 delete-btn" 
                            data-id="${user.id}"
                            title="Delete">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });

    // Add event listeners to the table buttons
    document.querySelectorAll('.vote-btn-table:not([disabled])').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            const userId = parseInt(e.currentTarget.dataset.id);
            await handleVote(userId);
        });
    });
    
    document.querySelectorAll('.edit-btn-table').forEach(btn => {
        btn.addEventListener('click', (e) => openUserModal(parseInt(e.currentTarget.dataset.id)));
    });
    
    document.querySelectorAll('.delete-btn-table').forEach(btn => {
        btn.addEventListener('click', (e) => {
            handleDelete(parseInt(e.currentTarget.dataset.id));
        });
    });
    
    document.querySelectorAll('.change-image-btn-table').forEach(btn => {
        btn.addEventListener('click', (e) => openImageChangeModal(parseInt(e.currentTarget.dataset.id)));
    });
}

// Modal functions
function openUserModal(userId = null) {
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('userForm');
    const imagePreview = document.getElementById('imagePreview');
    const imageInput = document.getElementById('image');
    
    // Reset form and file input
    form.reset();
    imageInput.value = '';
    
    if (userId) {
        // Edit mode
        const user = users.find(u => u.id === userId);
        if (user) {
            currentUserId = user.id;
            modalTitle.textContent = 'Edit Candidate';
            document.getElementById('name').value = user.name;
            document.getElementById('age').value = user.age;
            
            // Set gender radio button
            const genderInput = document.querySelector(`input[name="gender"][value="${user.gender}"]`);
            if (genderInput) {
                genderInput.checked = true;
            } else if (document.querySelector('input[name="gender"]')) {
                // If no matching gender, check the first one
                document.querySelector('input[name="gender"]').checked = true;
            }
            
            // Handle image preview for existing user
            if (user.imageData || user.image) {
                const previewImage = document.getElementById('previewImage');
                previewImage.src = user.imageData || user.image;
                imagePreview.classList.remove('hidden');
            } else {
                imagePreview.classList.add('hidden');
            }
        }
    } else {
        // Add new mode
        currentUserId = null;
        modalTitle.textContent = 'Add New Candidate';
        
        // Set default gender to first option
        const firstGenderInput = document.querySelector('input[name="gender"]');
        if (firstGenderInput) {
            firstGenderInput.checked = true;
        }
        
        imagePreview.classList.add('hidden');
    }
    
    // Add event listener for image preview
    imageInput.onchange = function(evt) {
        const [file] = imageInput.files;
        if (file) {
            // Check file type
            if (!file.type.match('image.*')) {
                alert('Please select an image file');
                imageInput.value = '';
                return;
            }
            
            // Check file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                alert('Image size should be less than 2MB');
                imageInput.value = '';
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                const previewImage = document.getElementById('previewImage');
                previewImage.src = e.target.result;
                imagePreview.classList.remove('hidden');
            };
            reader.onerror = function() {
                alert('Error reading the image file');
                imageInput.value = '';
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.classList.add('hidden');
        }
    };
    
    // Show the modal
    userModal.classList.remove('hidden');
    
    // Focus on the first input field
    const firstInput = form.querySelector('input:not([type="hidden"])');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
    }
}

function closeUserModal() {
    userModal.classList.add('hidden');
    currentUserId = null;
}

function openImageChangeModal(userId) {
    currentImageChangeId = userId;
    const user = users.find(u => u.id === userId);
    const newImageInput = document.getElementById('newImage');
    const newImagePreview = document.getElementById('newImagePreview');
    
    // Reset the file input and hide preview
    newImageInput.value = '';
    newImagePreview.classList.add('hidden');
    
    // Add event listener for image preview
    newImageInput.onchange = function(evt) {
        const [file] = newImageInput.files;
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const previewImage = document.getElementById('newPreviewImage');
                previewImage.src = e.target.result;
                newImagePreview.classList.remove('hidden');
            }
            reader.readAsDataURL(file);
        }
    };
    
    imageModal.classList.remove('hidden');
}

function closeImageChangeModal() {
    imageModal.classList.add('hidden');
    currentImageChangeId = null;
}

// CRUD Operations
function handleFormSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const age = parseInt(document.getElementById('age').value);
    const gender = document.querySelector('input[name="gender"]:checked')?.value;
    const imageInput = document.getElementById('image');
    const file = imageInput.files[0];
    
    // Validation
    if (!name) {
        showError('Please enter a name');
        return;
    }
    
    if (isNaN(age) || age <= 0 || age > 120) {
        showError('Please enter a valid age between 1 and 120');
        return;
    }
    
    if (!gender) {
        showError('Please select a gender');
        return;
    }
    
    const processUser = (imageData) => {
        if (currentUserId) {
            // Update existing user
            const index = users.findIndex(u => u.id === currentUserId);
            if (index !== -1) {
                users[index] = {
                    ...users[index],
                    name,
                    age,
                    gender,
                    votes: users[index].votes || 0  // Preserve votes
                };
                if (imageData) {
                    users[index].imageData = imageData;
                    users[index].image = imageData; // Store full data URL
                }
            }
        } else {
            // Create new user
            const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
            const newUser = {
                id: newId,
                name,
                age,
                gender,
                image: imageData || 'https://via.placeholder.com/150',
                votes: 0,
                imageData: imageData || null
            };
            users.push(newUser);
        }
        
        // Save to localStorage
        localStorage.setItem('users', JSON.stringify(users));
        
        // Show success message
        const action = currentUserId ? 'updated' : 'added';
        showSuccess(`User ${name} ${action} successfully!`);
        
        // Reset form and close modal
        userForm.reset();
        closeUserModal();
        
        // Update UI
        renderCards();
        renderTable();
    };

    if (file) {
        // Validate file type and size
        const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
        const maxSize = 2 * 1024 * 1024; // 2MB
        
        if (!validTypes.includes(file.type)) {
            showError('Please upload a valid image (JPEG, PNG, or GIF)');
            return;
        }
        
        if (file.size > maxSize) {
            showError('Image size should be less than 2MB');
            return;
        }
        
        console.log('Processing file upload'); // Debug log
        const reader = new FileReader();
        reader.onload = function(e) {
            console.log('File read successfully'); // Debug log
            processUser(e.target.result);
        };
        reader.onerror = function(error) {
            console.error('File read error:', error);
            alert('Error reading the image file. Please try another image.');
        };
        reader.readAsDataURL(file);
    } else {
        console.log('No file uploaded, using default image'); // Debug log
        // If no new image is uploaded, keep the existing one for edit or use default for new
        if (currentUserId) {
            const existingUser = users.find(u => u.id === currentUserId);
            processUser(existingUser ? (existingUser.imageData || existingUser.image) : null);
        } else {
            processUser('https://via.placeholder.com/150');
        }
    }
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return `${interval} year${interval === 1 ? '' : 's'} ago`;
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return `${interval} month${interval === 1 ? '' : 's'} ago`;
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return `${interval} day${interval === 1 ? '' : 's'} ago`;
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return `${interval} hour${interval === 1 ? '' : 's'} ago`;
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return `${interval} minute${interval === 1 ? '' : 's'} ago`;
    return 'just now';
}

function showResults() {
    // Calculate statistics
    const totalVotes = users.reduce((sum, user) => sum + user.votes, 0);
    const maxVotes = Math.max(...users.map(user => user.votes), 1);
    const votedUsers = users.filter(user => user.votes > 0);
    const participation = (votedUsers.length / users.length) * 100;
    const now = new Date();
    
    // Sort users by votes (descending)
    const sortedUsers = [...users].sort((a, b) => b.votes - a.votes);
    const topCandidate = sortedUsers[0] || {};
    const secondCandidate = sortedUsers[1] || { votes: 0 };
    
    // Update statistics
    totalVotesEl.textContent = formatNumber(totalVotes);
    mostVotedEl.textContent = topCandidate.name || '-';
    mostVotedVotesEl.textContent = `${formatNumber(topCandidate.votes)} vote${topCandidate.votes !== 1 ? 's' : ''}`;
    
    // Update participation
    const participationValue = Math.round(participation);
    participationEl.textContent = `${participationValue}%`;
    participationBar.style.width = `${participationValue}%`;
    
    // Update active voters
    const activeVoters = votedUsers.length;
    activeVotersEl.textContent = formatNumber(activeVoters);
    votersChangeEl.textContent = `${Math.round((activeVoters / users.length) * 100)}% of total users`;
    
    // Calculate vote change (simple random for demo)
    const voteChange = Math.floor(Math.random() * 20) - 5; // Random between -5 and 15
    votesChangeEl.textContent = `${voteChange > 0 ? '+' : ''}${voteChange}%`;
    votesChangeEl.parentElement.className = `mt-2 text-xs ${voteChange > 0 ? 'text-green-600' : voteChange < 0 ? 'text-red-600' : 'text-gray-600'}`;
    votesChangeEl.parentElement.querySelector('i').className = `fas ${voteChange > 0 ? 'fa-arrow-up' : voteChange < 0 ? 'fa-arrow-down' : 'fa-equals'} mr-1`;
    
    // Update last updated time
    lastUpdatedEl.textContent = getTimeAgo(now);
    
    // Populate leaderboard
    leaderboardEl.innerHTML = '';
    sortedUsers.slice(0, 5).forEach((user, index) => {
        const votePercentage = totalVotes > 0 ? (user.votes / totalVotes) * 100 : 0;
        const medalColors = ['text-yellow-400', 'text-gray-400', 'text-amber-600'];
        
        const leaderItem = document.createElement('div');
        leaderItem.className = 'flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors';
        leaderItem.innerHTML = `
            <div class="w-8 h-8 rounded-full flex items-center justify-center ${index < 3 ? 'bg-gradient-to-br ' + (index === 0 ? 'from-yellow-100 to-yellow-50 text-yellow-600' : index === 1 ? 'from-gray-100 to-gray-50 text-gray-600' : 'from-amber-100 to-amber-50 text-amber-600') : 'bg-gray-100 text-gray-600'} font-medium mr-3">
                ${index < 3 ? ['🥇', '🥈', '🥉'][index] : index + 1}
            </div>
            <div class="flex-1 min-w-0">
                <p class="font-medium text-gray-800 truncate">${user.name}</p>
                <div class="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                    <div class="h-1.5 rounded-full ${index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-500' : 'bg-blue-500'}" style="width: ${votePercentage}%"></div>
                </div>
            </div>
            <div class="ml-2 text-sm font-medium ${index === 0 ? 'text-yellow-600' : index === 1 ? 'text-gray-600' : index === 2 ? 'text-amber-600' : 'text-gray-700'}">
                ${votePercentage.toFixed(1)}%
            </div>
        `;
        leaderboardEl.appendChild(leaderItem);
    });
    
    // Populate results chart
    resultsBody.innerHTML = '';
    sortedUsers.forEach(user => {
        const votePercentage = totalVotes > 0 ? (user.votes / totalVotes) * 100 : 0;
        const rating = calculateRating(user.votes, maxVotes);
        
        const resultItem = document.createElement('div');
        resultItem.className = 'bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow';
        resultItem.innerHTML = `
            <div class="flex items-center">
                <img src="${user.imageData || user.image}" alt="${user.name}" class="w-12 h-12 object-cover rounded-lg mr-4">
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center mb-1">
                        <h4 class="font-semibold text-gray-800 truncate">${user.name}</h4>
                        <span class="text-sm font-medium ${user === topCandidate ? 'bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full' : 'text-gray-500'}">
                            ${user === topCandidate ? 'Leading' : ''}
                        </span>
                    </div>
                    <div class="flex items-center justify-between text-sm text-gray-500 mb-2">
                        <span>${user.votes} vote${user.votes !== 1 ? 's' : ''}</span>
                        <span>${votePercentage.toFixed(1)}% of total</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2.5">
                        <div class="h-2.5 rounded-full ${user === topCandidate ? 'bg-yellow-400' : 'bg-blue-500'}" style="width: ${votePercentage}%"></div>
                    </div>
                </div>
            </div>
        `;
        resultsBody.appendChild(resultItem);
    });
    
    // Show the modal
    resultsModal.classList.remove('hidden');
    
    // Add animation class to stats cards
    const statCards = document.querySelectorAll('#resultsModal .bg-gradient-to-r');
    statCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('animate-fade-in-up');
        }, index * 100);
    });
}

async function showVoteConfirmation(userName) {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <div class="text-center">
                    <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                        <i class="fas fa-vote-yea text-blue-600 text-xl"></i>
                    </div>
                    <h3 class="text-lg font-medium text-gray-900 mt-3">Confirm Your Vote</h3>
                    <div class="mt-2">
                        <p class="text-sm text-gray-500">Are you sure you want to vote for <strong>${userName}</strong>?</p>
                        <p class="text-xs text-gray-400 mt-2">You can only vote once per candidate.</p>
                    </div>
                </div>
                <div class="mt-5 sm:mt-6 flex gap-3">
                    <button type="button" 
                            class="confirm-no inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-1 sm:text-sm">
                        No, Cancel
                    </button>
                    <button type="button" 
                            class="confirm-yes inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm">
                        Yes, Vote Now
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Handle Yes button click
        modal.querySelector('.confirm-yes').addEventListener('click', () => {
            modal.remove();
            resolve(true);
        });
        
        // Handle No button click
        modal.querySelector('.confirm-no').addEventListener('click', () => {
            modal.remove();
            resolve(false);
        });
        
        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
                resolve(false);
            }
        });
    });
}

async function handleVote(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) {
        console.error('User not found with ID:', userId);
        return;
    }
    
    // Show confirmation dialog
    const confirmed = await showVoteConfirmation(user.name);
    if (!confirmed) {
        return; // User cancelled the vote
    }
    
    if (votedCards.has(userId)) {
        // Show a more user-friendly message
        const existingMsg = document.getElementById('voteError');
        if (!existingMsg) {
            const errorMsg = document.createElement('div');
            errorMsg.id = 'voteError';
            errorMsg.className = 'fixed top-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
            errorMsg.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-exclamation-circle mr-2"></i>
                    <span>You've already voted for ${user.name}!</span>
                </div>
            `;
            document.body.appendChild(errorMsg);
            
            setTimeout(() => {
                errorMsg.classList.add('opacity-0', 'transition-opacity', 'duration-500');
                setTimeout(() => errorMsg.remove(), 500);
            }, 3000);
        }
        return;
    }
    
    try {
        // Add vote
        user.votes = (parseInt(user.votes) || 0) + 1;
        votedCards.add(userId);
        
        // Save to localStorage
        localStorage.setItem('votedCards', JSON.stringify(Array.from(votedCards)));
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update UI
        renderCards();
        renderTable();
        
        // Re-initialize charts if they exist
        if (typeof initCharts === 'function') {
            initCharts();
        }
        
        // Show success message
        const successMsg = document.createElement('div');
        successMsg.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
        successMsg.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-check-circle mr-2"></i>
                <span>Vote recorded for ${user.name}!</span>
            </div>
        `;
        document.body.appendChild(successMsg);
        
        // Remove the message after 3 seconds
        setTimeout(() => {
            successMsg.classList.add('opacity-0', 'transition-opacity', 'duration-500');
            setTimeout(() => successMsg.remove(), 500);
        }, 3000);
        
    } catch (error) {
        console.error('Error recording vote:', error);
        
        // Show error message
        const errorMsg = document.createElement('div');
        errorMsg.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
        errorMsg.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-exclamation-circle mr-2"></i>
                <span>Failed to record vote. Please try again.</span>
            </div>
        `;
        document.body.appendChild(errorMsg);
        
        setTimeout(() => {
            errorMsg.classList.add('opacity-0', 'transition-opacity', 'duration-500');
            setTimeout(() => errorMsg.remove(), 500);
        }, 3000);
    }
}

async function showConfirmation(message) {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <div class="text-center">
                    <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                        <i class="fas fa-exclamation-triangle text-red-600 text-xl"></i>
                    </div>
                    <h3 class="text-lg font-medium text-gray-900 mt-3">Confirm Deletion</h3>
                    <div class="mt-2">
                        <p class="text-sm text-gray-500">${message}</p>
                    </div>
                </div>
                <div class="mt-5 sm:mt-6 flex gap-3">
                    <button type="button" 
                            class="confirm-no inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-1 sm:text-sm">
                        No, Cancel
                    </button>
                    <button type="button" 
                            class="confirm-yes inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:col-start-2 sm:text-sm">
                        Yes, Delete
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Handle Yes button click
        modal.querySelector('.confirm-yes').addEventListener('click', () => {
            modal.remove();
            resolve(true);
        });
        
        // Handle No button click
        modal.querySelector('.confirm-no').addEventListener('click', () => {
            modal.remove();
            resolve(false);
        });
        
        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
                resolve(false);
            }
        });
    });
}

async function handleDelete(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) {
        console.error('User not found with ID:', userId);
        return;
    }
    
    const confirmed = await showConfirmation(`Are you sure you want to permanently delete <strong>${user.name}</strong>? This action cannot be undone.`);
    
    if (confirmed) {
        try {
            // Remove from users array
            users = users.filter(u => u.id !== userId);
            
            // Remove from votedCards if exists
            if (votedCards.has(userId)) {
                votedCards.delete(userId);
                localStorage.setItem('votedCards', JSON.stringify(Array.from(votedCards)));
            }
            
            // Update localStorage
            localStorage.setItem('users', JSON.stringify(users));
            
            // Show success message
            const successMsg = document.createElement('div');
            successMsg.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
            successMsg.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-check-circle mr-2"></i>
                    <span>${user.name} has been deleted successfully!</span>
                </div>
            `;
            document.body.appendChild(successMsg);
            
            // Update UI
            renderCards();
            renderTable();
            
            // Re-initialize charts if they exist
            if (typeof initCharts === 'function') {
                initCharts();
            }
            
            // Remove success message after 3 seconds
            setTimeout(() => {
                successMsg.classList.add('opacity-0', 'transition-opacity', 'duration-500');
                setTimeout(() => successMsg.remove(), 500);
            }, 3000);
            
        } catch (error) {
            console.error('Error deleting user:', error);
            
            // Show error message
            const errorMsg = document.createElement('div');
            errorMsg.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
            errorMsg.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-exclamation-circle mr-2"></i>
                    <span>Failed to delete ${user.name}. Please try again.</span>
                </div>
            `;
            document.body.appendChild(errorMsg);
            
            setTimeout(() => {
                errorMsg.classList.add('opacity-0', 'transition-opacity', 'duration-500');
                setTimeout(() => errorMsg.remove(), 500);
            }, 3000);
        }
    }
}

function saveImage() {
    const newImageInput = document.getElementById('newImage');
    const file = newImageInput.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const index = users.findIndex(u => u.id === currentImageChangeId);
            if (index !== -1) {
                users[index].imageData = e.target.result;
                users[index].image = e.target.result; // Store the data URL directly
                renderCards();
                renderTable();
                closeImageChangeModal();
            }
        };
        reader.readAsDataURL(file);
    }
}

// Initialize with card view as default
cardViewBtn.click();
