let fundsChart = null;

document.addEventListener('DOMContentLoaded', () => {
    renderFunds();
    renderFundsChart();
});

const renderFunds = () => {
    const funds = Storage.get('funds') || [];
    const filter = document.getElementById('fundFilter').value;
    const search = document.getElementById('fundSearch')?.value.toLowerCase() || '';
    const tbody = document.getElementById('fundsTableBody');
    
    let filteredFunds = funds;
    
    if (filter !== 'all') {
        filteredFunds = filteredFunds.filter(f => f.type === filter);
    }
    
    if (search) {
        filteredFunds = filteredFunds.filter(f => 
            f.description.toLowerCase().includes(search) ||
            f.source.toLowerCase().includes(search)
        );
    }
    
    // Sort by date (newest first)
    filteredFunds.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const totalCollected = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const totalExpenses = funds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
    const balance = totalCollected - totalExpenses;

    document.getElementById('totalCollected').textContent = formatCurrency(totalCollected);
    document.getElementById('totalExpenses').textContent = formatCurrency(totalExpenses);
    document.getElementById('balance').textContent = formatCurrency(balance);

    if (filteredFunds.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No transactions found</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filteredFunds.map(fund => `
        <tr>
            <td>${formatDate(fund.date)}</td>
            <td><span class="badge ${fund.type === 'income' ? 'badge-income' : 'badge-expense'}">${fund.type === 'income' ? 'Income' : 'Expense'}</span></td>
            <td><span class="source-tag">${fund.source}</span></td>
            <td>${fund.description}</td>
            <td class="${fund.type === 'income' ? 'amount-income' : 'amount-expense'}">${fund.type === 'income' ? '+' : '-'}${formatCurrency(fund.amount)}</td>
            <td>
                <button class="btn btn-danger btn-small" onclick="deleteFund(${fund.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    renderFundsChart();
};

const renderFundsChart = () => {
    const funds = Storage.get('funds') || [];
    const income = funds.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
    const expenses = funds.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
    
    const ctx = document.getElementById('fundsChart');
    if (!ctx) return;

    if (fundsChart) {
        fundsChart.destroy();
    }

    fundsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Income', 'Expenses', 'Balance'],
            datasets: [{
                label: 'Amount (₹)',
                data: [income, expenses, income - expenses],
                backgroundColor: ['#10b981', '#ef4444', '#6366f1'],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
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
                            return '₹' + value.toLocaleString('en-IN');
                        }
                    }
                }
            }
        }
    });
};

const openFundModal = (type) => {
    const modal = document.getElementById('fundModal');
    const form = document.getElementById('fundForm');
    document.getElementById('fundType').value = type;
    document.getElementById('fundModalTitle').innerHTML = type === 'income' 
        ? '<i class="fas fa-arrow-down"></i> Add Income' 
        : '<i class="fas fa-arrow-up"></i> Add Expense';
    
    const sourceLabel = document.getElementById('fundSourceLabel');
    const sourceSelect = document.getElementById('fundSource');
    
    if (type === 'income') {
        sourceLabel.innerHTML = '<i class="fas fa-tag"></i> Source';
        sourceSelect.innerHTML = `
            <option value="sponsor">Sponsor</option>
            <option value="stall">Stall Booking</option>
            <option value="college">College</option>
            <option value="ticket">Ticket Sales</option>
            <option value="other">Other</option>
        `;
    } else {
        sourceLabel.innerHTML = '<i class="fas fa-tag"></i> Category';
        sourceSelect.innerHTML = `
            <option value="venue">Venue</option>
            <option value="equipment">Equipment</option>
            <option value="catering">Catering</option>
            <option value="marketing">Marketing</option>
            <option value="staff">Staff</option>
            <option value="other">Other</option>
        `;
    }

    form.reset();
    document.getElementById('fundId').value = '';
    document.getElementById('fundDate').value = new Date().toISOString().split('T')[0];
    openModal('fundModal');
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
    if (confirm('Are you sure you want to delete this transaction?')) {
        const funds = Storage.get('funds') || [];
        const filtered = funds.filter(f => f.id !== id);
        Storage.set('funds', filtered);
        renderFunds();
    }
};

window.openFundModal = openFundModal;
window.saveFund = saveFund;
window.deleteFund = deleteFund;
window.renderFunds = renderFunds;
