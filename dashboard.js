// Dashboard specific functionality
const initializeDashboard = () => {
    updateDashboardStats();
    renderUpcomingEvents();
    renderFinancialOverview();
    renderRecentActivity();
    renderTopSponsors();
};

// Call on page load if dashboard is visible
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('dashboardSection') && document.getElementById('dashboardSection').style.display !== 'none') {
        initializeDashboard();
    }
});

const updateDashboardStats = () => {
    const events = Storage.get('events') || [];
    const funds = Storage.get('funds') || [];
    const stalls = Storage.get('stalls') || [];
    const sponsors = Storage.get('sponsors') || [];

    const totalIncome = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const upcomingEvents = events.filter(e => {
        const eventDate = new Date(e.date);
        return eventDate >= new Date().setHours(0,0,0,0);
    });

    document.getElementById('totalEvents').textContent = events.length;
    document.getElementById('totalFunds').textContent = formatCurrency(totalIncome);
    document.getElementById('totalStalls').textContent = stalls.length;
    document.getElementById('totalSponsors').textContent = sponsors.length;
};

const renderUpcomingEvents = () => {
    const events = Storage.get('events') || [];
    const today = new Date().toISOString().split('T')[0];
    const upcoming = events.filter(e => e.date >= today).slice(0, 5);
    const container = document.getElementById('upcomingEvents');

    if (upcoming.length === 0) {
        container.innerHTML = '<p class="empty-state">No upcoming events. <a href="events.html">Create one now!</a></p>';
        return;
    }

    container.innerHTML = upcoming.map(event => `
        <div class="event-item">
            <div class="event-date-badge">
                <span class="day">${new Date(event.date).getDate()}</span>
                <span class="month">${new Date(event.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
            </div>
            <div class="event-info">
                <h4>${event.name}</h4>
                <p><i class="fas fa-map-marker-alt"></i> ${event.venue}</p>
                <p><i class="fas fa-clock"></i> ${event.time}</p>
            </div>
            <a href="events.html" class="event-link"><i class="fas fa-chevron-right"></i></a>
        </div>
    `).join('');
};

const renderFinancialOverview = () => {
    const funds = Storage.get('funds') || [];
    const income = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const expenses = funds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
    const balance = income - expenses;

    document.getElementById('dashboardIncome').textContent = formatCurrency(income);
    document.getElementById('dashboardExpenses').textContent = formatCurrency(expenses);
    document.getElementById('dashboardBalance').textContent = formatCurrency(balance);

    const ctx = document.getElementById('financialOverviewChart');
    if (ctx) {
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Income', 'Expenses'],
                datasets: [{
                    data: [income, expenses],
                    backgroundColor: ['#10b981', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
};

const renderRecentActivity = () => {
    const funds = Storage.get('funds') || [];
    const events = Storage.get('events') || [];
    const stalls = Storage.get('stalls') || [];
    
    const activities = [];
    
    // Recent funds
    funds.slice(-5).forEach(fund => {
        activities.push({
            type: fund.type === 'income' ? 'income' : 'expense',
            text: fund.description,
            date: fund.date,
            amount: fund.amount
        });
    });

    // Recent events
    events.slice(-3).forEach(event => {
        activities.push({
            type: 'event',
            text: `Event "${event.name}" created`,
            date: event.date
        });
    });

    // Recent stalls
    stalls.slice(-3).forEach(stall => {
        activities.push({
            type: 'stall',
            text: `Stall booked by ${stall.vendorName}`,
            date: new Date().toISOString().split('T')[0]
        });
    });

    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    const container = document.getElementById('recentActivity');

    if (activities.length === 0) {
        container.innerHTML = '<p class="empty-state">No recent activity</p>';
        return;
    }

    container.innerHTML = activities.slice(0, 8).map(activity => {
        const icon = activity.type === 'income' ? 'fa-arrow-down' : 
                    activity.type === 'expense' ? 'fa-arrow-up' :
                    activity.type === 'event' ? 'fa-calendar' : 'fa-store';
        const color = activity.type === 'income' ? 'success' : 
                     activity.type === 'expense' ? 'danger' : 'primary';
        
        return `
            <div class="activity-item">
                <div class="activity-icon ${color}">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="activity-content">
                    <p>${activity.text}</p>
                    <span class="activity-date">${formatDate(activity.date)}</span>
                </div>
                ${activity.amount ? `<span class="activity-amount">${formatCurrency(activity.amount)}</span>` : ''}
            </div>
        `;
    }).join('');
};

const renderTopSponsors = () => {
    const sponsors = Storage.get('sponsors') || [];
    const topSponsors = [...sponsors]
        .filter(s => s.amount > 0)
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);
    
    const container = document.getElementById('topSponsors');

    if (topSponsors.length === 0) {
        container.innerHTML = '<p class="empty-state">No sponsors yet. <a href="sponsors.html">Add one now!</a></p>';
        return;
    }

    container.innerHTML = topSponsors.map((sponsor, index) => `
        <div class="sponsor-item">
            <div class="sponsor-rank">#${index + 1}</div>
            <div class="sponsor-details">
                <h4>${sponsor.name}</h4>
                <p>${sponsor.industry}</p>
            </div>
            <div class="sponsor-amount">${formatCurrency(sponsor.amount)}</div>
        </div>
    `).join('');
};
