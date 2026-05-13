# Maintenance Tracker - Smart Maintenance & Tracking Web App

A comprehensive maintenance tracking system built with Google Apps Script and modern web technologies.

## Features

### Core Functionality
- **Ticket Management**: Create, track, and manage maintenance requests
- **Real-time Status Tracking**: Monitor ticket status from Initiate to Finished
- **Chat System**: Built-in messaging for communication between requesters and technicians
- **Photo Upload**: Attach images to maintenance requests with automatic compression
- **Rating System**: Provide feedback on completed work
- **Mobile-First Design**: Responsive interface that works on all devices

### Technical Features
- **Google Apps Script Backend**: Leverages Google Sheets as database and Google Drive for file storage
- **Line Notifications**: Automatic notifications for new tickets and completed work
- **Real-time Updates**: Auto-refresh dashboard without page reload
- **Image Compression**: Client-side image optimization for faster uploads
- **Simple Authentication**: User identification system with session management

## Project Structure

```
eng_track/
|-- frontend/
|   |-- css/
|   |   `-- style.css          # Main stylesheet
|   |-- js/
|   |   |-- app.js             # Main application controller
|   |   |-- api.js             # API service layer
|   |   `-- utils.js           # Utility functions
|   `-- index.html             # Main HTML file
|-- backend/
|   `-- gas/
|       |-- Code.gs            # Google Apps Script backend
|       `-- appsscript.json    # Apps Script configuration
|-- config/
|   `-- settings.json         # Application configuration
|-- docs/
|   `-- api.md                # API documentation
|-- project.md                # Project specification
`-- README.md                 # This file
```

## Setup Instructions

### 1. Google Sheets Setup

1. Create a new Google Sheet with the following sheets:
   - `Tickets` - Main ticket data
   - `Chat_Logs` - Chat message history
   - `Settings` - Application settings

2. Set up the `Tickets` sheet with these columns:
   ```
   Ticket_ID | Timestamp | Requester_Name | Priority | Description | Photo_URL | Status | Assignee | Rating | Duration_Min
   ```

3. Set up the `Chat_Logs` sheet with these columns:
   ```
   Log_ID | Ticket_ID | Sender | Message | Sent_At
   ```

4. Set up the `Settings` sheet with these rows:
   ```
   Folder_ID | [Your Google Drive Folder ID]
   Line_Notify_Token | [Your Line Notify Token]
   ```

### 2. Google Apps Script Setup

1. Open your Google Sheet
2. Go to `Extensions` > `Apps Script`
3. Copy the contents of `backend/gas/Code.gs` into the script editor
4. Update the `appsscript.json` configuration if needed
5. Deploy as a web app:
   - Go to `Deploy` > `New deployment`
   - Select `Web app`
   - Set `Execute as` to `Me`
   - Set `Who has access` to `Anyone with Google account`
   - Copy the Web app URL

### 3. Frontend Setup

1. Update the API URL in `frontend/js/api.js`:
   ```javascript
   static BASE_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID_HERE/exec';
   ```

2. Upload the frontend files to a web server or use GitHub Pages

### 4. Google Drive Setup

1. Create a folder in Google Drive for storing uploaded images
2. Get the folder ID from the URL (the part after `/folders/`)
3. Add the folder ID to the `Settings` sheet

### 5. Line Notify Setup (Optional)

1. Go to [Line Notify](https://notify-bot.line.me/)
2. Create a new access token
3. Add the token to the `Settings` sheet

## Usage

### For Users
1. Open the web app URL
2. Enter your name to log in
3. Click "Create New Ticket" to submit a maintenance request
4. Fill in the required information and upload photos if needed
5. Track your ticket status on the dashboard
6. Communicate with technicians through the chat system
7. Rate completed work

### For Technicians
1. Log in with your name
2. View pending tickets on the dashboard
3. Click "Start Work" to begin working on a ticket
4. Communicate with requesters through chat
5. Click "Finish Work" when completed
6. Requesters will be notified to rate the work

## API Documentation

### Endpoints

#### Tickets
- `GET /tickets` - Get all tickets
- `POST /tickets` - Create new ticket
- `POST /tickets/update` - Update ticket status

#### Chat
- `GET /chat/{ticketId}` - Get chat messages for a ticket
- `POST /chat/send` - Send chat message

#### Rating
- `POST /rating` - Submit ticket rating

#### Settings
- `GET /settings` - Get application settings
- `POST /settings/update` - Update settings

#### Statistics
- `GET /statistics` - Get ticket statistics
- `GET /report` - Generate report

### Request Format

```javascript
// Example: Create ticket
{
  "requesterName": "John Doe",
  "priority": "Urgent",
  "description": "Air conditioning not working",
  "photoFile": File object
}
```

### Response Format

```javascript
// Success response
{
  "status": "success",
  "data": {
    // Response data
  }
}

// Error response
{
  "status": "error",
  "message": "Error description"
}
```

## Configuration

### Application Settings

Edit `config/settings.json` to customize:

- API endpoints and timeouts
- Image upload settings
- Notification preferences
- UI theme and layout
- Security settings

### Environment Variables

For development, set these in your environment:

```bash
# Google Apps Script
GAS_SCRIPT_ID=your_script_id
GAS_BASE_URL=https://script.google.com/macros/s/your_script_id/exec

# Google Drive
DRIVE_FOLDER_ID=your_folder_id

# Line Notify
LINE_NOTIFY_TOKEN=your_line_token
```

## Development

### Local Development

1. Use the mock API for development by setting `mockApi: true` in settings
2. The frontend can be served by any local web server
3. Use browser developer tools for debugging

### Testing

The application includes a mock API for testing without a live backend:

```javascript
// Enable mock API in frontend/js/api.js
window.API = MockAPI;
```

### Deployment

#### Frontend
- GitHub Pages
- Netlify
- Vercel
- Any static hosting service

#### Backend
- Google Apps Script (included)
- Deploy as web app with proper permissions

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the Google Apps Script is deployed with proper permissions
2. **File Upload Failures**: Check Google Drive folder permissions and storage space
3. **Line Notifications**: Verify the Line Notify token is valid and not expired
4. **Sheet Access**: Ensure the Google Sheet is shared with appropriate permissions

### Debug Mode

Enable debug mode in `config/settings.json`:

```json
{
  "development": {
    "debugMode": true,
    "logLevel": "info"
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:

1. Check the troubleshooting section
2. Review the API documentation
3. Create an issue in the repository
4. Contact the development team

## Changelog

### Version 1.0.0
- Initial release
- Core ticket management functionality
- Chat system
- Photo upload with compression
- Line notifications
- Rating system
- Mobile-responsive design
