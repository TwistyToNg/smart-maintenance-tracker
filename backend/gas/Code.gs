// Google Apps Script Backend for Maintenance Tracker
// Main server file to handle all API requests

// Global constants
const SHEET_NAME_TICKETS = "Tickets";
const SHEET_NAME_CHAT_LOGS = "Chat_Logs";
const SHEET_NAME_SETTINGS = "Settings";

// doGet function for web app deployment
function doGet(e) {
  // Handle CORS preflight request
  if (e.parameter.method === 'OPTIONS') {
    return handleOptions();
  }
  return handleRequest(e);
}

// doPost function for handling API requests
function doPost(e) {
  // Handle CORS preflight request
  if (e.parameter.method === 'OPTIONS') {
    return handleOptions();
  }
  return handleRequest(e);
}

// Handle OPTIONS preflight request
function handleOptions() {
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  output.appendHeader('Access-Control-Allow-Origin', '*');
  output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  output.setContent(JSON.stringify({ status: "success", message: "CORS preflight successful" }));
  return output;
}

// Main request handler
function handleRequest(e) {
  try {
    const params = e.parameter;
    const path = params.path || "";
    
    // Handle CORS preflight request
    if (e.parameter.method === 'OPTIONS') {
      const output = ContentService.createTextOutput();
      output.setMimeType(ContentService.MimeType.JSON);
      output.appendHeader('Access-Control-Allow-Origin', '*');
      output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      return output;
    }
    
    // Set CORS headers
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // Handle different endpoints
    let result;
    
    if (path === "/tickets" && e.parameter.method === "GET") {
      return getTickets();
    } else if (path === "/tickets" && !e.parameter.method) {
      return createTicket(e);
    } else if (path === "/tickets/update") {
      return updateTicketStatus(e);
    } else if (path.startsWith("/chat/")) {
      const ticketId = path.replace("/chat/", "");
      if (e.parameter.method === "GET") {
        return getChatMessages(ticketId);
      } else {
        return sendChatMessage(e);
      }
    } else if (path === "/rating") {
      return submitRating(e);
    } else if (path === "/settings" && e.parameter.method === "GET") {
      return getSettings();
    } else if (path === "/settings/update") {
      return updateSettings(e);
    } else if (path === "/statistics") {
      return getStatistics();
    } else if (path === "/report") {
      return getReport(e);
    } else {
      const output = ContentService.createTextOutput();
      output.setMimeType(ContentService.MimeType.JSON);
      output.appendHeader('Access-Control-Allow-Origin', '*');
      output.setContent(JSON.stringify({ status: "error", message: "Endpoint not found" }));
      return output;
    }
    
  } catch (error) {
    Logger.log("Error in handleRequest: " + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Get all tickets
function getTickets() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_TICKETS);
    
    if (!sheet) {
      throw new Error("Tickets sheet not found");
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const tickets = [];
    
    for (let i = 1; i < data.length; i++) {
      const ticket = {};
      for (let j = 0; j < headers.length; j++) {
        ticket[headers[j]] = data[i][j];
      }
      tickets.push(ticket);
    }
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: tickets }));
    return output;
    
  } catch (error) {
    Logger.log("Error in getTickets: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Create new ticket
function createTicket(e) {
  try {
    let params;
    
    // Parse JSON body if present
    if (e.postData && e.postData.contents) {
      try {
        params = JSON.parse(e.postData.contents);
      } catch (err) {
        params = e.parameter;
      }
    } else {
      params = e.parameter;
    }
    
    // Validate required fields
    if (!params.requesterName || !params.priority || !params.description) {
      throw new Error("Missing required fields: requesterName, priority, or description");
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_TICKETS);
    
    if (!sheet) {
      throw new Error("Tickets sheet not found");
    }
    
    // Generate ticket ID
    const ticketId = generateTicketId();
    
    // Handle file upload if present (base64)
    let photoUrl = "";
    if (params.photoBase64) {
      photoUrl = handleFileUpload(params.photoBase64, params.photoName || "image.jpg", ticketId);
    }
    
    // Add new ticket to sheet
    const newRow = [
      ticketId,
      new Date(),
      params.requesterName,
      params.priority,
      params.description,
      photoUrl,
      "Initiate",
      "", // Assignee
      "", // Rating
      ""  // Duration (formula)
    ];
    
    sheet.appendRow(newRow);
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: { Ticket_ID: ticketId, Status: "Initiate" } }));
    return output;
    
  } catch (error) {
    Logger.log("Error in createTicket: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Update ticket status
function updateTicketStatus(e) {
  try {
    const params = e.parameter;
    
    if (!params.ticketId || !params.newStatus) {
      throw new Error("Missing required fields");
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_TICKETS);
    
    if (!sheet) {
      throw new Error("Tickets sheet not found");
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const ticketIdCol = headers.indexOf("Ticket_ID");
    const statusCol = headers.indexOf("Status");
    const assigneeCol = headers.indexOf("Assignee");
    
    let ticketUpdated = false;
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][ticketIdCol] === params.ticketId) {
        // Update status
        sheet.getRange(i + 1, statusCol + 1).setValue(params.newStatus);
        
        // Update assignee if status is "in-process"
        if (params.newStatus === "In-Process" && params.assignee) {
          sheet.getRange(i + 1, assigneeCol + 1).setValue(params.assignee);
        }
        
        ticketUpdated = true;
        break;
      }
    }
    
    if (!ticketUpdated) {
      throw new Error("Ticket not found");
    }
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: { message: "Ticket updated successfully" } }));
    return output;
    
  } catch (error) {
    Logger.log("Error in updateTicketStatus: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Get chat messages for a ticket
function getChatMessages(ticketId) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_CHAT_LOGS);
    
    if (!sheet) {
      throw new Error("Chat logs sheet not found");
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const messages = [];
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === ticketId) { // Ticket_ID is column 2 (index 1)
        const message = {};
        for (let j = 0; j < headers.length; j++) {
          message[headers[j]] = data[i][j];
        }
        messages.push(message);
      }
    }
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: messages }));
    return output;
    
  } catch (error) {
    Logger.log("Error in getChatMessages: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Send chat message
function sendChatMessage(e) {
  try {
    const params = e.parameter;
    
    if (!params.ticketId || !params.sender || !params.message) {
      throw new Error("Missing required fields");
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_CHAT_LOGS);
    
    if (!sheet) {
      throw new Error("Chat logs sheet not found");
    }
    
    // Add new message
    const newRow = [
      sheet.getLastRow(), // Log_ID (auto-increment)
      params.ticketId,
      params.sender,
      params.message,
      new Date() // Sent_At
    ];
    
    sheet.appendRow(newRow);
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: { message: "Message sent successfully" } }));
    return output;
    
  } catch (error) {
    Logger.log("Error in sendChatMessage: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Submit rating
function submitRating(e) {
  try {
    const params = e.parameter;
    
    if (!params.ticketId || !params.rating) {
      throw new Error("Missing required fields");
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_TICKETS);
    
    if (!sheet) {
      throw new Error("Tickets sheet not found");
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const ticketIdCol = headers.indexOf("Ticket_ID");
    const ratingCol = headers.indexOf("Rating");
    
    let ticketUpdated = false;
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][ticketIdCol] === params.ticketId) {
        sheet.getRange(i + 1, ratingCol + 1).setValue(parseInt(params.rating));
        ticketUpdated = true;
        break;
      }
    }
    
    if (!ticketUpdated) {
      throw new Error("Ticket not found");
    }
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: { message: "Rating submitted successfully" } }));
    return output;
    
  } catch (error) {
    Logger.log("Error in submitRating: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Get settings data (internal use)
function getSettingsData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_SETTINGS);
  
  if (!sheet) {
    return {};
  }
  
  const data = sheet.getDataRange().getValues();
  const settings = {};
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] && data[i][1]) {
      settings[data[i][0]] = data[i][1];
    }
  }
  return settings;
}

