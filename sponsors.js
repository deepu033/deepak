document.addEventListener('DOMContentLoaded', () => {
    renderSponsors();
    updateSponsorStats();
    populateIndustryFilter();
});

const renderSponsors = () => {
    const sponsors = Storage.get('sponsors') || [];
    const industryFilter = document.getElementById('sponsorIndustryFilter')?.value || 'all';
    const search = document.getElementById('sponsorSearch')?.value.toLowerCase() || '';
    const container = document.getElementById('sponsorsGrid');

    let filteredSponsors = sponsors;

    if (industryFilter !== 'all') {
        filteredSponsors = filteredSponsors.filter(s => s.industry.toLowerCase() === industryFilter.toLowerCase());
    }

    if (search) {
        filteredSponsors = filteredSponsors.filter(s => 
            s.name.toLowerCase().includes(search) ||
            s.contact.toLowerCase().includes(search) ||
            s.industry.toLowerCase().includes(search)
        );
    }

    // Sort by amount (highest first)
    filteredSponsors.sort((a, b) => (b.amount || 0) - (a.amount || 0));

    if (filteredSponsors.length === 0) {
        container.innerHTML = `
            <div class="empty-state-large">
                <i class="fas fa-handshake-slash"></i>
                <h3>No sponsors found</h3>
                <p>Add sponsors or use AI suggestions to find potential sponsors</p>
                <button class="btn btn-primary" onclick="openSponsorModal()">
                    <i class="fas fa-plus"></i> Add Sponsor
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredSponsors.map((sponsor, index) => {
        const rank = index < 3 ? ['🥇', '🥈', '🥉'][index] : `#${index + 1}`;
        return `
            <div class="sponsor-card">
                <div class="sponsor-card-header">
                    <div class="sponsor-rank-badge">${rank}</div>
                    ${sponsor.amount > 0 ? `<div class="sponsor-amount-badge">${formatCurrency(sponsor.amount)}</div>` : ''}
                </div>
                <div class="sponsor-card-body">
                    <h3>${sponsor.name}</h3>
                    <div class="sponsor-industry">
                        <i class="fas fa-industry"></i>
                        <span>${sponsor.industry}</span>
                    </div>
                    <div class="sponsor-details">
                        <div class="detail-item">
                            <i class="fas fa-user"></i>
                            <span>${sponsor.contact}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-envelope"></i>
                            <span>${sponsor.email}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-phone"></i>
                            <span>${sponsor.phone}</span>
                        </div>
                    </div>
                </div>
                <div class="sponsor-card-actions">
                    <button class="btn btn-primary btn-small" onclick="editSponsor(${sponsor.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-small" onclick="deleteSponsor(${sponsor.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }).join('');
};

const updateSponsorStats = () => {
    const sponsors = Storage.get('sponsors') || [];
    const totalAmount = sponsors.reduce((sum, s) => sum + (s.amount || 0), 0);
    const industries = new Set(sponsors.map(s => s.industry)).size;

    document.getElementById('totalSponsorsCount').textContent = sponsors.length;
    document.getElementById('totalSponsorAmount').textContent = formatCurrency(totalAmount);
    document.getElementById('totalIndustries').textContent = industries;
};

const populateIndustryFilter = () => {
    const sponsors = Storage.get('sponsors') || [];
    const industries = [...new Set(sponsors.map(s => s.industry))].sort();
    const filter = document.getElementById('sponsorIndustryFilter');
    
    if (filter) {
        filter.innerHTML = '<option value="all">All Industries</option>' +
            industries.map(ind => `<option value="${ind}">${ind}</option>`).join('');
    }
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

    openModal('sponsorModal');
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
    updateSponsorStats();
    populateIndustryFilter();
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
        updateSponsorStats();
        populateIndustryFilter();
    }
};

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
            potential: 'High',
            matchScore: 95
        },
        {
            company: 'Food & Beverage Co.',
            industry: 'Food & Beverage',
            reason: 'Good fit for events with food stalls',
            potential: 'Medium',
            matchScore: 78
        },
        {
            company: 'Media House',
            industry: 'Media',
            reason: 'Can help with event promotion and coverage',
            potential: 'High',
            matchScore: 88
        },
        {
            company: 'Educational Services',
            industry: 'Education',
            reason: 'Aligned with college events and student activities',
            potential: 'High',
            matchScore: 92
        }
    ];

    container.innerHTML = `
        <div class="ai-suggestions-header">
            <h3><i class="fas fa-robot"></i> AI-Powered Sponsor Suggestions</h3>
            <p>Based on your event history and existing sponsors</p>
        </div>
        <div class="suggestions-grid">
            ${suggestions.map(s => `
                <div class="suggestion-card">
                    <div class="suggestion-header">
                        <h4>${s.company}</h4>
                        <span class="match-score">${s.matchScore}% match</span>
                    </div>
                    <div class="suggestion-body">
                        <div class="suggestion-industry">
                            <i class="fas fa-industry"></i>
                            <span>${s.industry}</span>
                        </div>
                        <p class="suggestion-reason">${s.reason}</p>
                        <div class="suggestion-potential">
                            <span class="potential-badge ${s.potential.toLowerCase()}">${s.potential} Potential</span>
                        </div>
                    </div>
                    <button class="btn btn-primary btn-small" onclick="addSuggestedSponsor('${s.company}', '${s.industry}')">
                        <i class="fas fa-plus"></i> Add to Sponsors
                    </button>
                </div>
            `).join('')}
        </div>
    `;
};

const addSuggestedSponsor = (name, industry) => {
    document.getElementById('sponsorName').value = name;
    document.getElementById('sponsorIndustry').value = industry;
    openSponsorModal();
};

window.openSponsorModal = openSponsorModal;
window.saveSponsor = saveSponsor;
window.editSponsor = editSponsor;
window.deleteSponsor = deleteSponsor;
window.getAISuggestions = getAISuggestions;
window.renderSponsors = renderSponsors;
window.addSuggestedSponsor = addSuggestedSponsor;
