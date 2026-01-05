// Data Storage (using localStorage)
const Storage = {
    get: (key) => {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    set: (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    }
};

// Initialize default data
const initializeData = () => {
    if (!Storage.get('events')) {
        Storage.set('events', [
            {
                id: 1,
                name: 'Tech Fest 2024',
                date: '2024-12-15',
                time: '09:00',
                venue: 'Main Auditorium',
                organizer: 'Computer Science Department',
                description: 'Annual technology festival showcasing innovations'
            },
            {
                id: 2,
                name: 'Cultural Night',
                date: '2024-12-20',
                time: '18:00',
                venue: 'Open Air Theatre',
                organizer: 'Cultural Committee',
                description: 'An evening of music, dance, and performances'
            }
        ]);
    }

    if (!Storage.get('funds')) {
        Storage.set('funds', [
            {
                id: 1,
                date: '2024-11-01',
                type: 'income',
                source: 'sponsor',
                description: 'Tech Corp Sponsorship',
                amount: 50000
            },
            {
                id: 2,
                date: '2024-11-05',
                type: 'expense',
                source: 'venue',
                description: 'Auditorium booking',
                amount: 10000
            }
        ]);
    }

    if (!Storage.get('stalls')) {
        Storage.set('stalls', []);
    }

    if (!Storage.get('sponsors')) {
        Storage.set('sponsors', [
            {
                id: 1,
                name: 'Tech Corp',
                contact: 'John Doe',
                email: 'john@techcorp.com',
                phone: '9876543210',
                industry: 'Technology',
                amount: 50000
            }
        ]);
    }

    if (!Storage.get('entries')) {
        Storage.set('entries', []);
    }
};

// Initialize on load
initializeData();

// Event Management
let currentEventId = null;

const renderEvents = () => {
    const events = Storage.get('events') || [];
    const filter = document.getElementById('eventFilter').value;
    const container = document.getElementById('eventsGrid');

    let filteredEvents = events;
    if (filter === 'upcoming') {
        const today = new Date().toISOString().split('T')[0];
        filteredEvents = events.filter(e => e.date >= today);
    } else if (filter === 'past') {
        const today = new Date().toISOString().split('T')[0];
        filteredEvents = events.filter(e => e.date < today);
    }

    container.innerHTML = filteredEvents.map(event => `
        <div class="event-card">
            <h3>${event.name}</h3>
            <div class="event-date">📅 ${new Date(event.date).toLocaleDateString()} at ${event.time}</div>
            <div class="event-venue">📍 ${event.venue}</div>
            <div class="event-organizer">👤 ${event.organizer}</div>
            ${event.description ? `<p style="margin-top: 0.5rem; color: var(--text-light);">${event.description}</p>` : ''}
            <div class="event-actions">
                <button class="btn btn-primary btn-small" onclick="editEvent(${event.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteEvent(${event.id})">Delete</button>
            </div>
        </div>
    `).join('');

    // Update event selectors
    updateEventSelectors();
};

const openEventModal = (eventId = null) => {
    currentEventId = eventId;
    const modal = document.getElementById('eventModal');
    const form = document.getElementById('eventForm');

    if (eventId) {
        const events = Storage.get('events') || [];
        const event = events.find(e => e.id === eventId);
        if (event) {
            document.getElementById('eventId').value = event.id;
            document.getElementById('eventName').value = event.name;
            document.getElementById('eventDate').value = event.date;
            document.getElementById('eventTime').value = event.time;
            document.getElementById('eventVenue').value = event.venue;
            document.getElementById('eventOrganizer').value = event.organizer;
            document.getElementById('eventDescription').value = event.description || '';
        }
    } else {
        form.reset();
        document.getElementById('eventId').value = '';
    }

    modal.style.display = 'block';
};

const saveEvent = (e) => {
    e.preventDefault();
    const events = Storage.get('events') || [];
    const eventId = document.getElementById('eventId').value;
    const eventData = {
        name: document.getElementById('eventName').value,
        date: document.getElementById('eventDate').value,
        time: document.getElementById('eventTime').value,
        venue: document.getElementById('eventVenue').value,
        organizer: document.getElementById('eventOrganizer').value,
        description: document.getElementById('eventDescription').value
    };

    if (eventId) {
        const index = events.findIndex(e => e.id === parseInt(eventId));
        if (index !== -1) {
            events[index] = { ...events[index], ...eventData };
        }
    } else {
        const newId = events.length > 0 ? Math.max(...events.map(e => e.id)) + 1 : 1;
        events.push({ id: newId, ...eventData });
    }

    Storage.set('events', events);
    closeModal('eventModal');
    renderEvents();
};

const editEvent = (id) => {
    openEventModal(id);
};

const deleteEvent = (id) => {
    if (confirm('Are you sure you want to delete this event?')) {
        const events = Storage.get('events') || [];
        const filtered = events.filter(e => e.id !== id);
        Storage.set('events', filtered);
        renderEvents();
    }
};

// Fund Management
const renderFunds = () => {
    const funds = Storage.get('funds') || [];
    const tbody = document.getElementById('fundsTableBody');
    
    const totalCollected = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const totalExpenses = funds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
    const balance = totalCollected - totalExpenses;

    document.getElementById('totalCollected').textContent = `₹${totalCollected.toLocaleString()}`;
    document.getElementById('totalExpenses').textContent = `₹${totalExpenses.toLocaleString()}`;
    document.getElementById('balance').textContent = `₹${balance.toLocaleString()}`;

    tbody.innerHTML = funds.map(fund => `
        <tr>
            <td>${new Date(fund.date).toLocaleDateString()}</td>
            <td><span class="badge ${fund.type === 'income' ? 'badge-income' : 'badge-expense'}">${fund.type === 'income' ? 'Income' : 'Expense'}</span></td>
            <td>${fund.source}</td>
            <td>${fund.description}</td>
            <td>₹${fund.amount.toLocaleString()}</td>
            <td>
                <button class="btn btn-danger btn-small" onclick="deleteFund(${fund.id})">Delete</button>
            </td>
        </tr>
    `).join('');
};

const openFundModal = (type) => {
    const modal = document.getElementById('fundModal');
    const form = document.getElementById('fundForm');
    document.getElementById('fundType').value = type;
    document.getElementById('fundModalTitle').textContent = type === 'income' ? 'Add Income' : 'Add Expense';
    
    const sourceLabel = document.getElementById('fundSourceLabel');
    const sourceSelect = document.getElementById('fundSource');
    
    if (type === 'income') {
        sourceLabel.textContent = 'Source';
        sourceSelect.innerHTML = `
            <option value="sponsor">Sponsor</option>
            <option value="stall">Stall Booking</option>
            <option value="college">College</option>
            <option value="other">Other</option>
        `;
    } else {
        sourceLabel.textContent = 'Category';
        sourceSelect.innerHTML = `
            <option value="venue">Venue</option>
            <option value="equipment">Equipment</option>
            <option value="catering">Catering</option>
            <option value="marketing">Marketing</option>
            <option value="other">Other</option>
        `;
    }

    form.reset();
    document.getElementById('fundId').value = '';
    document.getElementById('fundDate').value = new Date().toISOString().split('T')[0];
    modal.style.display = 'block';
};

const saveFund = (e) => {
    e.preventDefault();
    const funds = Storage.get('funds') || [];
    const fundId = document.getElementById('fundId').value;
    const fundData = {
        date: document.getElementById('fundDate').value,
        type: document.getElementById('fundType').value,
        source: document.getElementById('fundSource').value,
        description: document.getElementById('fundDescription').value,
        amount: parseFloat(document.getElementById('fundAmount').value)
    };

    if (fundId) {
        const index = funds.findIndex(f => f.id === parseInt(fundId));
        if (index !== -1) {
            funds[index] = { ...funds[index], ...fundData };
        }
    } else {
        const newId = funds.length > 0 ? Math.max(...funds.map(f => f.id)) + 1 : 1;
        funds.push({ id: newId, ...fundData });
    }

    Storage.set('funds', funds);
    closeModal('fundModal');
    renderFunds();
};

const deleteFund = (id) => {
    if (confirm('Are you sure you want to delete this record?')) {
        const funds = Storage.get('funds') || [];
        const filtered = funds.filter(f => f.id !== id);
        Storage.set('funds', filtered);
        renderFunds();
    }
};

// Stall Booking
const renderStalls = () => {
    const stalls = Storage.get('stalls') || [];
    const events = Storage.get('events') || [];
    const container = document.getElementById('stallsGrid');

    if (stalls.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                <p style="color: var(--text-light); margin-bottom: 1rem;">No stalls booked yet</p>
                <button class="btn btn-primary" onclick="openStallModal()">Book First Stall</button>
            </div>
        `;
        return;
    }

    container.innerHTML = stalls.map(stall => {
        const event = events.find(e => e.id === stall.eventId);
        return `
            <div class="stall-card">
                <h4>${stall.vendorName}</h4>
                <div class="stall-info">Event: ${event ? event.name : 'Unknown'}</div>
                <div class="stall-info">Type: ${stall.type}</div>
                <div class="stall-info">Contact: ${stall.contact}</div>
                <div class="stall-amount">₹${stall.amount.toLocaleString()}</div>
            </div>
        `;
    }).join('');

    // Add book stall button
    const bookButton = document.createElement('div');
    bookButton.style.gridColumn = '1/-1';
    bookButton.style.textAlign = 'center';
    bookButton.innerHTML = `<button class="btn btn-primary" onclick="openStallModal()">+ Book Another Stall</button>`;
    container.appendChild(bookButton);
};

const openStallModal = () => {
    const modal = document.getElementById('stallModal');
    const eventSelect = document.getElementById('stallEvent');
    const events = Storage.get('events') || [];
    
    eventSelect.innerHTML = '<option value="">Select Event</option>' + 
        events.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
    
    document.getElementById('stallForm').reset();
    modal.style.display = 'block';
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
    renderFunds();
};

// Sponsor Management
const renderSponsors = () => {
    const sponsors = Storage.get('sponsors') || [];
    const container = document.getElementById('sponsorsGrid');

    container.innerHTML = sponsors.map(sponsor => `
        <div class="sponsor-card">
            <h3>${sponsor.name}</h3>
            <div class="sponsor-industry">Industry: ${sponsor.industry}</div>
            <div>Contact: ${sponsor.contact}</div>
            <div>Email: ${sponsor.email}</div>
            <div>Phone: ${sponsor.phone}</div>
            ${sponsor.amount ? `<div class="sponsor-amount">Contributed: ₹${sponsor.amount.toLocaleString()}</div>` : ''}
            <div class="event-actions" style="margin-top: 1rem;">
                <button class="btn btn-primary btn-small" onclick="editSponsor(${sponsor.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteSponsor(${sponsor.id})">Delete</button>
            </div>
        </div>
    `).join('');
};

const openSponsorModal = (sponsorId = null) => {
    const modal = document.getElementById('sponsorModal');
    const form = document.getElementById('sponsorForm');

    if (sponsorId) {
        const sponsors = Storage.get('sponsors') || [];
        const sponsor = sponsors.find(s => s.id === sponsorId);
        if (sponsor) {
            document.getElementById('sponsorId').value = sponsor.id;
            document.getElementById('sponsorName').value = sponsor.name;
            document.getElementById('sponsorContact').value = sponsor.contact;
            document.getElementById('sponsorEmail').value = sponsor.email;
            document.getElementById('sponsorPhone').value = sponsor.phone;
            document.getElementById('sponsorIndustry').value = sponsor.industry;
            document.getElementById('sponsorAmount').value = sponsor.amount || '';
        }
    } else {
        form.reset();
        document.getElementById('sponsorId').value = '';
    }

    modal.style.display = 'block';
};

const saveSponsor = (e) => {
    e.preventDefault();
    const sponsors = Storage.get('sponsors') || [];
    const sponsorId = document.getElementById('sponsorId').value;
    const sponsorData = {
        name: document.getElementById('sponsorName').value,
        contact: document.getElementById('sponsorContact').value,
        email: document.getElementById('sponsorEmail').value,
        phone: document.getElementById('sponsorPhone').value,
        industry: document.getElementById('sponsorIndustry').value,
        amount: parseFloat(document.getElementById('sponsorAmount').value) || 0
    };

    if (sponsorId) {
        const index = sponsors.findIndex(s => s.id === parseInt(sponsorId));
        if (index !== -1) {
            sponsors[index] = { ...sponsors[index], ...sponsorData };
        }
    } else {
        const newId = sponsors.length > 0 ? Math.max(...sponsors.map(s => s.id)) + 1 : 1;
        sponsors.push({ id: newId, ...sponsorData });
    }

    Storage.set('sponsors', sponsors);
    closeModal('sponsorModal');
    renderSponsors();
};

const editSponsor = (id) => {
    openSponsorModal(id);
};

const deleteSponsor = (id) => {
    if (confirm('Are you sure you want to delete this sponsor?')) {
        const sponsors = Storage.get('sponsors') || [];
        const filtered = sponsors.filter(s => s.id !== id);
        Storage.set('sponsors', filtered);
        renderSponsors();
    }
};

// AI Suggestions (simulated)
const getAISuggestions = () => {
    const sponsors = Storage.get('sponsors') || [];
    const events = Storage.get('events') || [];
    const container = document.getElementById('aiSuggestions');

    // Simulate AI suggestions based on existing data
    const industries = [...new Set(sponsors.map(s => s.industry))];
    const suggestions = [
        {
            company: 'Local Tech Startup',
            industry: 'Technology',
            reason: 'Similar to existing sponsors in your database',
            potential: 'High'
        },
        {
            company: 'Food & Beverage Co.',
            industry: 'Food & Beverage',
            reason: 'Good fit for events with food stalls',
            potential: 'Medium'
        },
        {
            company: 'Media House',
            industry: 'Media',
            reason: 'Can help with event promotion',
            potential: 'High'
        }
    ];

    container.innerHTML = `
        <h3>🤖 AI-Powered Sponsor Suggestions</h3>
        ${suggestions.map(s => `
            <div class="suggestion-item">
                <strong>${s.company}</strong> (${s.industry})<br>
                <small>${s.reason} - Potential: ${s.potential}</small>
            </div>
        `).join('')}
    `;
};

// QR Code Management
const updateEventSelectors = () => {
    const events = Storage.get('events') || [];
    const selectors = ['eventSelectForQR', 'reportEventFilter'];
    
    selectors.forEach(selectorId => {
        const selector = document.getElementById(selectorId);
        if (selector) {
            const currentValue = selector.value;
            selector.innerHTML = '<option value="all">All Events</option>' + 
                events.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
            if (currentValue) selector.value = currentValue;
        }
    });
};

const generateQRPass = () => {
    const eventId = document.getElementById('eventSelectForQR').value;
    if (!eventId || eventId === '') {
        alert('Please select an event');
        return;
    }

    const events = Storage.get('events') || [];
    const event = events.find(e => e.id === parseInt(eventId));
    if (!event) return;

    const passData = {
        eventId: event.id,
        eventName: event.name,
        date: event.date,
        time: Date.now(),
        passId: Math.random().toString(36).substring(7)
    };

    const qrData = JSON.stringify(passData);
    const container = document.getElementById('qrDisplay');

    container.innerHTML = '<h3>QR Pass</h3>';
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    QRCode.toCanvas(canvas, qrData, {
        width: 300,
        margin: 2
    }, (error) => {
        if (error) {
            console.error(error);
            container.innerHTML = '<p>Error generating QR code</p>';
        } else {
            container.innerHTML += `<p style="margin-top: 1rem;">Event: ${event.name}</p>`;
            container.innerHTML += `<p>Pass ID: ${passData.passId}</p>`;
        }
    });
};

const openScannerModal = () => {
    const modal = document.getElementById('scannerModal');
    modal.style.display = 'block';
    
    // Simple QR scanner simulation (in production, use a proper QR scanner library)
    const status = document.getElementById('scannerStatus');
    status.textContent = 'Scanner ready. In a real implementation, this would use device camera.';
    
    // Simulate scanning
    setTimeout(() => {
        const entries = Storage.get('entries') || [];
        const newEntry = {
            id: entries.length + 1,
            passId: 'demo123',
            eventName: 'Tech Fest 2024',
            timestamp: new Date().toISOString()
        };
        entries.push(newEntry);
        Storage.set('entries', entries);
        renderEntryLog();
        status.textContent = 'QR Code scanned successfully!';
        setTimeout(() => closeModal('scannerModal'), 2000);
    }, 2000);
};

const renderEntryLog = () => {
    const entries = Storage.get('entries') || [];
    const container = document.getElementById('entryLog');

    if (entries.length === 0) {
        container.innerHTML = '<p style="color: var(--text-light);">No entries yet</p>';
        return;
    }

    container.innerHTML = entries.map(entry => `
        <div class="log-entry">
            <div>
                <strong>${entry.eventName}</strong><br>
                <span class="log-time">Pass ID: ${entry.passId}</span>
            </div>
            <div class="log-time">${new Date(entry.timestamp).toLocaleString()}</div>
        </div>
    `).reverse().join('');
};

// Reports & Analytics
const generateReport = () => {
    const eventFilter = document.getElementById('reportEventFilter').value;
    const funds = Storage.get('funds') || [];
    const events = Storage.get('events') || [];
    const entries = Storage.get('entries') || [];

    // Financial Chart
    const income = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const expenses = funds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);

    const financialCtx = document.getElementById('financialChart').getContext('2d');
    new Chart(financialCtx, {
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
            maintainAspectRatio: true
        }
    });

    // Crowd Chart
    const crowdCtx = document.getElementById('crowdChart').getContext('2d');
    const eventEntries = {};
    entries.forEach(entry => {
        eventEntries[entry.eventName] = (eventEntries[entry.eventName] || 0) + 1;
    });

    new Chart(crowdCtx, {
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
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Event Summary
    const summary = document.getElementById('eventSummary');
    summary.innerHTML = events.map(event => {
        const eventFunds = funds.filter(f => 
            (f.description && f.description.toLowerCase().includes(event.name.toLowerCase()))
        );
        const eventIncome = eventFunds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
        const eventExpenses = eventFunds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
        const eventEntriesCount = entries.filter(e => e.eventName === event.name).length;

        return `
            <div class="summary-item">
                <h4>${event.name}</h4>
                <p>Date: ${new Date(event.date).toLocaleDateString()}</p>
                <p>Income: ₹${eventIncome.toLocaleString()}</p>
                <p>Expenses: ₹${eventExpenses.toLocaleString()}</p>
                <p>Entries: ${eventEntriesCount}</p>
            </div>
        `;
    }).join('');
};

// Modal Functions
const closeModal = (modalId) => {
    document.getElementById(modalId).style.display = 'none';
};

// Close modals when clicking outside
window.onclick = (event) => {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
};

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Mobile menu toggle
document.querySelector('.mobile-menu-toggle')?.addEventListener('click', () => {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    renderEvents();
    renderFunds();
    renderStalls();
    renderSponsors();
    renderEntryLog();
    updateEventSelectors();
    generateReport();
});

// Make functions globally available
window.openEventModal = openEventModal;
window.saveEvent = saveEvent;
window.editEvent = editEvent;
window.deleteEvent = deleteEvent;
window.openFundModal = openFundModal;
window.saveFund = saveFund;
window.deleteFund = deleteFund;
window.openStallModal = openStallModal;
window.bookStall = bookStall;
window.openSponsorModal = openSponsorModal;
window.saveSponsor = saveSponsor;
window.editSponsor = editSponsor;
window.deleteSponsor = deleteSponsor;
window.getAISuggestions = getAISuggestions;
window.generateQRPass = generateQRPass;
window.openScannerModal = openScannerModal;
window.generateReport = generateReport;
window.closeModal = closeModal;