// Get settings (API endpoint)
function getSettings() {
  try {
    const settings = getSettingsData();
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: settings }));
    return output;
    
  } catch (error) {
    Logger.log("Error in getSettings: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Update settings
function updateSettings(e) {
  try {
    let params;
    if (e.postData && e.postData.contents) {
      params = JSON.parse(e.postData.contents);
    } else {
      params = e.parameter;
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_SETTINGS);
    
    if (!sheet) {
      throw new Error("Settings sheet not found");
    }
    
    // Update each setting
    for (const key in params) {
      if (key !== "path" && key !== "method") { // Skip metadata parameters
        const data = sheet.getDataRange().getValues();
        let settingFound = false;
        
        for (let i = 1; i < data.length; i++) {
          if (data[i][0] === key) {
            sheet.getRange(i + 1, 2).setValue(params[key]);
            settingFound = true;
            break;
          }
        }
        
        // Add new setting if not found
        if (!settingFound) {
          sheet.appendRow([key, params[key]]);
        }
      }
    }
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: { message: "Settings updated successfully" } }));
    return output;
    
  } catch (error) {
    Logger.log("Error in updateSettings: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Get statistics
function getStatistics() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_TICKETS);
    
    if (!sheet) {
      throw new Error("Tickets sheet not found");
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const statusCol = headers.indexOf("Status");
    const ratingCol = headers.indexOf("Rating");
    
    const stats = {
      total: data.length - 1, // Exclude header
      byStatus: {
        initiate: 0,
        "in-process": 0,
        finished: 0,
        "re-open": 0
      },
      avgRating: 0
    };
    
    let totalRating = 0;
    let ratingCount = 0;
    
    for (let i = 1; i < data.length; i++) {
      const status = data[i][statusCol];
      if (status && stats.byStatus.hasOwnProperty(status.toLowerCase())) {
        stats.byStatus[status.toLowerCase()]++;
      }
      
      const rating = data[i][ratingCol];
      if (rating && rating > 0) {
        totalRating += rating;
        ratingCount++;
      }
    }
    
    stats.avgRating = ratingCount > 0 ? (totalRating / ratingCount).toFixed(1) : 0;
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: stats }));
    return output;
    
  } catch (error) {
    Logger.log("Error in getStatistics: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Get report
function getReport(e) {
  try {
    const params = e.parameter;
    const dateRange = params.dateRange || "7"; // Default to last 7 days
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME_TICKETS);
    
    if (!sheet) {
      throw new Error("Tickets sheet not found");
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const timestampCol = headers.indexOf("Timestamp");
    const statusCol = headers.indexOf("Status");
    const ratingCol = headers.indexOf("Rating");
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(dateRange));
    
    const report = {
      period: `Last ${dateRange} days`,
      tickets: [],
      summary: {
        total: 0,
        completed: 0,
        avgRating: 0,
        avgDuration: 0
      }
    };
    
    let totalRating = 0;
    let ratingCount = 0;
    let totalDuration = 0;
    let durationCount = 0;
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][timestampCol]) continue;
      const ticketDate = new Date(data[i][timestampCol]);
      
      if (ticketDate >= cutoffDate) {
        const ticket = {};
        for (let j = 0; j < headers.length; j++) {
          ticket[headers[j]] = data[i][j];
        }
        report.tickets.push(ticket);
        
        report.summary.total++;
        
        if (data[i][statusCol] === "Finished") {
          report.summary.completed++;
        }
        
        const rating = data[i][ratingCol];
        if (rating && rating > 0) {
          totalRating += rating;
          ratingCount++;
        }
        
        // Calculate duration if available
        const durationIdx = headers.indexOf("Duration_Min");
        const duration = durationIdx !== -1 ? data[i][durationIdx] : null;
        if (duration && duration > 0) {
          totalDuration += duration;
          durationCount++;
        }
      }
    }
    
    report.summary.avgRating = ratingCount > 0 ? (totalRating / ratingCount).toFixed(1) : 0;
    report.summary.avgDuration = durationCount > 0 ? Math.round(totalDuration / durationCount) : 0;
    
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    output.appendHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    output.setContent(JSON.stringify({ status: "success", data: report }));
    return output;
    
  } catch (error) {
    Logger.log("Error in getReport: " + error.toString());
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.appendHeader('Access-Control-Allow-Origin', '*');
    output.setContent(JSON.stringify({ status: "error", message: error.toString() }));
    return output;
  }
}

// Helper functions

function generateTicketId() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `MT-${dateStr}-${random}`;
}

function handleFileUpload(base64Data, fileName, ticketId) {
  try {
    const settings = getSettingsData();
    const folderId = settings.Folder_ID;
    
    if (!folderId) {
      throw new Error("Google Drive folder not configured");
    }
    
    const folder = DriveApp.getFolderById(folderId);
    const decoded = Utilities.base64Decode(base64Data);
    const blob = Utilities.newBlob(decoded, "image/jpeg", `${ticketId}_${fileName}`);
    const file = folder.createFile(blob);
    
    return file.getUrl();
    
  } catch (error) {
    Logger.log("Error in handleFileUpload: " + error.toString());
    return "";
  }
}

// Line Notify function removed - notifications disabled
