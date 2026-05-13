// API Service for Google Apps Script Backend
class API {
    static BASE_URL = 'https://script.google.com/macros/s/AKfycbxFEDtcZ6tAGM4wXFnmWlcapCk3Gdh2bPAJaT8X-jFpH-VyGX0upxTNFjdLe9oadWiB/exec';

    static async request(endpoint, data = null, method = 'POST') {
        const url = `${this.BASE_URL}${endpoint}`;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (result.status === 'error') {
                throw new Error(result.message || 'API request failed');
            }

            return result.data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Ticket Management
    static async getTickets() {
        return await this.request('/tickets', null, 'GET');
    }

    static async createTicket(ticketData) {
        const payload = {
            requesterName: ticketData.requesterName,
            priority: ticketData.priority,
            description: ticketData.description
        };
        
        // Add image file if exists as base64
        if (ticketData.photoFile) {
            const base64Data = await this.fileToBase64(ticketData.photoFile);
            payload.photoBase64 = base64Data.split(',')[1]; // Remove data:image/jpeg;base64,
            payload.photoName = ticketData.photoFile.name;
        }

        return await this.request('/tickets', payload);
    }

    static async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    static async updateTicketStatus(ticketId, newStatus, assignee) {
        return await this.request('/tickets/update', {
            ticketId,
            newStatus,
            assignee
        });
    }

    static async getTicket(ticketId) {
        return await this.request(`/tickets/${ticketId}`, null, 'GET');
    }

    // Chat Management
    static async getChatMessages(ticketId) {
        return await this.request(`/chat/${ticketId}`, null, 'GET');
    }

    static async sendChatMessage(ticketId, sender, message) {
        return await this.request(`/chat/${ticketId}`, {
            ticketId,
            sender,
            message
        });
    }

    // Rating Management
    static async submitRating(ticketId, rating) {
        return await this.request('/rating', {
            ticketId,
            rating
        });
    }

    // File Upload (deprecated, using JSON now)
    static async uploadFile(endpoint, formData) {
        throw new Error('uploadFile is deprecated. Use createTicket with base64 instead.');
    }

    // Settings Management
    static async getSettings() {
        return await this.request('/settings', null, 'GET');
    }

    static async updateSettings(settings) {
        return await this.request('/settings/update', settings);
    }

    // User Management (if needed)
    static async getUsers() {
        return await this.request('/users', null, 'GET');
    }

    // Statistics and Reports
    static async getStatistics() {
        return await this.request('/statistics', null, 'GET');
    }

    static async getReport(dateRange) {
        return await this.request('/report', { dateRange });
    }
}

// Mock API for development (when backend is not ready)
class MockAPI {
    static tickets = [
        {
            Ticket_ID: 'MT-20260408-001',
            Timestamp: '2026-04-08T10:30:00',
            Requester_Name: 'John Doe',
            Priority: 'Urgent',
            Description: 'Air conditioning not working in room 201. The unit is making strange noises and not cooling properly.',
            Photo_URL: 'https://picsum.photos/seed/ac-repair/400/300.jpg',
            Status: 'In-Process',
            Assignee: 'Mike Technician',
            Rating: null,
            Duration_Min: 45
        },
        {
            Ticket_ID: 'MT-20260408-002',
            Timestamp: '2026-04-08T09:15:00',
            Requester_Name: 'Jane Smith',
            Priority: 'Normal',
            Description: 'Light bulb flickering in hallway. Need to replace the bulb on the third floor.',
            Photo_URL: null,
            Status: 'Finished',
            Assignee: 'Sarah Electrician',
            Rating: 5,
            Duration_Min: 20
        },
        {
            Ticket_ID: 'MT-20260408-003',
            Timestamp: '2026-04-08T08:45:00',
            Requester_Name: 'Bob Johnson',
            Priority: 'Emergency',
            Description: 'Water leak in the kitchen ceiling. Water is dripping from the ceiling light fixture.',
            Photo_URL: 'https://picsum.photos/seed/water-leak/400/300.jpg',
            Status: 'Initiate',
            Assignee: null,
            Rating: null,
            Duration_Min: null
        }
    ];

