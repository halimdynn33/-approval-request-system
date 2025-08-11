// Global variables
let requests = JSON.parse(localStorage.getItem('approvalRequests')) || [];
let currentEditingId = null;
let currentView = 'all'; // 'all' or 'weekly'
const ADMIN_PASSWORD = 'Atlas2025'; // In real application, this password should be stored securely

// DOM loaded functions
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Form submit event listener
    document.getElementById('requestForm').addEventListener('submit', handleFormSubmit);
    
    // File upload event listener
    document.getElementById('priceQuote').addEventListener('change', handleFileUpload);
    
    // Initial load
    renderRequests();
    
    // Add sample data (for first use)
    if (requests.length === 0) {
        addSampleData();
    }
}

// Form submit handler
async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Calculate prices with VAT (20% KDV)
    const calculatePriceWithVAT = (price) => {
        return price ? (parseFloat(price) * 1.20).toFixed(2) : 0;
    };

    const formData = {
        id: Date.now(),
        productName: document.getElementById('productName').value,
        requester: document.getElementById('requester').value,
        mainCategory: document.getElementById('mainCategory').value,
        subCategory: document.getElementById('subCategory').value,
        priceTL: parseFloat(document.getElementById('priceTL').value) || 0,
        priceTLWithVAT: calculatePriceWithVAT(document.getElementById('priceTL').value),
        priceUSD: parseFloat(document.getElementById('priceUSD').value) || 0,
        priceUSDWithVAT: calculatePriceWithVAT(document.getElementById('priceUSD').value),
        priceEUR: parseFloat(document.getElementById('priceEUR').value) || 0,
        priceEURWithVAT: calculatePriceWithVAT(document.getElementById('priceEUR').value),
        company: document.getElementById('company').value,
        status: document.getElementById('status').value,
        files: getUploadedFiles(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Validation
    if (!validateForm(formData)) {
        return;
    }
    
    // Add request to database
    const success = await DatabaseService.saveRequest(formData);
    
    if (success) {
        // Add to local array
        requests.unshift(formData);
        saveToLocalStorage();
        renderRequests();
        showNotification('Request added successfully!', 'success');
    } else {
        showNotification('Error saving request to database!', 'error');
    }
    
    // Clear form
    clearForm();
}

// Form validation
function validateForm(data) {
    if (!data.productName.trim()) {
        showNotification('Product name is required!', 'error');
        return false;
    }
    if (!data.requester.trim()) {
        showNotification('Requested by is required!', 'error');
        return false;
    }
    if (!data.mainCategory) {
        showNotification('Main category must be selected!', 'error');
        return false;
    }
    if (!data.subCategory) {
        showNotification('Sub category must be selected!', 'error');
        return false;
    }
    if (!data.company.trim()) {
        showNotification('Company name is required!', 'error');
        return false;
    }
    if (!data.status) {
        showNotification('Status must be selected!', 'error');
        return false;
    }
    return true;
}

// File upload handler
function handleFileUpload(event) {
    const files = event.target.files;
    const filePreview = document.getElementById('filePreview');
    
    if (files.length > 0) {
        filePreview.innerHTML = '';
        filePreview.classList.add('show');
        
        Array.from(files).forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-preview-item';
            fileItem.innerHTML = `
                <i class="fas fa-file"></i>
                <span class="file-name">${file.name}</span>
                <i class="fas fa-times remove-file" onclick="removeFile(${index})"></i>
            `;
            filePreview.appendChild(fileItem);
        });
    } else {
        filePreview.classList.remove('show');
    }
}

// Get uploaded files
function getUploadedFiles() {
    const fileInput = document.getElementById('priceQuote');
    const files = Array.from(fileInput.files);
    return files.map(file => ({
        name: file.name,
        size: file.size,
        type: file.type
    }));
}

// Remove file from preview
function removeFile(index) {
    const fileInput = document.getElementById('priceQuote');
    const dt = new DataTransfer();
    const files = Array.from(fileInput.files);
    
    files.forEach((file, i) => {
        if (i !== index) {
            dt.items.add(file);
        }
    });
    
    fileInput.files = dt.files;
    handleFileUpload({ target: { files: dt.files } });
}

// Clear form
function clearForm() {
    document.getElementById('requestForm').reset();
    document.getElementById('filePreview').innerHTML = '';
    document.getElementById('filePreview').classList.remove('show');
}

// Set view mode
function setView(view) {
    currentView = view;
    
    // Update active button
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderRequests();
}

