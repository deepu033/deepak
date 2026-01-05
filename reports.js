let charts = {};

document.addEventListener('DOMContentLoaded', () => {
    updateEventSelectors();
    generateReport();
});

const generateReport = () => {
    const eventFilter = document.getElementById('reportEventFilter').value;
    const funds = Storage.get('funds') || [];
    const events = Storage.get('events') || [];
    const entries = Storage.get('entries') || [];
    const sponsors = Storage.get('sponsors') || [];
    const stalls = Storage.get('stalls') || [];

    let filteredFunds = funds;
    let filteredEvents = events;
    let filteredEntries = entries;

    if (eventFilter !== 'all') {
        const selectedEvent = events.find(e => e.id === parseInt(eventFilter));
        if (selectedEvent) {
            filteredFunds = funds.filter(f => 
                f.description && f.description.toLowerCase().includes(selectedEvent.name.toLowerCase())
            );
            filteredEntries = entries.filter(e => e.eventName === selectedEvent.name);
            filteredEvents = [selectedEvent];
        }
    }

    renderFinancialCharts(filteredFunds);
    renderCrowdCharts(filteredEntries, events);
    renderEventSummary(filteredEvents, funds, entries, stalls);
    renderKeyMetrics(events, funds, entries, sponsors);
};

const renderFinancialCharts = (funds) => {
    const income = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const expenses = funds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);

    // Income vs Expenses
    const financialCtx = document.getElementById('financialChart');
    if (financialCtx) {
        if (charts.financial) charts.financial.destroy();
        charts.financial = new Chart(financialCtx, {
            type: 'doughnut',
            data: {
                labels: ['Income', 'Expenses'],
                datasets: [{
                    data: [income, expenses],
                    backgroundColor: ['#10b981', '#ef4444']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    // Income Sources
    const incomeSources = {};
    funds.filter(f => f.type === 'income').forEach(f => {
        incomeSources[f.source] = (incomeSources[f.source] || 0) + f.amount;
    });

    const incomeCtx = document.getElementById('incomeSourcesChart');
    if (incomeCtx) {
        if (charts.income) charts.income.destroy();
        charts.income = new Chart(incomeCtx, {
            type: 'pie',
            data: {
                labels: Object.keys(incomeSources),
                datasets: [{
                    data: Object.values(incomeSources),
                    backgroundColor: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    // Expense Categories
    const expenseCategories = {};
    funds.filter(f => f.type === 'expense').forEach(f => {
        expenseCategories[f.source] = (expenseCategories[f.source] || 0) + f.amount;
    });

    const expenseCtx = document.getElementById('expenseCategoriesChart');
    if (expenseCtx) {
        if (charts.expense) charts.expense.destroy();
        charts.expense = new Chart(expenseCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(expenseCategories),
                datasets: [{
                    label: 'Amount (₹)',
                    data: Object.values(expenseCategories),
                    backgroundColor: '#ef4444'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
};

const renderCrowdCharts = (entries, events) => {
    const eventEntries = {};
    entries.forEach(entry => {
        eventEntries[entry.eventName] = (eventEntries[entry.eventName] || 0) + 1;
    });

    const crowdCtx = document.getElementById('crowdChart');
    if (crowdCtx) {
        if (charts.crowd) charts.crowd.destroy();
        charts.crowd = new Chart(crowdCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(eventEntries).length > 0 ? Object.keys(eventEntries) : ['No Data'],
                datasets: [{
                    label: 'Entries',
                    data: Object.keys(eventEntries).length > 0 ? Object.values(eventEntries) : [0],
                    backgroundColor: '#6366f1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    // Entry Timeline
    const timelineData = {};
    entries.forEach(entry => {
        const date = new Date(entry.timestamp).toLocaleDateString('en-IN');
        timelineData[date] = (timelineData[date] || 0) + 1;
    });

    const timelineCtx = document.getElementById('entryTimelineChart');
    if (timelineCtx) {
        if (charts.timeline) charts.timeline.destroy();
        charts.timeline = new Chart(timelineCtx, {
            type: 'line',
            data: {
                labels: Object.keys(timelineData),
                datasets: [{
                    label: 'Entries',
                    data: Object.values(timelineData),
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
};

const renderEventSummary = (events, funds, entries, stalls) => {
    const container = document.getElementById('eventSummary');
    
    if (events.length === 0) {
        container.innerHTML = '<p class="empty-state">No events to display</p>';
        return;
    }

    container.innerHTML = events.map(event => {
        const eventFunds = funds.filter(f => 
            (f.description && f.description.toLowerCase().includes(event.name.toLowerCase()))
        );
        const eventIncome = eventFunds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
        const eventExpenses = eventFunds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
        const eventEntriesCount = entries.filter(e => e.eventName === event.name).length;
        const eventStalls = stalls.filter(s => s.eventId === event.id).length;
        const eventStallRevenue = stalls.filter(s => s.eventId === event.id).reduce((sum, s) => sum + s.amount, 0);

        return `
            <div class="summary-card-detailed">
                <div class="summary-header">
                    <h3>${event.name}</h3>
                    <span class="event-date-badge">${formatDate(event.date)}</span>
                </div>
                <div class="summary-content">
                    <div class="summary-row">
                        <div class="summary-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${event.venue}</span>
                        </div>
                        <div class="summary-item">
                            <i class="fas fa-clock"></i>
                            <span>${event.time}</span>
                        </div>
                    </div>
                    <div class="summary-metrics">
                        <div class="metric">
                            <span class="metric-label">Income</span>
                            <span class="metric-value income">${formatCurrency(eventIncome)}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Expenses</span>
                            <span class="metric-value expense">${formatCurrency(eventExpenses)}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Balance</span>
                            <span class="metric-value">${formatCurrency(eventIncome - eventExpenses)}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Attendees</span>
                            <span class="metric-value">${eventEntriesCount}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Stalls</span>
                            <span class="metric-value">${eventStalls}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Stall Revenue</span>
                            <span class="metric-value">${formatCurrency(eventStallRevenue)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
};

const renderKeyMetrics = (events, funds, entries, sponsors) => {
    const totalIncome = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const totalEntries = entries.length;
    const activeSponsors = sponsors.filter(s => s.amount > 0).length;

    document.getElementById('metricTotalEvents').textContent = events.length;
    document.getElementById('metricTotalRevenue').textContent = formatCurrency(totalIncome);
    document.getElementById('metricTotalAttendees').textContent = totalEntries;
    document.getElementById('metricTotalSponsors').textContent = activeSponsors;
};

window.generateReport = generateReport;
