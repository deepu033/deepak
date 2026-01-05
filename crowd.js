document.addEventListener('DOMContentLoaded', () => {
    updateEventSelectors();
    renderEntryLog();
    updateCrowdStats();
});

const updateCrowdStats = () => {
    const entries = Storage.get('entries') || [];
    const events = Storage.get('events') || [];
    const today = new Date().toISOString().split('T')[0];
    const activeEvents = events.filter(e => e.date === today).length;
    const uniquePasses = new Set(entries.map(e => e.passId)).size;

    document.getElementById('totalPasses').textContent = uniquePasses;
    document.getElementById('totalEntries').textContent = entries.length;
    document.getElementById('activeEvents').textContent = activeEvents;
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
        passId: Math.random().toString(36).substring(7).toUpperCase()
    };

    const qrData = JSON.stringify(passData);
    const container = document.getElementById('qrDisplay');

    container.innerHTML = '<h4>QR Pass Generated</h4>';
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    QRCode.toCanvas(canvas, qrData, {
        width: 300,
        margin: 2,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    }, (error) => {
        if (error) {
            console.error(error);
            container.innerHTML = '<p class="error">Error generating QR code</p>';
        } else {
            container.innerHTML += `
                <div class="qr-info">
                    <p><strong>Event:</strong> ${event.name}</p>
                    <p><strong>Date:</strong> ${formatDate(event.date)}</p>
                    <p><strong>Pass ID:</strong> ${passData.passId}</p>
                    <p class="qr-note"><i class="fas fa-info-circle"></i> Share this QR code with attendees</p>
                </div>
            `;
        }
    });
};

const openScannerModal = () => {
    openModal('scannerModal');
    document.getElementById('scannerStatus').textContent = '';
};

const simulateScan = () => {
    const events = Storage.get('events') || [];
    const todayEvents = events.filter(e => e.date === new Date().toISOString().split('T')[0]);
    
    if (todayEvents.length === 0) {
        document.getElementById('scannerStatus').innerHTML = '<span class="error">No events scheduled for today</span>';
        return;
    }

    const randomEvent = todayEvents[Math.floor(Math.random() * todayEvents.length)];
    const entries = Storage.get('entries') || [];
    const newEntry = {
        id: entries.length > 0 ? Math.max(...entries.map(e => e.id)) + 1 : 1,
        passId: 'PASS' + Math.random().toString(36).substring(7).toUpperCase(),
        eventName: randomEvent.name,
        timestamp: new Date().toISOString(),
        status: 'valid'
    };
    
    entries.push(newEntry);
    Storage.set('entries', entries);
    
    document.getElementById('scannerStatus').innerHTML = `
        <div class="scan-success">
            <i class="fas fa-check-circle"></i>
            <div>
                <strong>Entry Validated!</strong>
                <p>Event: ${randomEvent.name}</p>
                <p>Pass ID: ${newEntry.passId}</p>
                <p>Time: ${new Date().toLocaleString()}</p>
            </div>
        </div>
    `;
    
    renderEntryLog();
    updateCrowdStats();
    
    setTimeout(() => {
        closeModal('scannerModal');
    }, 3000);
};

const renderEntryLog = () => {
    const entries = Storage.get('entries') || [];
    const eventFilter = document.getElementById('entryEventFilter')?.value || 'all';
    const container = document.getElementById('entryLog');

    let filteredEntries = entries;
    if (eventFilter !== 'all') {
        const events = Storage.get('events') || [];
        const event = events.find(e => e.id === parseInt(eventFilter));
        if (event) {
            filteredEntries = entries.filter(e => e.eventName === event.name);
        }
    }

    // Sort by timestamp (newest first)
    filteredEntries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (filteredEntries.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>No entries recorded yet</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredEntries.map(entry => {
        const entryDate = new Date(entry.timestamp);
        return `
            <div class="log-entry">
                <div class="log-entry-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="log-entry-content">
                    <div class="log-entry-header">
                        <strong>${entry.eventName}</strong>
                        <span class="log-pass-id">Pass: ${entry.passId}</span>
                    </div>
                    <div class="log-entry-time">
                        <i class="fas fa-clock"></i>
                        ${entryDate.toLocaleString('en-IN')}
                    </div>
                </div>
                <div class="log-entry-status">
                    <span class="badge badge-success">Valid</span>
                </div>
            </div>
        `;
    }).join('');
};

window.generateQRPass = generateQRPass;
window.openScannerModal = openScannerModal;
window.simulateScan = simulateScan;
window.renderEntryLog = renderEntryLog;
