// Get users data from localStorage or use sample data
let users = [];

// Load data from localStorage when the page loads
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initResults();
});

function loadData() {
    const savedUsers = localStorage.getItem('users');
    if (savedUsers) {
        try {
            users = JSON.parse(savedUsers);
            // Ensure votes are numbers
            users = users.map(user => ({
                ...user,
                votes: parseInt(user.votes) || 0
            }));
        } catch (e) {
            console.error('Error parsing users data:', e);
            users = [];
        }
    }
    
    // If no users found, use sample data
    if (!users || users.length === 0) {
        users = [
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
                votes: 10,
                imageData: null
            },
            {
                id: 3,
                name: 'Alex Johnson',
                age: 25,
                gender: 'Other',
                image: 'https://randomuser.me/api/portraits/lego/1.jpg',
                votes: 5,
                imageData: null
            }
        ];
    }
}

// DOM Elements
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
const resultsBody = document.getElementById('resultsBody');

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Get relative time string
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

// Calculate rating based on votes
function calculateRating(votes, maxVotes) {
    if (maxVotes <= 0) return 0;
    return Math.ceil((votes / maxVotes) * 5);
}

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Get time ago string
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

// Initialize the results page
function initResults() {
    // Reload data to ensure we have the latest
    loadData();
    
    // Calculate statistics
    const totalVotes = users.reduce((sum, user) => sum + (parseInt(user.votes) || 0), 0);
    const maxVotes = Math.max(...users.map(user => parseInt(user.votes) || 0), 1);
    const votedUsers = users.filter(user => (parseInt(user.votes) || 0) > 0);
    const participation = users.length > 0 ? (votedUsers.length / users.length) * 100 : 0;
    const now = new Date();
    
    // Sort users by votes (descending)
    const sortedUsers = [...users].sort((a, b) => (parseInt(b.votes) || 0) - (parseInt(a.votes) || 0));
    const topCandidate = sortedUsers[0] || {};
    
    // Update statistics
    if (totalVotesEl) totalVotesEl.textContent = formatNumber(totalVotes);
    if (mostVotedEl) mostVotedEl.textContent = topCandidate.name || '-';
    if (mostVotedVotesEl) mostVotedVotesEl.textContent = `${formatNumber(topCandidate.votes || 0)} vote${topCandidate.votes !== 1 ? 's' : ''}`;
    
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
    if (leaderboardEl) {
        leaderboardEl.innerHTML = '';
        sortedUsers.slice(0, 5).forEach((user, index) => {
            const userVotes = parseInt(user.votes) || 0;
            const votePercentage = totalVotes > 0 ? (userVotes / totalVotes) * 100 : 0;
            
            const leaderItem = document.createElement('div');
            leaderItem.className = 'flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors mb-2';
            leaderItem.innerHTML = `
                <div class="w-10 h-10 rounded-full flex items-center justify-center ${
                    index < 3 
                        ? 'bg-gradient-to-br ' + 
                          (index === 0 ? 'from-yellow-100 to-yellow-50 text-yellow-600 border-2 border-yellow-300' : 
                           index === 1 ? 'from-gray-100 to-gray-50 text-gray-600 border-2 border-gray-300' : 
                           'from-amber-100 to-amber-50 text-amber-600 border-2 border-amber-300') 
                        : 'bg-gray-50 text-gray-600 border-2 border-gray-200'
                } font-bold text-lg mr-4">
                    ${index < 3 ? ['🥇', '🥈', '🥉'][index] : index + 1}
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center mb-1">
                        <p class="font-semibold text-gray-800 truncate">${user.name}</p>
                        <span class="text-sm font-medium text-gray-600">${formatNumber(userVotes)} votes</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div class="h-full rounded-full transition-all duration-500 ${
                            index === 0 ? 'bg-yellow-400' : 
                            index === 1 ? 'bg-gray-400' : 
                            index === 2 ? 'bg-amber-500' : 'bg-blue-500'
                        }" style="width: ${votePercentage}%"></div>
                    </div>
                </div>
                <div class="ml-4 text-right">
                    <span class="text-sm font-semibold ${
                        index === 0 ? 'text-yellow-600' : 
                        index === 1 ? 'text-gray-600' : 
                        index === 2 ? 'text-amber-600' : 'text-blue-600'
                    }">
                        ${votePercentage.toFixed(1)}%
                    </span>
                </div>
            `;
            leaderboardEl.appendChild(leaderItem);
        });
    }
    
    // Populate results chart
    if (resultsBody) {
        resultsBody.innerHTML = '';
        sortedUsers.forEach((user, index) => {
            const userVotes = parseInt(user.votes) || 0;
            const votePercentage = totalVotes > 0 ? (userVotes / totalVotes) * 100 : 0;
            const isTopCandidate = index === 0;
            
            const resultItem = document.createElement('div');
            resultItem.className = 'bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-all mb-4';
            resultItem.innerHTML = `
                <div class="flex items-center">
                    <div class="relative">
                        <img src="${user.imageData || user.image}" alt="${user.name}" 
                             class="w-14 h-14 object-cover rounded-lg border-2 ${
                                 isTopCandidate ? 'border-yellow-400' : 'border-gray-200'
                             }">
                        ${isTopCandidate ? `
                            <div class="absolute -top-2 -right-2 bg-yellow-400 text-white w-6 h-6 rounded-full flex items-center justify-center">
                                <i class="fas fa-crown text-xs"></i>
                            </div>
                        ` : ''}
                    </div>
                    <div class="flex-1 min-w-0 ml-4">
                        <div class="flex justify-between items-center mb-1">
                            <h4 class="font-semibold text-gray-800 truncate">${user.name}</h4>
                            <span class="text-sm font-medium ${
                                isTopCandidate 
                                    ? 'bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full' 
                                    : 'text-gray-500'
                            }">
                                ${isTopCandidate ? 'Leading' : ''}
                            </span>
                        </div>
                        <div class="flex items-center justify-between text-sm text-gray-500 mb-2">
                            <span>${formatNumber(userVotes)} vote${userVotes !== 1 ? 's' : ''}</span>
                            <span>${votePercentage.toFixed(1)}% of total</span>
                        </div>
                        <div class="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-500 ${
                                isTopCandidate ? 'bg-yellow-400' : 'bg-blue-500'
                            }" style="width: ${votePercentage}%"></div>
                        </div>
                    </div>
                </div>
            `;
            resultsBody.appendChild(resultItem);
        });
    }
    
    // Add animation to stats cards
    const statCards = document.querySelectorAll('.bg-gradient-to-r');
    statCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('animate-fade-in-up');
        }, index * 100);
    });
}

