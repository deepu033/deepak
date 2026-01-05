// Shared utilities and data storage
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
                name: 'Hackathon 2024',
                date: '2024-12-10',
                time: '08:00',
                venue: 'Computer Lab & Innovation Center',
                organizer: 'Computer Science Department',
                category: 'Technical',
                status: 'Registration Open',
                capacity: 200,
                budget: 150000,
                description: '48-hour coding competition where teams compete to build innovative solutions. Prizes worth ₹1,00,000. Open to all students.'
            },
            {
                id: 2,
                name: 'Tech Fest 2024',
                date: '2024-12-15',
                time: '09:00',
                venue: 'Main Auditorium',
                organizer: 'Computer Science Department',
                category: 'Technical',
                status: 'Registration Open',
                capacity: 500,
                budget: 200000,
                description: 'Annual technology festival showcasing innovations, hackathons, and project exhibitions. Features tech talks, workshops, and competitions.'
            },
            {
                id: 3,
                name: 'Cultural Fest 2024',
                date: '2024-12-22',
                time: '16:00',
                venue: 'Open Air Theatre & Sports Complex',
                organizer: 'Cultural Committee',
                category: 'Cultural',
                status: 'Planned',
                capacity: 1000,
                budget: 250000,
                description: 'Grand cultural extravaganza featuring music, dance, drama, fashion show, and various cultural competitions. Three-day celebration of arts and culture.'
            },
            {
                id: 4,
                name: 'Cultural Night',
                date: '2024-12-20',
                time: '18:00',
                venue: 'Open Air Theatre',
                organizer: 'Cultural Committee',
                category: 'Cultural',
                status: 'Planned',
                capacity: 800,
                budget: 150000,
                description: 'An evening of music, dance, drama, and cultural performances by students.'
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

// Modal Functions
const closeModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
};

const openModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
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

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Set active nav link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
});

// Format currency
const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString('en-IN')}`;
};

// Format date
const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
};

// Update event selectors
const updateEventSelectors = () => {
    const events = Storage.get('events') || [];
    const selectors = document.querySelectorAll('.event-selector');
    
    selectors.forEach(selector => {
        const currentValue = selector.value;
        selector.innerHTML = '<option value="">Select Event</option>' + 
            events.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
        if (currentValue) selector.value = currentValue;
    });
};
