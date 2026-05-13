// Main Application Controller
class MaintenanceTracker {
    constructor() {
        this.currentUser = null;
        this.currentTicket = null;
        this.tickets = [];
        this.chatMessages = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkAuth();
        this.setupAutoRefresh();
    }

    bindEvents() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // New ticket button
        document.getElementById('newTicketBtn').addEventListener('submit', (e) => {
            e.preventDefault();
            this.showNewTicketModal();
        });

        // New ticket form
        document.getElementById('newTicketForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleNewTicket();
        });

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.closeModal(e.target.closest('.modal'));
            });
        });

        // Modal cancel buttons
        document.querySelectorAll('.modal-cancel').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.closeModal(e.target.closest('.modal'));
            });
        });

        // Filters
        document.getElementById('statusFilter').addEventListener('change', () => {
            this.filterTickets();
        });

        document.getElementById('priorityFilter').addEventListener('change', () => {
            this.filterTickets();
        });

        // Photo upload
        document.getElementById('photoUpload').addEventListener('change', (e) => {
            this.handlePhotoUpload(e);
        });

        // Ticket actions
        document.getElementById('startWorkBtn').addEventListener('click', () => {
            this.updateTicketStatus('in-process');
        });

        document.getElementById('finishWorkBtn').addEventListener('click', () => {
            this.updateTicketStatus('finished');
        });

        document.getElementById('reopenBtn').addEventListener('click', () => {
            this.updateTicketStatus('re-open');
        });

        // Chat form
        document.getElementById('chatForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendChatMessage();
        });

        // Rating stars
        document.querySelectorAll('.star-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.submitRating(parseInt(e.target.closest('.star-btn').dataset.rating));
            });
        });

        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });
    }

    checkAuth() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = savedUser;
            this.showDashboard();
        } else {
            this.showLogin();
        }
    }

    showLogin() {
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('dashboardScreen').classList.add('hidden');
    }

    showDashboard() {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('dashboardScreen').classList.remove('hidden');
        document.getElementById('currentUser').textContent = this.currentUser;
        this.loadTickets();
    }

    async handleLogin() {
        const username = document.getElementById('username').value.trim();
        if (!username) {
            showToast('Please enter your name', 'error');
            return;
        }

        this.showLoading();
        try {
            // Simulate login validation (in real app, this would validate against backend)
            await new Promise(resolve => setTimeout(resolve, 500));
            
            this.currentUser = username;
            localStorage.setItem('currentUser', username);
            this.showDashboard();
            showToast('Login successful!', 'success');
        } catch (error) {
            showToast('Login failed. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    handleLogout() {
        localStorage.removeItem('currentUser');
        this.currentUser = null;
        this.showLogin();
        showToast('Logged out successfully', 'info');
    }

    showNewTicketModal() {
        document.getElementById('newTicketModal').classList.remove('hidden');
        document.getElementById('newTicketForm').reset();
        this.resetPhotoUpload();
    }

    closeModal(modal) {
        modal.classList.add('hidden');
    }

    async handleNewTicket() {
        const formData = new FormData(document.getElementById('newTicketForm'));
        const ticketData = {
            requesterName: formData.get('requesterName'),
            priority: formData.get('priority'),
            description: formData.get('description'),
            photoFile: document.getElementById('photoUpload').files[0]
        };

        // Validation
        if (!ticketData.requesterName || !ticketData.priority || !ticketData.description) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        this.showLoading();
        try {
            // Compress image if exists
            if (ticketData.photoFile) {
                ticketData.photoFile = await this.compressImage(ticketData.photoFile);
            }

            // Create ticket via API
            const newTicket = await API.createTicket(ticketData);
            
            this.closeModal(document.getElementById('newTicketModal'));
            this.loadTickets();
            showToast('Ticket created successfully!', 'success');
        } catch (error) {
            showToast('Failed to create ticket. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async loadTickets() {
        this.showLoadingSpinner();
        try {
            this.tickets = await API.getTickets();
            this.renderTickets();
        } catch (error) {
            showToast('Failed to load tickets', 'error');
            this.showEmptyState();
        } finally {
            this.hideLoadingSpinner();
        }
    }

    renderTickets() {
        const grid = document.getElementById('ticketsGrid');
        const filteredTickets = this.getFilteredTickets();

        if (filteredTickets.length === 0) {
            this.showEmptyState();
            return;
        }

        grid.innerHTML = filteredTickets.map(ticket => this.createTicketCard(ticket)).join('');
        
        // Add click events to ticket cards
        grid.querySelectorAll('.ticket-card').forEach(card => {
            card.addEventListener('click', () => {
                const ticketId = card.dataset.ticketId;
                this.showTicketDetail(ticketId);
            });
        });
    }

    createTicketCard(ticket) {
        const statusClass = 'status-' + ticket.status.toLowerCase().replace(' ', '-');
        const priorityClass = 'priority-' + ticket.priority.toLowerCase();
        
        return '<div class="ticket-card ' + statusClass + '" data-ticket-id="' + ticket.Ticket_ID + '">' +
                '<div class="ticket-header">' +
                    '<span class="ticket-id">' + ticket.Ticket_ID + '</span>' +
                    '<div>' +
                        '<span class="ticket-status ' + statusClass + '">' + ticket.status + '</span>' +
                        '<span class="ticket-priority ' + priorityClass + '">' + ticket.priority + '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="ticket-info">' +
                    '<p><strong>Requester:</strong> ' + ticket.Requester_Name + '</p>' +
                    '<p><strong>Assignee:</strong> ' + (ticket.Assignee || 'Unassigned') + '</p>' +
                    '<p class="ticket-description">' + this.truncateText(ticket.Description, 100) + '</p>' +
                    '<p class="ticket-timestamp">' + this.formatDate(ticket.Timestamp) + '</p>' +
                '</div>' +
            '</div>';
    }

    getFilteredTickets() {
        const statusFilter = document.getElementById('statusFilter').value;
        const priorityFilter = document.getElementById('priorityFilter').value;

        return this.tickets.filter(ticket => {
            const statusMatch = statusFilter === 'all' || ticket.status.toLowerCase() === statusFilter;
            const priorityMatch = priorityFilter === 'all' || ticket.priority.toLowerCase() === priorityFilter;
            return statusMatch && priorityMatch;
        });
    }

    filterTickets() {
        this.renderTickets();
    }

    async showTicketDetail(ticketId) {
        this.currentTicket = this.tickets.find(t => t.Ticket_ID === ticketId);
        if (!this.currentTicket) return;

        this.showLoading();
        try {
            // Load chat messages
            this.chatMessages[ticketId] = await API.getChatMessages(ticketId);
            
            // Update modal content
            this.updateTicketDetailModal();
            
            // Show modal
            document.getElementById('ticketDetailModal').classList.remove('hidden');
            
            // Load chat messages
            this.renderChatMessages();
            
            // Update action buttons based on status and user
            this.updateActionButtons();
        } catch (error) {
            showToast('Failed to load ticket details', 'error');
        } finally {
            this.hideLoading();
        }
    }

    updateTicketDetailModal() {
        const ticket = this.currentTicket;
        
        // Update ticket info
        document.querySelector('.ticket-id').textContent = ticket.Ticket_ID;
        document.querySelector('.ticket-status').textContent = ticket.status;
        document.querySelector('.ticket-priority').textContent = ticket.priority;
        document.querySelector('.requester-name').textContent = ticket.Requester_Name;
        document.querySelector('.ticket-timestamp').textContent = this.formatDate(ticket.Timestamp);
        document.querySelector('.ticket-assignee').textContent = ticket.Assignee || 'Unassigned';
        document.querySelector('.ticket-description').textContent = ticket.Description;
        
        // Update photo if exists
        const ticketImage = document.querySelector('.ticket-image');
        if (ticket.Photo_URL) {
            ticketImage.src = ticket.Photo_URL;
            ticketImage.classList.remove('hidden');
        } else {
            ticketImage.classList.add('hidden');
        }
        
        // Update status classes
        const modal = document.getElementById('ticketDetailModal');
        modal.querySelector('.ticket-status').className = 'ticket-status status-' + ticket.status.toLowerCase().replace(' ', '-');
        modal.querySelector('.ticket-priority').className = 'ticket-priority priority-' + ticket.priority.toLowerCase();
        
        // Show rating section if finished and user is requester
        const ratingSection = document.getElementById('ratingSection');
        if (ticket.status === 'Finished' && ticket.Requester_Name === this.currentUser) {
            ratingSection.classList.remove('hidden');
            this.updateRatingDisplay(ticket.Rating);
        } else {
            ratingSection.classList.add('hidden');
        }
    }

    updateActionButtons() {
        const ticket = this.currentTicket;
        const startBtn = document.getElementById('startWorkBtn');
        const finishBtn = document.getElementById('finishWorkBtn');
        const reopenBtn = document.getElementById('reopenBtn');
        
        // Hide all buttons first
        startBtn.classList.add('hidden');
        finishBtn.classList.add('hidden');
        reopenBtn.classList.add('hidden');
        
        // Show appropriate buttons based on status and user
        if (ticket.status === 'Initiate' && !ticket.Assignee) {
            startBtn.classList.remove('hidden');
        } else if (ticket.status === 'In-Process' && ticket.Assignee === this.currentUser) {
            finishBtn.classList.remove('hidden');
        } else if (ticket.status === 'Finished' && ticket.Requester_Name === this.currentUser) {
            reopenBtn.classList.remove('hidden');
        }
    }

    async updateTicketStatus(newStatus) {
        if (!this.currentTicket) return;

        this.showLoading();
        try {
            await API.updateTicketStatus(this.currentTicket.Ticket_ID, newStatus, this.currentUser);
            
            // Update local ticket data
            this.currentTicket.status = newStatus;
            if (newStatus === 'in-process') {
                this.currentTicket.Assignee = this.currentUser;
            }
            
            // Refresh tickets list and modal
            this.loadTickets();
            this.updateTicketDetailModal();
            this.updateActionButtons();
            
            showToast('Ticket status updated to ' + newStatus, 'success');
        } catch (error) {
            showToast('Failed to update ticket status', 'error');
        } finally {
            this.hideLoading();
        }
    }

    renderChatMessages() {
        const messagesContainer = document.getElementById('chatMessages');
        const messages = this.chatMessages[this.currentTicket.Ticket_ID] || [];
        
        if (messages.length === 0) {
            messagesContainer.innerHTML = '<p class="text-center" style="color: #64748b;">No messages yet</p>';
            return;
        }

        messagesContainer.innerHTML = messages.map(msg => 
            '<div class="chat-message">' +
                '<div class="chat-message-header">' +
                    '<span class="chat-message-sender">' + msg.Sender + '</span>' +
                    '<span class="chat-message-time">' + this.formatDate(msg.Sent_At) + '</span>' +
                '</div>' +
                '<div class="chat-message-content">' + msg.Message + '</div>' +
            '</div>'
        ).join('');
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async sendChatMessage() {
        const messageInput = document.getElementById('chatMessage');
        const message = messageInput.value.trim();
        
        if (!message) return;

        this.showLoading();
        try {
            await API.sendChatMessage(this.currentTicket.Ticket_ID, this.currentUser, message);
            
            // Clear input
            messageInput.value = '';
            
            // Reload chat messages
            this.chatMessages[this.currentTicket.Ticket_ID] = await API.getChatMessages(this.currentTicket.Ticket_ID);
            this.renderChatMessages();
            
            showToast('Message sent', 'success');
        } catch (error) {
            showToast('Failed to send message', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async submitRating(rating) {
        if (!this.currentTicket) return;

        this.showLoading();
        try {
            await API.submitRating(this.currentTicket.Ticket_ID, rating);
            
            // Update local ticket data
            this.currentTicket.Rating = rating;
            
            // Update display
            this.updateRatingDisplay(rating);
            
            showToast('Thank you for your feedback!', 'success');
        } catch (error) {
            showToast('Failed to submit rating', 'error');
        } finally {
            this.hideLoading();
        }
    }

    updateRatingDisplay(rating) {
        document.querySelectorAll('.star-btn').forEach((btn, index) => {
            if (index < rating) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    handlePhotoUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file', 'error');
            event.target.value = '';
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showToast('Image size must be less than 5MB', 'error');
            event.target.value = '';
            return;
        }

        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            const uploadArea = document.querySelector('.upload-preview');
            uploadArea.innerHTML = '<img src="' + e.target.result + '" alt="Preview" style="max-width: 100%; max-height: 200px; border-radius: 0.5rem;"><p style="margin-top: 0.5rem; color: #22c55e;">Image selected: ' + file.name + '</p>';
        };
        reader.readAsDataURL(file);
    }

    resetPhotoUpload() {
        document.getElementById('photoUpload').value = '';
        document.querySelector('.upload-preview').innerHTML = '<i class="fas fa-camera"></i><p>Click to upload photo or drag and drop</p>';
    }

    async compressImage(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // Calculate new dimensions (max 800px width/height)
                    let { width, height } = img;
                    const maxSize = 800;
                    
                    if (width > height && width > maxSize) {
                        height = (height * maxSize) / width;
                        width = maxSize;
                    } else if (height > maxSize) {
                        width = (width * maxSize) / height;
                        height = maxSize;
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    
                    // Draw and compress
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    canvas.toBlob((blob) => {
                        resolve(new File([blob], file.name, { type: 'image/jpeg' }));
                    }, 'image/jpeg', 0.7);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    setupAutoRefresh() {
        // Refresh tickets every 30 seconds
        setInterval(() => {
            if (this.currentUser) {
                this.loadTickets();
            }
        }, 30000);
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    showLoadingSpinner() {
        document.getElementById('loadingSpinner').classList.remove('hidden');
        document.getElementById('ticketsGrid').classList.add('hidden');
        document.getElementById('emptyState').classList.add('hidden');
    }

    hideLoadingSpinner() {
        document.getElementById('loadingSpinner').classList.add('hidden');
        document.getElementById('ticketsGrid').classList.remove('hidden');
    }

    showEmptyState() {
        document.getElementById('ticketsGrid').classList.add('hidden');
        document.getElementById('loadingSpinner').classList.add('hidden');
        document.getElementById('emptyState').classList.remove('hidden');
    }

    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new MaintenanceTracker();
});
