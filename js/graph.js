// Global chart instances
let voteDistributionChart, genderChart, ageChart;

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load data from localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const votedCards = new Set(JSON.parse(localStorage.getItem('votedCards')) || []);
    
    // Process data
    const voteDistribution = processVoteDistribution(users);
    const genderData = processGenderData(users);
    const ageData = processAgeData(users);
    
    // Initialize charts
    initVoteDistributionChart(voteDistribution);
    initGenderChart(genderData);
    initAgeChart(ageData);
    
    // Update statistics
    updateStatistics(users, votedCards.size);
    
    // Update last updated time
    updateLastUpdated();
    
        // Update every 30 seconds
    setInterval(updateData, 30000);
    
    // Add event listeners for buttons
    document.getElementById('exportBtn')?.addEventListener('click', exportData);
    document.getElementById('printBtn')?.addEventListener('click', printPage);
});

// Process vote distribution data
function processVoteDistribution(users) {
    const sortedUsers = [...users].sort((a, b) => (b.votes || 0) - (a.votes || 0));
    return {
        labels: sortedUsers.map(u => u.name || 'Unknown'),
        data: sortedUsers.map(u => u.votes || 0),
        colors: generateColors(sortedUsers.length)
    };
}

// Process gender data
function processGenderData(users) {
    const genderCount = { 'Male': 0, 'Female': 0, 'Other': 0 };
    users.forEach(user => {
        const gender = user.gender || 'Other';
        genderCount[gender] = (genderCount[gender] || 0) + 1;
    });
    
    return {
        labels: Object.keys(genderCount),
        data: Object.values(genderCount),
        colors: ['#3b82f6', '#ec4899', '#8b5cf6']
    };
}

// Process age data
function processAgeData(users) {
    const ageGroups = [
        { label: 'Under 18', min: 0, max: 17 },
        { label: '18-25', min: 18, max: 25 },
        { label: '26-35', min: 26, max: 35 },
        { label: '36-50', min: 36, max: 50 },
        { label: '51-65', min: 51, max: 65 },
        { label: '66+', min: 66, max: 120 }
    ];
    
    const ageCount = ageGroups.map(group => ({
        label: group.label,
        count: users.filter(u => u.age >= group.min && u.age <= group.max).length
    }));
    
    return {
        labels: ageCount.map(g => g.label),
        data: ageCount.map(g => g.count),
        colors: ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff']
    };
}

// Initialize vote distribution chart
function initVoteDistributionChart(data) {
    const ctx = document.getElementById('voteDistributionChart').getContext('2d');
    voteDistributionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Votes',
                data: data.data,
                backgroundColor: data.colors,
                borderColor: data.colors.map(c => c.replace('0.7', '1')),
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => `Votes: ${ctx.raw}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 },
                    grid: { color: 'rgba(0, 0, 0, 0.05)' }
                },
                x: { 
                    grid: { display: false },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45
                    }
                }
            }
        }
    });
}

// Initialize gender chart
function initGenderChart(data) {
    const ctx = document.getElementById('genderChart').getContext('2d');
    genderChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.labels,
            datasets: [{
                data: data.data,
                backgroundColor: data.colors,
                borderWidth: 1,
                spacing: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { 
                        padding: 20, 
                        usePointStyle: true,
                        font: {
                            family: "'Inter', sans-serif"
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Initialize age chart
function initAgeChart(data) {
    const ctx = document.getElementById('ageChart').getContext('2d');
    ageChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Voters',
                data: data.data,
                backgroundColor: data.colors,
                borderColor: data.colors.map(c => c.replace('0.7', '1')),
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { 
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => `${ctx.dataset.label}: ${ctx.raw}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 },
                    grid: { color: 'rgba(0, 0, 0, 0.05)' }
                },
                x: { 
                    grid: { display: false }
                }
            }
        }
    });
}

// Update statistics
function updateStatistics(users, totalVotes) {
    const totalVoters = users.length;
    const votedUsers = users.filter(u => (u.votes || 0) > 0).length;
    const participationRate = totalVoters > 0 ? Math.round((votedUsers / totalVoters) * 100) : 0;
    
    document.getElementById('totalVotes').textContent = totalVotes || 0;
    document.getElementById('totalVoters').textContent = totalVoters;
    document.getElementById('totalCandidates').textContent = users.filter(u => u.isCandidate).length || 0;
    document.getElementById('participation').textContent = `${participationRate}%`;
    document.getElementById('participationBar').style.width = `${participationRate}%`;
}

// Update last updated time
function updateLastUpdated() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('lastUpdated').textContent = now.toLocaleString('en-US', options);
}

// Generate colors for charts
function generateColors(count) {
    const baseColors = [
        '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe',
        '#ec4899', '#f472b6', '#f9a8d4', '#fbcfe8', '#fce7f3',
        '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe',
        '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5',
        '#f59e0b', '#fbbf24', '#fcd34d', '#fde68a', '#fef3c7'
    ];
    
    const colors = [];
    for (let i = 0; i < count; i++) {
        colors.push(baseColors[i % baseColors.length]);
    }
    return colors;
}

