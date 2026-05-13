# API Documentation

## Overview

The Maintenance Tracker API is built on Google Apps Script and provides RESTful endpoints for managing maintenance tickets, chat messages, ratings, and system settings.

## Base URL

```
https://script.google.com/macros/s/YOUR_SCRIPT_ID_HERE/exec
```

## Authentication

The API uses simple authentication based on Google account access. Ensure the web app is deployed with appropriate permissions.

## Response Format

All API responses follow this format:

### Success Response
```json
{
  "status": "success",
  "data": {
    // Response data varies by endpoint
  }
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Error description"
}
```

## Endpoints

### Tickets

#### Get All Tickets
```http
GET /tickets
```

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "Ticket_ID": "MT-20260408-001",
      "Timestamp": "2026-04-08T10:30:00",
      "Requester_Name": "John Doe",
      "Priority": "Urgent",
      "Description": "Air conditioning not working",
      "Photo_URL": "https://drive.google.com/...",
      "Status": "In-Process",
      "Assignee": "Mike Technician",
      "Rating": null,
      "Duration_Min": 45
    }
  ]
}
```

#### Create New Ticket
```http
POST /tickets
```

**Request Body (multipart/form-data):**
- `requesterName` (string, required) - Name of the person requesting maintenance
- `priority` (string, required) - Priority level: "Normal", "Urgent", or "Emergency"
- `description` (string, required) - Detailed description of the issue
- `photo` (file, optional) - Image file related to the issue

**Response:**
```json
{
  "status": "success",
  "data": {
    "ticketId": "MT-20260408-001"
  }
}
```

#### Update Ticket Status
```http
POST /tickets/update
```

**Request Body (application/json):**
```json
{
  "ticketId": "MT-20260408-001",
  "newStatus": "In-Process",
  "assignee": "Mike Technician"
}
```

**Status Values:**
- `Initiate` - New ticket created
- `In-Process` - Work has started
- `Finished` - Work completed
- `Re-Open` - Ticket reopened for additional work

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "Ticket updated successfully"
  }
}
```

### Chat

#### Get Chat Messages
```http
GET /chat/{ticketId}
```

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "Log_ID": 1,
      "Ticket_ID": "MT-20260408-001",
      "Sender": "John Doe",
      "Message": "The AC unit is making noise",
      "Sent_At": "2026-04-08T10:30:00"
    }
  ]
}
```

#### Send Chat Message
```http
POST /chat/send
```

**Request Body (application/json):**
```json
{
  "ticketId": "MT-20260408-001",
  "sender": "Mike Technician",
  "message": "I'm on my way to check the unit"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "Message sent successfully"
  }
}
```

### Rating

#### Submit Rating
```http
POST /rating
```

**Request Body (application/json):**
```json
{
  "ticketId": "MT-20260408-001",
  "rating": 5
}
```

**Rating Scale:** 1-5 stars

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "Rating submitted successfully"
  }
}
```

### Settings

#### Get Settings
```http
GET /settings
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "Folder_ID": "your_google_drive_folder_id",
    "Line_Notify_Token": "your_line_notify_token"
  }
}
```

#### Update Settings
```http
POST /settings/update
```

**Request Body (application/json):**
```json
{
  "Folder_ID": "new_folder_id",
  "Line_Notify_Token": "new_token"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "message": "Settings updated successfully"
  }
}
```

### Statistics

#### Get Statistics
```http
GET /statistics
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "total": 25,
    "byStatus": {
      "initiate": 5,
      "in-process": 8,
      "finished": 10,
      "re-open": 2
    },
    "avgRating": 4.2
  }
}
```

### Reports

#### Generate Report
```http
GET /report?dateRange=7
```

**Query Parameters:**
- `dateRange` (number, optional) - Number of days to include in report (default: 7)

**Response:**
```json
{
  "status": "success",
  "data": {
    "period": "Last 7 days",
    "tickets": [
      {
        "Ticket_ID": "MT-20260408-001",
        "Timestamp": "2026-04-08T10:30:00",
        "Requester_Name": "John Doe",
        "Priority": "Urgent",
        "Description": "Air conditioning not working",
        "Photo_URL": "https://drive.google.com/...",
        "Status": "Finished",
        "Assignee": "Mike Technician",
        "Rating": 5,
        "Duration_Min": 45
      }
    ],
    "summary": {
      "total": 10,
      "completed": 8,
      "avgRating": 4.5,
      "avgDuration": 35
    }
  }
}
```

## Error Codes

### Common Errors

| Error | Description | Solution |
|-------|-------------|----------|
| `Endpoint not found` | The requested API endpoint doesn't exist | Check the endpoint URL and method |
| `Missing required fields` | Required request parameters are missing | Ensure all required fields are included |
| `Tickets sheet not found` | The Google Sheet doesn't have a "Tickets" tab | Create the required sheets in your Google Sheet |
| `Ticket not found` | The specified ticket ID doesn't exist | Verify the ticket ID is correct |
| `Google Drive folder not configured` | No Google Drive folder ID in settings | Add a folder ID to the Settings sheet |
| `File upload failed` | Image upload encountered an error | Check file size and format, ensure folder permissions |

### HTTP Status Codes

- `200` - Success
- `400` - Bad Request (missing/invalid parameters)
- `404` - Not Found (endpoint or resource doesn't exist)
- `500` - Internal Server Error (backend processing error)

## Rate Limiting

Google Apps Script has built-in rate limiting:
- Daily execution time limit: 90 minutes for consumer accounts, 6 hours for G Suite accounts
- Concurrent executions: Limited by Google Apps Script quotas
- File upload size: Limited by Google Drive storage and Apps Script limits

## Data Types

### Ticket Status
- `Initiate` - New ticket, waiting for assignment
- `In-Process` - Currently being worked on
- `Finished` - Work completed, awaiting rating
- `Re-Open` - Ticket reopened for additional work

### Priority Levels
- `Normal` - Regular maintenance request
- `Urgent` - High priority, needs attention soon
- `Emergency` - Critical issue, immediate attention required

### Date/Time Format
All timestamps use ISO 8601 format: `YYYY-MM-DDTHH:mm:ss`

### File Upload
- Supported formats: JPEG, PNG, GIF, WebP
- Maximum file size: 5MB (configurable)
- Automatic compression applied to optimize storage

## Webhooks

The system sends notifications via:
- **Browser Notifications**: Real-time updates (if enabled)
- **Line Notify**: Disabled (can be re-enabled if needed)

## Testing

### Mock API

For development and testing, use the included mock API:

```javascript
// In frontend/js/api.js
window.API = MockAPI;
```

The mock API provides sample data and simulates API responses without requiring a live backend.

### Sample Requests

#### Create Ticket (cURL)
```bash
curl -X POST \
  "https://script.google.com/macros/s/YOUR_SCRIPT_ID_HERE/exec" \
  -H "Content-Type: application/json" \
  -d '{
    "requesterName": "John Doe",
    "priority": "Urgent",
    "description": "Air conditioning not working"
  }'
```

#### Get Tickets (JavaScript)
```javascript
fetch('https://script.google.com/macros/s/YOUR_SCRIPT_ID_HERE/exec/tickets')
  .then(response => response.json())
  .then(data => console.log(data));
```

## Security Considerations

- The API uses Google account authentication
- Ensure the web app is deployed with appropriate access permissions
- Validate all input data on both client and server side
- Use HTTPS for all API requests
- Implement rate limiting for production use
- Regularly review and update permissions

## Version History

### v1.0.0
- Initial API implementation
- Core ticket management endpoints
- Chat system
- Rating system
- File upload functionality
- Statistics and reporting
