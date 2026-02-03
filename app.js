// Global data variable
let userData = [];

// Format currency
const formatCurrency = (amount) => {
    return '₹' + amount.toLocaleString('en-IN');
};

// Calculate days between dates
const calculateDaysInactive = (lastActiveDate) => {
    const today = new Date('2026-02-03');
    const lastActive = new Date(lastActiveDate);
    const diffTime = Math.abs(today - lastActive);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// Load and process data
async function loadData() {
    try {
        const response = await fetch('../data.json');
        userData = await response.json();

        // Add calculated fields
        userData.forEach(user => {
            user.days_inactive = calculateDaysInactive(user.last_active_date);
        });

        // Hide loading, show content
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('content').classList.remove('hidden');

        // Render all components
        renderKeyMetrics();
        renderPrioritySegments();
        renderCharts();
        renderTopUsersTable();
        renderActionablePotential();
    } catch (error) {
        console.error('Error loading data:', error);
        document.getElementById('loading').innerHTML = `
            <div class="text-white text-center">
                <i class="fas fa-exclamation-triangle text-6xl mb-4"></i>
                <p class="text-2xl">Error loading data</p>
                <p class="text-sm mt-2">${error.message}</p>
            </div>
        `;
    }
}

// Render key metrics
function renderKeyMetrics() {
    const totalUsers = userData.length;
    const totalRevenue = userData.reduce((sum, user) => sum + user.total_booking_amt, 0);
    const avgBooking = totalRevenue / totalUsers;
    const avgInactive = userData.reduce((sum, user) => sum + user.days_inactive, 0) / totalUsers;

    document.getElementById('totalUsers').textContent = totalUsers.toLocaleString();
    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('avgBooking').textContent = formatCurrency(Math.round(avgBooking));
    document.getElementById('avgInactive').textContent = Math.round(avgInactive) + ' days';
}

// Render priority segments
function renderPrioritySegments() {
    // Hot Leads: Inactive ≤30 days, Value ≥₹25K
    const hotLeads = userData.filter(u => u.days_inactive <= 30 && u.total_booking_amt >= 25000);
    const hotLeadsRevenue = hotLeads.reduce((sum, u) => sum + u.total_booking_amt, 0);

    // Warm Leads: Inactive 31-60 days, Value ≥₹20K
    const warmLeads = userData.filter(u => u.days_inactive > 30 && u.days_inactive <= 60 && u.total_booking_amt >= 20000);
    const warmLeadsRevenue = warmLeads.reduce((sum, u) => sum + u.total_booking_amt, 0);

    // Cold Leads: Inactive >60 days, Value ≥₹25K
    const coldLeads = userData.filter(u => u.days_inactive > 60 && u.total_booking_amt >= 25000);
    const coldLeadsRevenue = coldLeads.reduce((sum, u) => sum + u.total_booking_amt, 0);

    document.getElementById('hotLeadsCount').textContent = hotLeads.length;
    document.getElementById('hotLeadsRevenue').textContent = formatCurrency(hotLeadsRevenue);

    document.getElementById('warmLeadsCount').textContent = warmLeads.length;
    document.getElementById('warmLeadsRevenue').textContent = formatCurrency(warmLeadsRevenue);

    document.getElementById('coldLeadsCount').textContent = coldLeads.length;
    document.getElementById('coldLeadsRevenue').textContent = formatCurrency(coldLeadsRevenue);
}

// Render actionable potential
function renderActionablePotential() {
    const hotLeadsRevenue = userData.filter(u => u.days_inactive <= 30 && u.total_booking_amt >= 25000)
        .reduce((sum, u) => sum + u.total_booking_amt, 0);
    const warmLeadsRevenue = userData.filter(u => u.days_inactive > 30 && u.days_inactive <= 60 && u.total_booking_amt >= 20000)
        .reduce((sum, u) => sum + u.total_booking_amt, 0);
    const coldLeadsRevenue = userData.filter(u => u.days_inactive > 60 && u.total_booking_amt >= 25000)
        .reduce((sum, u) => sum + u.total_booking_amt, 0);

    document.getElementById('immediatePotential').textContent = formatCurrency(hotLeadsRevenue);
    document.getElementById('shortTermPotential').textContent = formatCurrency(warmLeadsRevenue);
    document.getElementById('longTermPotential').textContent = formatCurrency(coldLeadsRevenue);
}

// Render all charts
function renderCharts() {
    renderBookingDistributionChart();
    renderTimelineChart();
    renderValueSegmentChart();
    renderChurnRiskChart();
}

// Booking Amount Distribution Chart
function renderBookingDistributionChart() {
    const ctx = document.getElementById('bookingDistChart').getContext('2d');

    // Create bins
    const bins = [
        { range: '0-10K', min: 0, max: 10000, count: 0 },
        { range: '10-15K', min: 10000, max: 15000, count: 0 },
        { range: '15-20K', min: 15000, max: 20000, count: 0 },
        { range: '20-30K', min: 20000, max: 30000, count: 0 },
        { range: '30-50K', min: 30000, max: 50000, count: 0 },
        { range: '50K+', min: 50000, max: Infinity, count: 0 }
    ];

    userData.forEach(user => {
        const bin = bins.find(b => user.total_booking_amt >= b.min && user.total_booking_amt < b.max);
        if (bin) bin.count++;
    });

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: bins.map(b => b.range),
            datasets: [{
                label: 'Number of Users',
                data: bins.map(b => b.count),
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Monthly Timeline Chart
function renderTimelineChart() {
    const ctx = document.getElementById('timelineChart').getContext('2d');

    // Group by month
    const monthCounts = {};
    userData.forEach(user => {
        const month = user.last_active_date.substring(0, 7); // YYYY-MM
        monthCounts[month] = (monthCounts[month] || 0) + 1;
    });

    const sortedMonths = Object.keys(monthCounts).sort();
    const counts = sortedMonths.map(m => monthCounts[m]);

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedMonths,
            datasets: [{
                label: 'Users Becoming Inactive',
                data: counts,
                backgroundColor: 'rgba(249, 115, 22, 0.2)',
                borderColor: 'rgba(249, 115, 22, 1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Value Segment Pie Chart
function renderValueSegmentChart() {
    const ctx = document.getElementById('valueSegmentChart').getContext('2d');

    const segments = {
        'Low Value (0-15K)': userData.filter(u => u.total_booking_amt < 15000).length,
        'Medium Value (15-25K)': userData.filter(u => u.total_booking_amt >= 15000 && u.total_booking_amt < 25000).length,
        'High Value (25-50K)': userData.filter(u => u.total_booking_amt >= 25000 && u.total_booking_amt < 50000).length,
        'VIP (50K+)': userData.filter(u => u.total_booking_amt >= 50000).length
    };

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(segments),
            datasets: [{
                data: Object.values(segments),
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Churn Risk Distribution Chart
function renderChurnRiskChart() {
    const ctx = document.getElementById('churnRiskChart').getContext('2d');

    const riskCategories = [
        { label: '0-14 days\n(Very Recent)', min: 0, max: 14, count: 0, revenue: 0 },
        { label: '15-30 days\n(Recent)', min: 15, max: 30, count: 0, revenue: 0 },
        { label: '31-60 days\n(Medium Risk)', min: 31, max: 60, count: 0, revenue: 0 },
        { label: '61-90 days\n(High Risk)', min: 61, max: 90, count: 0, revenue: 0 },
        { label: '91+ days\n(Critical)', min: 91, max: Infinity, count: 0, revenue: 0 }
    ];

    userData.forEach(user => {
        const category = riskCategories.find(c => user.days_inactive >= c.min && user.days_inactive <= c.max);
        if (category) {
            category.count++;
            category.revenue += user.total_booking_amt;
        }
    });

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: riskCategories.map(c => c.label),
            datasets: [{
                label: 'Number of Users',
                data: riskCategories.map(c => c.count),
                backgroundColor: [
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(234, 179, 8, 0.8)',
                    'rgba(249, 115, 22, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(127, 29, 29, 0.8)'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Render top users table
function renderTopUsersTable() {
    const topUsers = [...userData]
        .sort((a, b) => b.total_booking_amt - a.total_booking_amt)
        .slice(0, 20);

    const tbody = document.getElementById('topUsersTable');
    tbody.innerHTML = topUsers.map((user, index) => {
        let priorityBadge = '';
        let priorityClass = '';

        if (user.days_inactive <= 30 && user.total_booking_amt >= 25000) {
            priorityBadge = 'HOT';
            priorityClass = 'bg-orange-500';
        } else if (user.days_inactive > 30 && user.days_inactive <= 60 && user.total_booking_amt >= 20000) {
            priorityBadge = 'WARM';
            priorityClass = 'bg-yellow-500';
        } else if (user.days_inactive > 60 && user.total_booking_amt >= 25000) {
            priorityBadge = 'COLD';
            priorityClass = 'bg-blue-500';
        } else {
            priorityBadge = 'STANDARD';
            priorityClass = 'bg-gray-500';
        }

        return `
            <tr class="border-b border-gray-200 hover:bg-gray-50">
                <td class="px-4 py-3 text-sm font-semibold text-gray-700">${index + 1}</td>
                <td class="px-4 py-3 text-sm font-mono text-gray-700">${user.user_id}</td>
                <td class="px-4 py-3 text-sm text-gray-600">${user.last_active_date}</td>
                <td class="px-4 py-3 text-sm text-gray-600">${user.days_inactive} days</td>
                <td class="px-4 py-3 text-sm font-semibold text-gray-800">${formatCurrency(user.total_booking_amt)}</td>
                <td class="px-4 py-3">
                    <span class="${priorityClass} text-white px-3 py-1 rounded-full text-xs font-bold">
                        ${priorityBadge}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

// Initialize on load
document.addEventListener('DOMContentLoaded', loadData);