// Render requests
function renderRequests() {
    const requestsList = document.getElementById('requestsList');
    const filteredRequests = getFilteredRequests();
    
    if (filteredRequests.length === 0) {
        requestsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>No requests found</h3>
                <p>Start by adding a new request</p>
            </div>
        `;
        return;
    }
    
    if (currentView === 'weekly') {
        renderWeeklyView(filteredRequests);
    } else {
        renderAllRequests(filteredRequests);
    }
}

// Render all requests view
function renderAllRequests(requests) {
    const requestsList = document.getElementById('requestsList');
    requestsList.innerHTML = requests.map(request => createRequestCard(request)).join('');
}

// Render weekly view
function renderWeeklyView(requests) {
    const requestsList = document.getElementById('requestsList');
    const weeklyGroups = groupRequestsByWeek(requests);
    
    requestsList.innerHTML = Object.keys(weeklyGroups).map(weekKey => {
        const weekRequests = weeklyGroups[weekKey];
        const weekInfo = getWeekInfo(weekKey);
        
        return `
            <div class="weekly-section">
                <div class="weekly-header">
                    <h3><i class="fas fa-calendar-week"></i> ${weekInfo.title}</h3>
                    <div class="week-info">${weekInfo.range}</div>
                </div>
                ${weekRequests.map(request => createRequestCard(request)).join('')}
            </div>
        `;
    }).join('');
}

// Group requests by week
function groupRequestsByWeek(requests) {
    const groups = {};
    
    requests.forEach(request => {
        const date = new Date(request.createdAt);
        const weekKey = getWeekKey(date);
        
        if (!groups[weekKey]) {
            groups[weekKey] = [];
        }
        groups[weekKey].push(request);
    });
    
    return groups;
}

// Get week key
function getWeekKey(date) {
    const year = date.getFullYear();
    const week = getWeekNumber(date);
    return `${year}-W${week}`;
}

// Get week number
function getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

// Get week info
function getWeekInfo(weekKey) {
    const [year, week] = weekKey.split('-W');
    const firstDayOfYear = new Date(year, 0, 1);
    const weekStart = new Date(firstDayOfYear.getTime() + (parseInt(week) - 1) * 7 * 24 * 60 * 60 * 1000);
    const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
    
    return {
        title: `Week ${week}, ${year}`,
        range: `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    };
}