// Function to export data as CSV
function exportToCSV() {
    // Get the current date for the filename
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    
    // Create CSV header
    let csvContent = 'Name,Votes,Percentage\n';
    
    // Calculate total votes for percentage
    const totalVotes = users.reduce((sum, user) => sum + (parseInt(user.votes) || 0), 0);
    
    // Add each user's data to CSV
    users.forEach(user => {
        const userVotes = parseInt(user.votes) || 0;
        const percentage = totalVotes > 0 ? (userVotes / totalVotes * 100).toFixed(2) : 0;
        
        // Escape any commas in the name
        const escapedName = `"${user.name.replace(/"/g, '""')}"`;
        
        // Add user data to CSV
        csvContent += `${escapedName},${userVotes},${percentage}%\n`;
    });
    
    // Create a Blob with the CSV data
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create a download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `voting_results_${dateStr}.csv`);
    link.style.visibility = 'hidden';
    
    // Add the link to the document, trigger download, and clean up
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Function to handle printing the page
function printResults() {
    // Store original body overflow
    const originalBodyOverflow = document.body.style.overflow;
    
    // Create print styles
    const style = document.createElement('style');
    style.innerHTML = `
        @media print {
            @page { 
                size: auto;   /* auto is the initial value */
                margin: 0;  /* this affects the margin in the printer settings */
            }
            body {
                margin: 1.6cm;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
            .no-print, .dropdown, button, a:not(.print-link) {
                display: none !important;
            }
            .print-full-width {
                width: 100% !important;
                max-width: 100% !important;
            }
            .print-page-break {
                page-break-before: always;
            }
            .print-avoid-break {
                page-break-inside: avoid;
            }
            .print-text-left {
                text-align: left !important;
            }
            .print-text-center {
                text-align: center !important;
            }
            .print-text-right {
                text-align: right !important;
            }
            .print-text-uppercase {
                text-transform: uppercase;
            }
            .print-text-bold {
                font-weight: bold !important;
            }
            .print-border {
                border: 1px solid #000 !important;
            }
            .print-border-bottom {
                border-bottom: 1px solid #000 !important;
            }
            .print-padding {
                padding: 10px !important;
            }
        }
    `;
    
    // Add print styles to head
    document.head.appendChild(style);
    
    // Add a small delay to ensure styles are applied before printing
    setTimeout(() => {
        // Print the page
        window.print();
        
        // Clean up after printing
        setTimeout(() => {
            // Remove the print styles
            document.head.removeChild(style);
            // Restore original body overflow
            document.body.style.overflow = originalBodyOverflow;
        }, 1000);
    }, 100);
}

// Add event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initResults();
    
    // Add click event to export button
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }
    
    // Add click event to print button
    const printBtn = document.getElementById('printBtn');
    if (printBtn) {
        printBtn.addEventListener('click', printResults);
    }
});
