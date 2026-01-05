let currentEventId = null;

document.addEventListener('DOMContentLoaded', () => {
    renderEvents();
    updateEventStats();
});

const renderEvents = () => {
    const events = Storage.get('events') || [];
    const filter = document.getElementById('eventFilter').value;
    const search = document.getElementById('eventSearch')?.value.toLowerCase() || '';
    const container = document.getElementById('eventsGrid');

    let filteredEvents = events;

    // Apply search filter
    if (search) {
        filteredEvents = filteredEvents.filter(e => 
            e.name.toLowerCase().includes(search) ||
            e.venue.toLowerCase().includes(search) ||
            e.organizer.toLowerCase().includes(search)
        );
    }

    // Apply date filter
    const today = new Date().toISOString().split('T')[0];
    if (filter === 'upcoming') {
        filteredEvents = filteredEvents.filter(e => e.date >= today);
    } else if (filter === 'past') {
        filteredEvents = filteredEvents.filter(e => e.date < today);
    } else if (filter === 'today') {
        filteredEvents = filteredEvents.filter(e => e.date === today);
    }

    if (filteredEvents.length === 0) {
        container.innerHTML = `
            <div class="empty-state-large">
                <i class="fas fa-calendar-times"></i>
                <h3>No events found</h3>
                <p>${search || filter !== 'all' ? 'Try adjusting your filters' : 'Create your first event to get started'}</p>
                <button class="btn btn-primary" onclick="openEventModal()">
                    <i class="fas fa-plus"></i> Add Event
                </button>
            </div>
        `;
        return;
    }

    // Sort by date
    filteredEvents.sort((a, b) => new Date(a.date) - new Date(b.date));

    container.innerHTML = filteredEvents.map(event => {
        const eventDate = new Date(event.date);
        const isPast = eventDate < new Date().setHours(0,0,0,0);
        const isToday = event.date === today;
        const category = event.category || 'Not specified';
        const status = event.status || (isPast ? 'Completed' : 'Planned');
        const capacity = event.capacity ? `${event.capacity} expected` : 'Capacity not set';
        const budget = event.budget ? `Budget: ${formatCurrency(event.budget)}` : '';
        
        return `
            <div class="event-card ${isPast ? 'past' : ''} ${isToday ? 'today' : ''}">
                <div class="event-card-header">
                    <div class="event-date-badge-large">
                        <span class="day">${eventDate.getDate()}</span>
                        <span class="month">${eventDate.toLocaleDateString('en-IN', { month: 'short' })}</span>
                        <span class="year">${eventDate.getFullYear()}</span>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:0.4rem; align-items:flex-end;">
                        <span class="badge badge-upcoming">${category}</span>
                        <span class="badge ${status === 'Completed' ? 'badge-past' : 'badge-today'}">${status}</span>
                    </div>
                </div>
                <div class="event-card-body">
                    <h3>${event.name}</h3>
                    <div class="event-details">
                        <div class="detail-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${event.venue}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-clock"></i>
                            <span>${event.time}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-user"></i>
                            <span>${event.organizer}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-users"></i>
                            <span>${capacity}</span>
                        </div>
                        ${budget ? `
                        <div class="detail-item">
                            <i class="fas fa-rupee-sign"></i>
                            <span>${budget}</span>
                        </div>` : ''}
                    </div>
                    ${event.description ? `<p class="event-description">${event.description}</p>` : ''}
                </div>
                <div class="event-card-actions">
                    <button class="btn btn-primary btn-small" onclick="editEvent(${event.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-small" onclick="deleteEvent(${event.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }).join('');

    updateEventStats();
};

const updateEventStats = () => {
    const events = Storage.get('events') || [];
    const today = new Date().toISOString().split('T')[0];
    const upcoming = events.filter(e => e.date >= today).length;
    const past = events.filter(e => e.date < today).length;

    document.getElementById('totalEventsCount').textContent = events.length;
    document.getElementById('upcomingEventsCount').textContent = upcoming;
    document.getElementById('pastEventsCount').textContent = past;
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
            document.getElementById('eventCategory').value = event.category || 'Technical';
            document.getElementById('eventStatus').value = event.status || 'Planned';
            document.getElementById('eventCapacity').value = event.capacity || '';
            document.getElementById('eventBudget').value = event.budget || '';
            document.getElementById('eventDescription').value = event.description || '';
        }
    } else {
        form.reset();
        document.getElementById('eventId').value = '';
        document.getElementById('eventDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('eventCategory').value = 'Technical';
        document.getElementById('eventStatus').value = 'Planned';
    }

    openModal('eventModal');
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
        category: document.getElementById('eventCategory').value,
        status: document.getElementById('eventStatus').value,
        capacity: document.getElementById('eventCapacity').value ? parseInt(document.getElementById('eventCapacity').value) : null,
        budget: document.getElementById('eventBudget').value ? parseFloat(document.getElementById('eventBudget').value) : null,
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

window.openEventModal = openEventModal;
window.saveEvent = saveEvent;
window.editEvent = editEvent;
window.deleteEvent = deleteEvent;
window.renderEvents = renderEvents;
