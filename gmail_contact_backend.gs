// ======================
// Thatchina.Studio Contact Form Backend
// ======================

const SHEET_NAME = "Contact Submissions";
const EMAIL_TO = "thatchinamoorthiopto@gmail.com";   // ← Change this to your email

function doPost(e) {
    try {
        const data = e.parameter;
        
        // Validate required fields
        if (!data.firstName || !data.email || !data.message) {
            return ContentService.createTextOutput(JSON.stringify({
                status: "error",
                message: "Missing required fields"
            })).setMimeType(ContentService.MimeType.JSON);
        }

        // Save to Google Sheet
        const ss = SpreadsheetApp.getActiveSpreadsheet();
        let sheet = ss.getSheetByName(SHEET_NAME);
        
        if (!sheet) {
            sheet = ss.insertSheet(SHEET_NAME);
            // Add headers
            sheet.appendRow([
                "Timestamp", 
                "First Name", 
                "Last Name", 
                "Email", 
                "Phone", 
                "Subject", 
                "Message"
            ]);
        }

        sheet.appendRow([
            new Date(),
            data.firstName,
            data.lastName || "",
            data.email,
            data.phone || "",
            data.subject || "",
            data.message
        ]);

        // Send Email Notification
        sendEmailNotification(data);

        return ContentService.createTextOutput(JSON.stringify({
            status: "success",
            message: "Message received successfully"
        })).setMimeType(ContentService.MimeType.JSON);

    } catch (error) {
        console.error("Error:", error);
        return ContentService.createTextOutput(JSON.stringify({
            status: "error",
            message: "Internal server error"
        })).setMimeType(ContentService.MimeType.JSON);
    }
}

function sendEmailNotification(data) {
    const subject = `New Contact Form: ${data.subject || 'No Subject'} - ${data.firstName} ${data.lastName || ''}`;
    
    const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #22d3ee;">New Message from Thatchina.Studio</h2>
            <p><strong>Name:</strong> ${data.firstName} ${data.lastName || ''}</p>
            <p><strong>Email:</strong> ${data.email}</p>
            <p><strong>Phone:</strong> ${data.phone || 'Not provided'}</p>
            <p><strong>Subject:</strong> ${data.subject || 'No subject'}</p>
            <hr>
            <p><strong>Message:</strong></p>
            <p style="white-space: pre-wrap; background: #f8fafc; padding: 15px; border-radius: 8px;">
                ${data.message}
            </p>
            <br>
            <small>Sent on: ${new Date().toLocaleString('en-IN')}</small>
        </div>
    `;

    GmailApp.sendEmail(EMAIL_TO, subject, "", {
        htmlBody: htmlBody,
        replyTo: data.email
    });
}

// Optional: Test function
function testForm() {
    const testData = {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phone: "9876543210",
        subject: "Test Message",
        message: "This is a test message from the contact form."
    };
    sendEmailNotification(testData);
}