    static chatMessages = {
        'MT-20260408-001': [
            {
                Log_ID: 1,
                Ticket_ID: 'MT-20260408-001',
                Sender: 'John Doe',
                Message: 'The AC unit is making a loud grinding noise. Can someone check this urgently?',
                Sent_At: '2026-04-08T10:30:00'
            },
            {
                Log_ID: 2,
                Ticket_ID: 'MT-20260408-001',
                Sender: 'Mike Technician',
                Message: 'I\'m on my way to check the AC unit. I have the necessary tools with me.',
                Sent_At: '2026-04-08T10:35:00'
            },
            {
                Log_ID: 3,
                Ticket_ID: 'MT-20260408-001',
                Sender: 'Mike Technician',
                Message: 'I\'ve arrived at room 201. The compressor seems to be the issue. I need to order a replacement part.',
                Sent_At: '2026-04-08T11:00:00'
            }
        ],
        'MT-20260408-002': [
            {
                Log_ID: 4,
                Ticket_ID: 'MT-20260408-002',
                Sender: 'Jane Smith',
                Message: 'The light bulb in the third floor hallway is flickering again.',
                Sent_At: '2026-04-08T09:15:00'
            },
            {
                Log_ID: 5,
                Ticket_ID: 'MT-20260408-002',
                Sender: 'Sarah Electrician',
                Message: 'I\'ve replaced the bulb. It should be working fine now.',
                Sent_At: '2026-04-08T09:30:00'
            }
        ]
    };

    static async simulateDelay(ms = 1000) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    static async getTickets() {
        await this.simulateDelay(800);
        return [...this.tickets];
    }

    static async createTicket(ticketData) {
        await this.simulateDelay(1200);
        
        const newTicket = {
            Ticket_ID: `MT-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${String(this.tickets.length + 1).padStart(3, '0')}`,
            Timestamp: new Date().toISOString(),
            Requester_Name: ticketData.requesterName,
            Priority: ticketData.priority,
            Description: ticketData.description,
            Photo_URL: ticketData.photoFile ? 'https://picsum.photos/seed/new-ticket/400/300.jpg' : null,
            Status: 'Initiate',
            Assignee: null,
            Rating: null,
            Duration_Min: null
        };

        this.tickets.unshift(newTicket);
        return newTicket;
    }

    static async updateTicketStatus(ticketId, newStatus, assignee) {
        await this.simulateDelay(600);
        
        const ticket = this.tickets.find(t => t.Ticket_ID === ticketId);
        if (!ticket) {
            throw new Error('Ticket not found');
        }

        ticket.Status = newStatus;
        if (newStatus === 'in-process' && assignee) {
            ticket.Assignee = assignee;
        }

        return ticket;
    }

    static async getTicket(ticketId) {
        await this.simulateDelay(400);
        
        const ticket = this.tickets.find(t => t.Ticket_ID === ticketId);
        if (!ticket) {
            throw new Error('Ticket not found');
        }

        return ticket;
    }

    static async getChatMessages(ticketId) {
        await this.simulateDelay(300);
        
        return this.chatMessages[ticketId] || [];
    }

    static async sendChatMessage(ticketId, sender, message) {
        await this.simulateDelay(500);
        
        if (!this.chatMessages[ticketId]) {
            this.chatMessages[ticketId] = [];
        }

        const newMessage = {
            Log_ID: this.chatMessages[ticketId].length + 1,
            Ticket_ID: ticketId,
            Sender: sender,
            Message: message,
            Sent_At: new Date().toISOString()
        };

        this.chatMessages[ticketId].push(newMessage);
        return newMessage;
    }

    static async submitRating(ticketId, rating) {
        await this.simulateDelay(400);
        
        const ticket = this.tickets.find(t => t.Ticket_ID === ticketId);
        if (!ticket) {
            throw new Error('Ticket not found');
        }

        ticket.Rating = rating;
        return ticket;
    }

    static async getSettings() {
        await this.simulateDelay(300);
        
        return {
            Folder_ID: 'your_google_drive_folder_id',
            Line_Notify_Token: 'your_line_notify_token'
        };
    }

    static async getStatistics() {
        await this.simulateDelay(500);
        
        const total = this.tickets.length;
        const initiate = this.tickets.filter(t => t.Status === 'Initiate').length;
        const inProcess = this.tickets.filter(t => t.Status === 'In-Process').length;
        const finished = this.tickets.filter(t => t.Status === 'Finished').length;
        const avgRating = this.tickets
            .filter(t => t.Rating !== null)
            .reduce((sum, t) => sum + t.Rating, 0) / this.tickets.filter(t => t.Rating !== null).length || 0;

        return {
            total,
            byStatus: { initiate, inProcess, finished },
            avgRating: avgRating.toFixed(1)
        };
    }
}

// Use MockAPI for development, switch to API for production
// const API = window.location.hostname === 'localhost' ? MockAPI : API;

// For now, use MockAPI (until Google Apps Script is deployed with CORS)
window.API = MockAPI;
