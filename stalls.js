document.addEventListener('DOMContentLoaded', () => {
    updateEventSelectors();
    renderStalls();
    updateStallStats();
});

const renderStalls = () => {
    const stalls = Storage.get('stalls') || [];
    const events = Storage.get('events') || [];
    const eventFilter = document.getElementById('stallEventFilter')?.value || 'all';
    const typeFilter = document.getElementById('stallTypeFilter')?.value || 'all';
    const container = document.getElementById('stallsGrid');

    let filteredStalls = stalls;

    if (eventFilter !== 'all') {
        filteredStalls = filteredStalls.filter(s => s.eventId === parseInt(eventFilter));
    }

    if (typeFilter !== 'all') {
        filteredStalls = filteredStalls.filter(s => s.type === typeFilter);
    }

    if (filteredStalls.length === 0) {
        container.innerHTML = `
            <div class="empty-state-large">
                <i class="fas fa-store-slash"></i>
                <h3>No stalls booked yet</h3>
                <p>Start booking stalls for your events</p>
                <button class="btn btn-primary" onclick="openStallModal()">
                    <i class="fas fa-plus"></i> Book First Stall
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredStalls.map(stall => {
        const event = events.find(e => e.id === stall.eventId);
        const typeIcons = {
            food: 'fa-utensils',
            retail: 'fa-shopping-bag',
            services: 'fa-concierge-bell',
            other: 'fa-store'
        };
        const typeColors = {
            food: '#f59e0b',
            retail: '#6366f1',
            services: '#10b981',
            other: '#6b7280'
        };

        return `
            <div class="stall-card">
                <div class="stall-card-header">
                    <div class="stall-type-badge" style="background: ${typeColors[stall.type]}20; color: ${typeColors[stall.type]}">
                        <i class="fas ${typeIcons[stall.type]}"></i>
                        <span>${stall.type.charAt(0).toUpperCase() + stall.type.slice(1)}</span>
                    </div>
                    <div class="stall-amount">${formatCurrency(stall.amount)}</div>
                </div>
                <div class="stall-card-body">
                    <h3>${stall.vendorName}</h3>
                    <div class="stall-details">
                        <div class="detail-item">
                            <i class="fas fa-calendar"></i>
                            <span>${event ? event.name : 'Unknown Event'}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${event ? event.venue : 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-phone"></i>
                            <span>${stall.contact}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    updateStallStats();
};

const updateStallStats = () => {
    const stalls = Storage.get('stalls') || [];
    const events = Storage.get('events') || [];
    const totalRevenue = stalls.reduce((sum, s) => sum + s.amount, 0);
    const eventsWithStalls = new Set(stalls.map(s => s.eventId)).size;

    document.getElementById('totalStallsCount').textContent = stalls.length;
    document.getElementById('totalStallRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('eventsWithStalls').textContent = eventsWithStalls;
};

const openStallModal = () => {
    const modal = document.getElementById('stallModal');
    const eventSelect = document.getElementById('stallEvent');
    const events = Storage.get('events') || [];
    
    eventSelect.innerHTML = '<option value="">Select Event</option>' + 
        events.map(e => `<option value="${e.id}">${e.name} - ${formatDate(e.date)}</option>`).join('');
    
    document.getElementById('stallForm').reset();
    openModal('stallModal');
};

const bookStall = (e) => {
    e.preventDefault();
    const stalls = Storage.get('stalls') || [];
    const stallData = {
        eventId: parseInt(document.getElementById('stallEvent').value),
        vendorName: document.getElementById('vendorName').value,
        contact: document.getElementById('vendorContact').value,
        type: document.getElementById('stallType').value,
        amount: parseFloat(document.getElementById('stallAmount').value)
    };

    const newId = stalls.length > 0 ? Math.max(...stalls.map(s => s.id || 0)) + 1 : 1;
    stalls.push({ id: newId, ...stallData });

    // Add income record
    const funds = Storage.get('funds') || [];
    const fundId = funds.length > 0 ? Math.max(...funds.map(f => f.id)) + 1 : 1;
    funds.push({
        id: fundId,
        date: new Date().toISOString().split('T')[0],
        type: 'income',
        source: 'stall',
        description: `Stall booking by ${stallData.vendorName}`,
        amount: stallData.amount
    });

    Storage.set('stalls', stalls);
    Storage.set('funds', funds);
    closeModal('stallModal');
    renderStalls();
    updateStallStats();
};

window.openStallModal = openStallModal;
window.bookStall = bookStall;
window.renderStalls = renderStalls;