// Export data to CSV
function exportData() {
    // Get data from localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const votedCards = new Set(JSON.parse(localStorage.getItem('votedCards')) || []);
    
    // Process data for export
    const voteDistribution = processVoteDistribution(users);
    const genderData = processGenderData(users);
    const ageData = processAgeData(users);
    
    // Create CSV content for vote distribution
    let csvContent = 'Vote Distribution\n';
    csvContent += 'Candidate,Votes,Percentage\n';
    
    const totalVotes = voteDistribution.data.reduce((sum, votes) => sum + votes, 0);
    voteDistribution.labels.forEach((label, index) => {
        const votes = voteDistribution.data[index];
        const percentage = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(2) : 0;
        csvContent += `"${label}",${votes},${percentage}%\n`;
    });
    
    // Add gender distribution
    csvContent += '\nGender Distribution\n';
    csvContent += 'Gender,Count,Percentage\n';
    const totalGender = genderData.data.reduce((sum, count) => sum + count, 0);
    genderData.labels.forEach((label, index) => {
        const count = genderData.data[index];
        const percentage = totalGender > 0 ? ((count / totalGender) * 100).toFixed(2) : 0;
        csvContent += `"${label}",${count},${percentage}%\n`;
    });
    
    // Add age distribution
    csvContent += '\nAge Group Distribution\n';
    csvContent += 'Age Group,Count,Percentage\n';
    const totalAge = ageData.data.reduce((sum, count) => sum + count, 0);
    ageData.labels.forEach((label, index) => {
        const count = ageData.data[index];
        const percentage = totalAge > 0 ? ((count / totalAge) * 100).toFixed(2) : 0;
        csvContent += `"${label}",${count},${percentage}%\n`;
    });
    
    // Add summary statistics
    csvContent += '\nSummary Statistics\n';
    csvContent += 'Metric,Value\n';
    csvContent += `Total Votes,${totalVotes}\n`;
    csvContent += `Total Voters,${users.length}\n`;
    csvContent += `Total Candidates,${users.filter(u => u.isCandidate).length || 0}\n`;
    csvContent += `Participation Rate,${users.length > 0 ? ((votedCards.size / users.length) * 100).toFixed(2) : 0}%\n`;
    
    // Create a Blob with the CSV data
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create a download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `voting_statistics_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    // Add the link to the document, trigger download, and clean up
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Function to handle printing the page
function printPage() {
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
            
            /* Ensure charts are visible when printing */
            canvas {
                max-width: 100% !important;
                height: auto !important;
            }
            
            /* Ensure proper spacing for charts */
            .chart-container {
                page-break-inside: avoid;
                margin-bottom: 2rem;
            }
            
            /* Header styling for print */
            h1, h2, h3, h4, h5, h6 {
                color: #000 !important;
            }
            
            /* Ensure stats cards are properly spaced */
            .stat-card {
                box-shadow: none !important;
                border: 1px solid #e2e8f0 !important;
                page-break-inside: avoid;
            }
        }
    `;
    
    // Add print styles to head
    document.head.appendChild(style);
    
    // Force charts to redraw before printing to ensure they're fully rendered
    if (voteDistributionChart) voteDistributionChart.resize();
    if (genderChart) genderChart.resize();
    if (ageChart) ageChart.resize();
    
    // Add a small delay to ensure styles are applied and charts are redrawn
    setTimeout(() => {
        // Print the page
        window.print();
        
        // Clean up after printing
        setTimeout(() => {
            // Remove the print styles
            document.head.removeChild(style);
            // Restore original body overflow
            document.body.style.overflow = originalBodyOverflow;
            // Resize charts back to normal
            if (voteDistributionChart) voteDistributionChart.resize();
            if (genderChart) genderChart.resize();
            if (ageChart) ageChart.resize();
        }, 1000);
    }, 500);
}

// Update data
function updateData() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const votedCards = new Set(JSON.parse(localStorage.getItem('votedCards')) || []);
    
    // Update charts if they exist
    if (voteDistributionChart) {
        const voteData = processVoteDistribution(users);
        voteDistributionChart.data.labels = voteData.labels;
        voteDistributionChart.data.datasets[0].data = voteData.data;
        voteDistributionChart.data.datasets[0].backgroundColor = voteData.colors;
        voteDistributionChart.update();
    }
    
    if (genderChart) {
        const genderData = processGenderData(users);
        genderChart.data.labels = genderData.labels;
        genderChart.data.datasets[0].data = genderData.data;
        genderChart.update();
    }
    
    if (ageChart) {
        const ageData = processAgeData(users);
        ageChart.data.labels = ageData.labels;
        ageChart.data.datasets[0].data = ageData.data;
        ageChart.update();
    }
    
    // Update statistics
    updateStatistics(users, votedCards.size);
    updateLastUpdated();
}
