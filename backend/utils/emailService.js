const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Send email function
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"Jarurat Care" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to,
      subject,
      html: html || text,
      text: text || ''
    };

    const info = await transporter.sendMail(mailOptions);

    console.log('✅ Email sent:', info.messageId);
    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error('❌ Email error:', error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};

// Send bulk emails
const sendBulkEmails = async (recipients) => {
  const results = [];

  for (const recipient of recipients) {
    try {
      const result = await sendEmail(recipient);
      results.push({
        to: recipient.to,
        success: true,
        messageId: result.messageId
      });
    } catch (error) {
      results.push({
        to: recipient.to,
        success: false,
        error: error.message
      });
    }
  }

  return results;
};

// Email templates
const emailTemplates = {
  patientConfirmation: (patient) => ({
    subject: 'Support Request Received - Jarurat Care',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Dear ${patient.fullName},</h2>
        <p>Thank you for reaching out to Jarurat Care. We have received your support request.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #2c3e50; margin-top: 0;">Request Details:</h3>
          <table style="width: 100%;">
            <tr>
              <td><strong>Request ID:</strong></td>
              <td>${patient._id}</td>
            </tr>
            <tr>
              <td><strong>Support Type:</strong></td>
              <td>${patient.supportType}</td>
            </tr>
            <tr>
              <td><strong>Urgency Level:</strong></td>
              <td><span style="color: ${patient.urgencyLevel === 'High' || patient.urgencyLevel === 'Critical' ? '#e74c3c' : '#27ae60'}">${patient.urgencyLevel}</span></td>
            </tr>
            <tr>
              <td><strong>Date:</strong></td>
              <td>${new Date(patient.requestDate).toLocaleDateString()}</td>
            </tr>
          </table>
        </div>

        <p>Our team will review your request and assign a volunteer shortly. You will receive updates via this email.</p>
        
        <p style="color: #7f8c8d; font-size: 14px;">For urgent matters, please contact our helpline: <strong>+91-XXXXXXXXXX</strong></p>
        
        <hr style="border: none; border-top: 1px solid #ecf0f1; margin: 30px 0;">
        
        <p style="color: #7f8c8d; font-size: 12px;">
          <strong>Team Jarurat Care</strong><br>
          Making Healthcare Accessible to All
        </p>
      </div>
    `
  }),

  volunteerWelcome: (volunteer) => ({
    subject: 'Welcome to Jarurat Care - Volunteer Registration',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Welcome ${volunteer.fullName}! 🎉</h2>
        <p>Thank you for registering as a volunteer with Jarurat Care.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #2c3e50; margin-top: 0;">Registration Details:</h3>
          <ul style="list-style: none; padding: 0;">
            <li style="margin: 10px 0;"><strong>Volunteer ID:</strong> ${volunteer._id}</li>
            <li style="margin: 10px 0;"><strong>Email:</strong> ${volunteer.email}</li>
            <li style="margin: 10px 0;"><strong>Phone:</strong> ${volunteer.phone}</li>
            <li style="margin: 10px 0;"><strong>Registration Date:</strong> ${new Date(volunteer.registrationDate).toLocaleDateString()}</li>
          </ul>
        </div>

        <p>Your profile is currently under verification. Our team will review your application and contact you within 2-3 business days.</p>
        
        <div style="background-color: #e8f5e9; padding: 15px; border-left: 4px solid #4caf50; margin: 20px 0;">
          <h4 style="margin-top: 0;">Next Steps:</h4>
          <ol style="margin: 10px 0;">
            <li>Complete background verification (if required)</li>
            <li>Attend orientation session</li>
            <li>Start making a difference!</li>
          </ol>
        </div>

        <p>If you have any questions, feel free to reach out to us.</p>
        
        <hr style="border: none; border-top: 1px solid #ecf0f1; margin: 30px 0;">
        
        <p style="color: #7f8c8d; font-size: 12px;">
          <strong>Team Jarurat Care</strong><br>
          <em>Together, we can make healthcare accessible to all.</em>
        </p>
      </div>
    `
  })
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  emailTemplates
};