// Create request card
function createRequestCard(request) {
    return `
        <div class="request-card" data-id="${request.id}">
            <div class="request-header">
                <div class="request-title">${request.productName}</div>
                <div class="request-date">${formatDate(request.createdAt)}</div>
            </div>
            
            <div class="request-details">
                <div class="detail-item">
                    <div class="detail-label">Requested By</div>
                    <div class="detail-value">${request.requester}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Main Category</div>
                    <div class="detail-value">${request.mainCategory}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Sub Category</div>
                    <div class="detail-value">${request.subCategory}</div>
                </div>
                ${request.priceTL > 0 ? `
                <div class="detail-item">
                    <div class="detail-label">Price (TL)</div>
                    <div class="detail-value">₺${request.priceTL.toLocaleString('tr-TR', {minimumFractionDigits: 2})}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Price with VAT (TL)</div>
                    <div class="detail-value">₺${request.priceTLWithVAT ? parseFloat(request.priceTLWithVAT).toLocaleString('tr-TR', {minimumFractionDigits: 2}) : (request.priceTL * 1.20).toFixed(2)}</div>
                </div>
                ` : ''}
                ${request.priceUSD > 0 ? `
                <div class="detail-item">
                    <div class="detail-label">Price (USD)</div>
                    <div class="detail-value">$${request.priceUSD.toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Price with VAT (USD)</div>
                    <div class="detail-value">$${request.priceUSDWithVAT ? parseFloat(request.priceUSDWithVAT).toLocaleString('en-US', {minimumFractionDigits: 2}) : (request.priceUSD * 1.20).toFixed(2)}</div>
                </div>
                ` : ''}
                ${request.priceEUR > 0 ? `
                <div class="detail-item">
                    <div class="detail-label">Price (EUR)</div>
                    <div class="detail-value">€${request.priceEUR.toLocaleString('de-DE', {minimumFractionDigits: 2})}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Price with VAT (EUR)</div>
                    <div class="detail-value">€${request.priceEURWithVAT ? parseFloat(request.priceEURWithVAT).toLocaleString('de-DE', {minimumFractionDigits: 2}) : (request.priceEUR * 1.20).toFixed(2)}</div>
                </div>
                ` : ''}
                <div class="detail-item">
                    <div class="detail-label">Company</div>
                    <div class="detail-value">${request.company}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Status</div>
                    <div class="detail-value">
                        <span class="status-badge ${getStatusClass(request.status)}">${request.status}</span>
                    </div>
                </div>
                ${request.files && request.files.length > 0 ? `
                <div class="detail-item">
                    <div class="detail-label">Attached Files</div>
                    <div class="detail-value">
                        ${request.files.map(file => `
                            <div style="margin-bottom: 5px;">
                                <i class="fas fa-file" style="margin-right: 5px;"></i>
                                ${file.name}
                            </div>
                        `).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
            
            <div class="request-actions">
                <button class="btn btn-small btn-edit" onclick="openStatusModal(${request.id})">
                    <i class="fas fa-edit"></i> Change Status
                </button>
                <button class="btn btn-small btn-delete" onclick="deleteRequest(${request.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `;
}

// Get filtered requests
function getFilteredRequests() {
    const statusFilter = document.getElementById('statusFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    return requests.filter(request => {
        const statusMatch = !statusFilter || request.status === statusFilter;
        const categoryMatch = !categoryFilter || request.mainCategory === categoryFilter;
        return statusMatch && categoryMatch;
    });
}

// Filter requests
function filterRequests() {
    renderRequests();
}

// Get status class
function getStatusClass(status) {
    if (status.includes('Waiting approval')) return 'status-waiting';
    if (status.includes("John's Approval")) return 'status-need-john';
    if (status.includes("Zach's Approval")) return 'status-need-zach';
    if (status.includes('Approved by')) return 'status-approved';
    return 'status-waiting';
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Open status modal
function openStatusModal(requestId) {
    currentEditingId = requestId;
    document.getElementById('statusModal').style.display = 'block';
    document.getElementById('adminPassword').value = '';
    document.getElementById('newStatus').value = '';
}

// Close status modal
function closeStatusModal() {
    document.getElementById('statusModal').style.display = 'none';
    currentEditingId = null;
}

// Update status
async function updateStatus() {
    const password = document.getElementById('adminPassword').value;
    const newStatus = document.getElementById('newStatus').value;
    
    if (!password) {
        showNotification('Admin password is required!', 'error');
        return;
    }
    
    if (password !== ADMIN_PASSWORD) {
        showNotification('Wrong password!', 'error');
        return;
    }
    
    if (!newStatus) {
        showNotification('New status must be selected!', 'error');
        return;
    }
    
    // Update request
    const requestIndex = requests.findIndex(r => r.id === currentEditingId);
    if (requestIndex !== -1) {
        // Update in database
        const success = await DatabaseService.updateStatus(requests[requestIndex].id, newStatus);
        
        if (success) {
            requests[requestIndex].status = newStatus;
            requests[requestIndex].updatedAt = new Date().toISOString();
            saveToLocalStorage();
            renderRequests();
            closeStatusModal();
            showNotification('Status updated successfully!', 'success');
        } else {
            showNotification('Error updating status in database!', 'error');
        }
    }
}

// Delete request
async function deleteRequest(requestId) {
    if (confirm('Are you sure you want to delete this request?')) {
        // Delete from database
        const success = await DatabaseService.deleteRequest(requestId);
        
        if (success) {
            requests = requests.filter(r => r.id !== requestId);
            saveToLocalStorage();
            renderRequests();
            showNotification('Request deleted successfully!', 'success');
        } else {
            showNotification('Error deleting request from database!', 'error');
        }
    }
}

// Save to LocalStorage
function saveToLocalStorage() {
    localStorage.setItem('approvalRequests', JSON.stringify(requests));
}

// Show notification
function showNotification(message, type = 'info') {
    // Remove existing alert
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert ${type === 'success' ? 'alert-success' : type === 'error' ? 'alert-error' : 'alert-info'}`;
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    // Alert colors
    if (type === 'success') {
        alert.style.background = '#48bb78';
    } else if (type === 'error') {
        alert.style.background = '#f56565';
    } else {
        alert.style.background = '#4299e1';
    }
    
    alert.textContent = message;
    document.body.appendChild(alert);
    
    // Remove after 3 seconds
    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Add sample data
function addSampleData() {
    const sampleRequests = [
        {
            id: Date.now() - 1000000,
            productName: 'Coffee Machine and 320 Capsules for Teknopark',
            requester: 'Armağan Paslanmaz',
            mainCategory: 'Consumables',
            subCategory: 'PLT_OTHERS',
            priceTL: 59940.27,
            priceUSD: 0,
            priceEUR: 0,
            company: 'Mettler Toledo',
            status: 'Waiting approval',
            files: [],
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            updatedAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
            id: Date.now() - 2000000,
            productName: 'Profiles for New Warehouse Construction',
            requester: 'eyüp oral',
            mainCategory: 'Tool&Warehouse',
            subCategory: 'PLT_Control',
            priceTL: 3000,
            priceUSD: 0,
            priceEUR: 0,
            company: 'ORALLAR',
            status: 'Need John\'s Approval',
            files: [],
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            updatedAt: new Date(Date.now() - 172800000).toISOString()
        },
        {
            id: Date.now() - 3000000,
            productName: '1 Month "Cursor Al"',
            requester: 'Armağan Paslanmaz',
            mainCategory: 'Administrative',
            subCategory: 'PLT_OTHERS',
            priceTL: 1800,
            priceUSD: 74,
            priceEUR: 0,
            company: 'Cursor',
            status: 'Approved by Onur',
            files: [],
            createdAt: new Date(Date.now() - 259200000).toISOString(),
            updatedAt: new Date(Date.now() - 259200000).toISOString()
        }
    ];
    
    requests = sampleRequests;
    saveToLocalStorage();
    renderRequests();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('statusModal');
    if (event.target === modal) {
        closeStatusModal();
    }
}

// Close modal with ESC key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeStatusModal();
    }
});
