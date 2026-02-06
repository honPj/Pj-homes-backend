// src/mailer/mailer.ts - COMPLETE UPDATED VERSION
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'peterpj@gmail.com',
    pass: process.env.SMTP_PASS
  }
});

// ✅ Base email sending function
export const sendEmail = async (to: string, subject: string, text: string, html?: string) => {
  try {
    // If email sending fails in development, just log it
    if (process.env.NODE_ENV === 'development' && !process.env.SMTP_PASS) {
      console.log(`📧 [SIMULATED] Email to: ${to}`);
      console.log(`📧 [SIMULATED] Subject: ${subject}`);
      console.log(`📧 [SIMULATED] Body preview: ${text.substring(0, 150)}...`);
      return { messageId: 'simulated-' + Date.now() };
    }

    const info = await transporter.sendMail({
      from: `"Peter Kamau - PJ Homes Rentals" <${process.env.SMTP_USER || 'peterpj@gmail.com'}>`,
      to,
      subject,
      text,
      html: html || `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0;">🏡 PJ Homes Rentals</h1>
          <p style="margin: 5px 0 0 0; opacity: 0.9;">${subject}</p>
        </div>
        <div style="padding: 20px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px; background: white;">
          ${text.replace(/\n/g, '<br>')}
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 20px;">
            <p style="margin: 0; color: #666; font-size: 14px;">
              <strong>Contact Information:</strong><br>
              📧 Email: peterpj@gmail.com<br>
              📱 Phone: 0700 123 456<br>
              🏢 Address: Nairobi, Kenya
            </p>
          </div>
          <p style="color: #666; font-size: 12px; margin-top: 20px;">
            This is an automated message from PJ Homes Rentals. Please do not reply to this email.
          </p>
        </div>
      </div>`
    });
    
    console.log(`✅ Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    // Don't throw error - just log it
    console.log(`📧 [FAILED - SIMULATED] Email to: ${to}`);
    console.log(`📧 [FAILED - SIMULATED] Subject: ${subject}`);
    return { messageId: 'failed-simulated-' + Date.now() };
  }
};

// ✅ Welcome email for new registrations
export const sendWelcomeEmail = async (to: string, name: string, userType: string = 'tenant') => {
  const subject = "🎉 Welcome to PJ Homes Rentals!";
  
  let userSpecificFeatures = "";
  switch(userType.toLowerCase()) {
    case 'tenant':
      userSpecificFeatures = `
As a tenant, you can:
• Browse available rental units
• Submit booking requests  
• Report maintenance issues
• Make online payments
• Track your lease agreements
      `;
      break;
    case 'owner':
      userSpecificFeatures = `
As a property owner, you can:
• List your rental properties
• Add units and set rental prices
• Review booking requests
• Manage maintenance issues
• Track rental income
      `;
      break;
    case 'admin':
      userSpecificFeatures = `
As an administrator, you can:
• Manage system users
• Oversee all properties
• Monitor system activity
• Generate reports
      `;
      break;
  }
  
  const text = `
Dear ${name},

A warm welcome to PJ Homes Rentals! We're thrilled to have you join our community.

${userSpecificFeatures}

🔐 Account Security Tips:
• Keep your password secure and don't share it
• Log out from shared devices  
• Update your password regularly

📞 Need Help?
• Email: peterpj@gmail.com
• Phone: 0700 123 456
• Hours: Mon-Fri, 8AM-5PM

We're here to make your experience smooth and enjoyable. If you have any questions, don't hesitate to reach out.

Best regards,
Peter Kamau
Founder & CEO
PJ Homes Rentals
📧 peterpj@gmail.com
📱 0700 123 456
  `;
  
  return sendEmail(to, subject, text);
};

// ✅ Booking confirmation email (when booking is created)
export const sendBookingConfirmation = async (
  to: string, 
  name: string, 
  bookingDetails: {
    bookingId: number;
    unitNumber: string;
    unitName: string;
    propertyName: string;
    address: string;
    city: string;
    moveInDate: string;
    monthlyRent: number;
    bedrooms: number;
    bathrooms: number;
    status: string;
  }
) => {
  const subject = `🏠 Booking Confirmation - ${bookingDetails.unitNumber}`;
  
  const formattedRent = new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0
  }).format(bookingDetails.monthlyRent);
  
  const html = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; border-radius: 8px 8px 0 0; text-align: center;">
    <h1 style="margin: 0; font-size: 24px;">🏡 Booking Confirmation</h1>
    <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 16px;">Unit ${bookingDetails.unitNumber} - ${bookingDetails.propertyName}</p>
  </div>
  
  <div style="padding: 25px; background: white; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;">
    
    <div style="background: #e8f5e9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h2 style="margin: 0 0 10px 0; color: #2e7d32;">Booking Submitted Successfully! ✅</h2>
      <p style="margin: 0; color: #666;">Your booking request has been received and is pending approval.</p>
    </div>
    
    <h3 style="color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px;">📋 Booking Summary</h3>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <tr>
        <td style="padding: 8px 0; color: #666;"><strong>Booking ID:</strong></td>
        <td style="padding: 8px 0; color: #333; font-weight: bold;">#${bookingDetails.bookingId}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #666;"><strong>Status:</strong></td>
        <td style="padding: 8px 0;">
          <span style="background: #ff9800; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px;">
            ${bookingDetails.status.toUpperCase()}
          </span>
        </td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #666;"><strong>Booking Date:</strong></td>
        <td style="padding: 8px 0; color: #333;">${new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
      </tr>
    </table>
    
    <h3 style="color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px;">🏡 Property Details</h3>
    <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #666; width: 40%;"><strong>Property:</strong></td>
          <td style="padding: 8px 0; color: #333;">${bookingDetails.propertyName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #666;"><strong>Unit:</strong></td>
          <td style="padding: 8px 0; color: #333;">${bookingDetails.unitNumber} (${bookingDetails.unitName})</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #666;"><strong>Address:</strong></td>
          <td style="padding: 8px 0; color: #333;">${bookingDetails.address}, ${bookingDetails.city}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #666;"><strong>Monthly Rent:</strong></td>
          <td style="padding: 8px 0; color: #333; font-weight: bold; font-size: 18px;">${formattedRent}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #666;"><strong>Bedrooms:</strong></td>
          <td style="padding: 8px 0; color: #333;">${bookingDetails.bedrooms}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #666;"><strong>Bathrooms:</strong></td>
          <td style="padding: 8px 0; color: #333;">${bookingDetails.bathrooms}</td>
        </tr>
      </table>
    </div>
    
    <h3 style="color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px;">📅 Move-in Details</h3>
    <div style="background: #e3f2fd; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <p style="margin: 0 0 10px 0; color: #1976d2; font-weight: bold;">
        🗓️ Move-in Date: ${bookingDetails.moveInDate}
      </p>
      <p style="margin: 0; color: #666; font-size: 14px;">
        ${bookingDetails.status === 'pending' 
          ? 'Your booking is pending approval from the property owner. You will receive another email once approved.' 
          : 'Your booking has been approved! Please contact us to schedule lease signing.'}
      </p>
    </div>
    
    <div style="background: #fff3e0; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #ef6c00;">🔑 Important Information</h4>
      <ol style="margin: 0; padding-left: 20px; color: #666;">
        <li>Keep your Booking ID (#${bookingDetails.bookingId}) for all communications</li>
        <li>${bookingDetails.status === 'pending' 
          ? 'You will receive another email once your booking is approved' 
          : 'Please review the lease agreement carefully before signing'}</li>
        <li>All payments should be made through official channels only</li>
      </ol>
    </div>
    
    <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #667eea;">
      <h4 style="margin: 0 0 10px 0; color: #333;">📞 Contact Support</h4>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Booking Reference:</strong> #${bookingDetails.bookingId}
      </p>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Email:</strong> peterpj@gmail.com
      </p>
      <p style="margin: 0; color: #666;">
        <strong>Phone:</strong> 0700 123 456
      </p>
    </div>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 25px 0;">
    
    <p style="text-align: center; color: #666; font-size: 12px; margin: 0;">
      Thank you for choosing PJ Homes Rentals!<br>
      This is an automated message. Please do not reply to this email.
    </p>
  </div>
</div>
  `;
  
  const text = `
Dear ${name},

Your booking has been confirmed! Here are your booking details:

📋 BOOKING SUMMARY
• Booking ID: ${bookingDetails.bookingId}
• Status: ${bookingDetails.status}
• Booking Date: ${new Date().toLocaleDateString()}

🏡 PROPERTY DETAILS
• Property: ${bookingDetails.propertyName}
• Unit: ${bookingDetails.unitNumber} (${bookingDetails.unitName})
• Address: ${bookingDetails.address}, ${bookingDetails.city}
• Monthly Rent: ${formattedRent}
• Bedrooms: ${bookingDetails.bedrooms}
• Bathrooms: ${bookingDetails.bathrooms}

📅 MOVE-IN DETAILS
• Move-in Date: ${bookingDetails.moveInDate}
• Next Steps: ${bookingDetails.status === 'pending' ? 'Awaiting owner approval' : 'Ready for lease signing'}

🔑 IMPORTANT INFORMATION
1. ${bookingDetails.status === 'pending' ? 'Your booking is pending approval from the property owner.' : 'Your booking has been approved!'}
2. ${bookingDetails.status === 'pending' ? 'You will receive another email once approved.' : 'Please contact us to schedule lease signing.'}
3. Keep this booking ID for reference: ${bookingDetails.bookingId}

📞 CONTACT SUPPORT
If you have any questions about your booking:
• Email: peterpj@gmail.com
• Phone: 0700 123 456
• Reference your Booking ID: ${bookingDetails.bookingId}

Thank you for choosing PJ Homes Rentals!

Best regards,
Peter Kamau
Founder & CEO
PJ Homes Rentals
📧 peterpj@gmail.com
📱 0700 123 456
  `;
  
  return sendEmail(to, subject, text, html);
};

// ✅ Booking approval email
export const sendBookingApproval = async (
  to: string,
  name: string,
  bookingDetails: {
    bookingId: number;
    unitNumber: string;
    propertyName: string;
    moveInDate: string;
    tenantName: string;
    tenantPhone: string;
  }
) => {
  const subject = `✅ Booking Approved - ${bookingDetails.unitNumber}`;
  
  const html = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa;">
  <div style="background: linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%); color: white; padding: 25px; border-radius: 8px 8px 0 0; text-align: center;">
    <h1 style="margin: 0; font-size: 24px;">✅ Booking Approved!</h1>
    <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 16px;">Great news! Your booking has been officially approved</p>
  </div>
  
  <div style="padding: 25px; background: white; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;">
    
    <div style="background: #e8f5e9; padding: 20px; border-radius: 5px; margin-bottom: 20px; text-align: center;">
      <div style="font-size: 48px; margin-bottom: 10px;">🎉</div>
      <h2 style="margin: 0 0 10px 0; color: #2e7d32;">Congratulations!</h2>
      <p style="margin: 0; color: #666; font-size: 16px;">
        Your booking for Unit ${bookingDetails.unitNumber} has been approved!
      </p>
    </div>
    
    <h3 style="color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px;">📋 Approval Details</h3>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <tr>
        <td style="padding: 10px 0; color: #666; width: 40%;"><strong>Booking ID:</strong></td>
        <td style="padding: 10px 0; color: #333; font-weight: bold;">#${bookingDetails.bookingId}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Unit:</strong></td>
        <td style="padding: 10px 0; color: #333;">${bookingDetails.unitNumber}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Property:</strong></td>
        <td style="padding: 10px 0; color: #333;">${bookingDetails.propertyName}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Move-in Date:</strong></td>
        <td style="padding: 10px 0; color: #333;">${bookingDetails.moveInDate}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Status:</strong></td>
        <td style="padding: 10px 0;">
          <span style="background: #4CAF50; color: white; padding: 6px 15px; border-radius: 20px; font-weight: bold;">
            APPROVED ✅
          </span>
        </td>
      </tr>
    </table>
    
    <div style="background: #e3f2fd; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 15px 0; color: #1976d2;">🏡 Next Steps</h4>
      <ol style="margin: 0; padding-left: 20px; color: #333;">
        <li style="margin-bottom: 10px;">
          <strong>Lease Agreement:</strong> You will receive the lease agreement within 24 hours
        </li>
        <li style="margin-bottom: 10px;">
          <strong>Payment:</strong> First month's rent and security deposit due before move-in
        </li>
        <li style="margin-bottom: 10px;">
          <strong>Keys:</strong> Arrange key collection with the property manager
        </li>
        <li>
          <strong>Inspection:</strong> Schedule a unit inspection before moving in
        </li>
      </ol>
    </div>
    
    <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #333;">👤 Tenant Contact</h4>
      <p style="margin: 0 0 5px 0; color: #666;">
        <strong>Name:</strong> ${bookingDetails.tenantName}
      </p>
      <p style="margin: 0; color: #666;">
        <strong>Phone:</strong> ${bookingDetails.tenantPhone}
      </p>
    </div>
    
    <div style="background: #fff3e0; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #ef6c00;">📞 Property Management</h4>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Manager:</strong> Property Manager
      </p>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Contact:</strong> 0712 345 678
      </p>
      <p style="margin: 0; color: #666;">
        <strong>Email:</strong> manager@pjhomes.co.ke
      </p>
    </div>
    
    <div style="background: #ffebee; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #c62828;">⚠️ Important Notes</h4>
      <ul style="margin: 0; padding-left: 20px; color: #666;">
        <li style="margin-bottom: 8px;">Keep your Booking ID (#${bookingDetails.bookingId}) for all communications</li>
        <li style="margin-bottom: 8px;">Review the lease agreement carefully before signing</li>
        <li>All payments should be made through official channels only</li>
      </ul>
    </div>
    
    <div style="text-align: center; padding: 20px; background: #f8f9fa; border-radius: 5px;">
      <p style="margin: 0 0 15px 0; color: #666; font-size: 18px;">
        Welcome to your new home! We're excited to have you as part of our community. 🏡
      </p>
    </div>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 25px 0;">
    
    <p style="text-align: center; color: #666; font-size: 12px; margin: 0;">
      Best regards,<br>
      Peter Kamau<br>
      Founder & CEO, PJ Homes Rentals<br>
      📧 peterpj@gmail.com | 📱 0700 123 456
    </p>
  </div>
</div>
  `;
  
  const text = `
Dear ${name},

Great news! Your booking has been officially approved! 🎉

📋 APPROVAL DETAILS
• Booking ID: ${bookingDetails.bookingId}
• Unit: ${bookingDetails.unitNumber}
• Property: ${bookingDetails.propertyName}
• Move-in Date: ${bookingDetails.moveInDate}
• Status: APPROVED ✅

🏡 NEXT STEPS
1. Lease Agreement: You will receive the lease agreement within 24 hours
2. Payment: First month's rent and security deposit due before move-in
3. Keys: Arrange key collection with the property manager
4. Inspection: Schedule a unit inspection before moving in

👤 TENANT CONTACT
• Name: ${bookingDetails.tenantName}
• Phone: ${bookingDetails.tenantPhone}

📞 PROPERTY MANAGEMENT
• Manager: Property Manager
• Contact: 0712 345 678
• Email: manager@pjhomes.co.ke

⚠️ IMPORTANT NOTES
• Keep your Booking ID (${bookingDetails.bookingId}) for all communications
• Review the lease agreement carefully before signing
• All payments should be made through official channels only

Welcome to your new home! We're excited to have you as part of our community.

Best regards,
Peter Kamau
Founder & CEO
PJ Homes Rentals
📧 peterpj@gmail.com
📱 0700 123 456
  `;
  
  return sendEmail(to, subject, text, html);
};

// ✅ Booking update email
export const sendBookingUpdate = async (
  to: string,
  name: string,
  bookingDetails: {
    bookingId: number;
    unitNumber: string;
    previousDate: string;
    newDate: string;
    changes: string[];
  }
) => {
  const subject = `📝 Booking Updated - ${bookingDetails.unitNumber}`;
  
  const changesList = bookingDetails.changes.map(change => `<li style="margin-bottom: 8px;">${change}</li>`).join('');
  
  const html = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa;">
  <div style="background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%); color: white; padding: 25px; border-radius: 8px 8px 0 0; text-align: center;">
    <h1 style="margin: 0; font-size: 24px;">📝 Booking Updated</h1>
    <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 16px;">Your booking details have been modified</p>
  </div>
  
  <div style="padding: 25px; background: white; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;">
    
    <div style="background: #e3f2fd; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
      <h2 style="margin: 0 0 10px 0; color: #1976d2;">Booking Details Updated</h2>
      <p style="margin: 0; color: #666;">
        Your booking for Unit ${bookingDetails.unitNumber} has been updated. Please review the changes below.
      </p>
    </div>
    
    <h3 style="color: #333; border-bottom: 2px solid #2196F3; padding-bottom: 10px;">📋 Update Summary</h3>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <tr>
        <td style="padding: 10px 0; color: #666; width: 40%;"><strong>Booking ID:</strong></td>
        <td style="padding: 10px 0; color: #333; font-weight: bold;">#${bookingDetails.bookingId}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Unit:</strong></td>
        <td style="padding: 10px 0; color: #333;">${bookingDetails.unitNumber}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Update Date:</strong></td>
        <td style="padding: 10px 0; color: #333;">${new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
      </tr>
    </table>
    
    <div style="background: #fff8e1; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 15px 0; color: #ff8f00;">🔄 Changes Made</h4>
      <ul style="margin: 0; padding-left: 20px; color: #666;">
        ${changesList}
      </ul>
    </div>
    
    <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #333;">📅 Date Changes</h4>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #666; width: 40%;"><strong>Previous Move-in:</strong></td>
          <td style="padding: 8px 0; color: #999; text-decoration: line-through;">${bookingDetails.previousDate}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #666;"><strong>New Move-in:</strong></td>
          <td style="padding: 8px 0; color: #4CAF50; font-weight: bold;">${bookingDetails.newDate}</td>
        </tr>
      </table>
    </div>
    
    <div style="background: #ffebee; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #c62828;">⚠️ Important Notes</h4>
      <ol style="margin: 0; padding-left: 20px; color: #666;">
        <li style="margin-bottom: 8px;">These changes have been recorded in our system</li>
        <li style="margin-bottom: 8px;">Please review the updated details carefully</li>
        <li>Contact us immediately if you did not request these changes</li>
      </ol>
    </div>
    
    <div style="background: #e8f5e9; padding: 15px; border-radius: 5px;">
      <h4 style="margin: 0 0 10px 0; color: #2e7d32;">📞 Contact Support</h4>
      <p style="margin: 0 0 8px 0; color: #666;">
        If you have questions about these changes:
      </p>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Email:</strong> peterpj@gmail.com
      </p>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Phone:</strong> 0700 123 456
      </p>
      <p style="margin: 0; color: #666;">
        <strong>Reference:</strong> Booking ID #${bookingDetails.bookingId}
      </p>
    </div>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 25px 0;">
    
    <p style="text-align: center; color: #666; font-size: 12px; margin: 0;">
      Best regards,<br>
      PJ Homes Rentals Team<br>
      📧 peterpj@gmail.com | 📱 0700 123 456
    </p>
  </div>
</div>
  `;
  
  const text = `
Dear ${name},

Your booking details have been updated.

📋 UPDATE SUMMARY
• Booking ID: ${bookingDetails.bookingId}
• Unit: ${bookingDetails.unitNumber}
• Update Date: ${new Date().toLocaleDateString()}

🔄 CHANGES MADE
${bookingDetails.changes.map(change => `• ${change}`).join('\n')}

📅 DATE CHANGES
• Previous Move-in: ${bookingDetails.previousDate}
• New Move-in: ${bookingDetails.newDate}

⚠️ IMPORTANT NOTES
1. These changes have been recorded in our system
2. Please review the updated details
3. Contact us if you did not request these changes

📞 CONTACT SUPPORT
If you have questions about these changes:
• Email: peterpj@gmail.com
• Phone: 0700 123 456
• Reference: Booking ID ${bookingDetails.bookingId}

Best regards,
PJ Homes Rentals Team
📧 peterpj@gmail.com
📱 0700 123 456
  `;
  
  return sendEmail(to, subject, text, html);
};

// ✅ Booking rejection email
export const sendBookingRejection = async (
  to: string,
  name: string,
  bookingDetails: {
    bookingId: number;
    unitNumber: string;
    propertyName: string;
    moveInDate: string;
    reason: string;
  }
) => {
  const subject = `❌ Booking Declined - ${bookingDetails.unitNumber}`;
  
  const html = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa;">
  <div style="background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%); color: white; padding: 25px; border-radius: 8px 8px 0 0; text-align: center;">
    <h1 style="margin: 0; font-size: 24px;">❌ Booking Declined</h1>
    <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 16px;">Unit ${bookingDetails.unitNumber} - ${bookingDetails.propertyName}</p>
  </div>
  
  <div style="padding: 25px; background: white; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;">
    
    <div style="background: #ffebee; padding: 20px; border-radius: 5px; margin-bottom: 20px; text-align: center;">
      <div style="font-size: 48px; margin-bottom: 10px;">😔</div>
      <h2 style="margin: 0 0 10px 0; color: #d32f2f;">We regret to inform you</h2>
      <p style="margin: 0; color: #666; font-size: 16px;">
        Your booking request has not been approved
      </p>
    </div>
    
    <h3 style="color: #333; border-bottom: 2px solid #f44336; padding-bottom: 10px;">📋 Booking Details</h3>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <tr>
        <td style="padding: 10px 0; color: #666; width: 40%;"><strong>Booking ID:</strong></td>
        <td style="padding: 10px 0; color: #333;">#${bookingDetails.bookingId}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Unit:</strong></td>
        <td style="padding: 10px 0; color: #333;">${bookingDetails.unitNumber}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Property:</strong></td>
        <td style="padding: 10px 0; color: #333;">${bookingDetails.propertyName}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Move-in Date:</strong></td>
        <td style="padding: 10px 0; color: #333;">${bookingDetails.moveInDate}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #666;"><strong>Status:</strong></td>
        <td style="padding: 10px 0;">
          <span style="background: #f44336; color: white; padding: 6px 15px; border-radius: 20px; font-weight: bold;">
            DECLINED ❌
          </span>
        </td>
      </tr>
    </table>
    
    <div style="background: #fff3e0; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #ef6c00;">📝 Reason for Decline</h4>
      <p style="margin: 0; color: #666; font-style: italic;">
        "${bookingDetails.reason}"
      </p>
    </div>
    
    <div style="background: #f3e5f5; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 15px 0; color: #7b1fa2;">🏡 Alternative Options</h4>
      <p style="margin: 0 0 10px 0; color: #666;">
        Don't worry! We have other great properties available:
      </p>
      <ul style="margin: 0; padding-left: 20px; color: #666;">
        <li style="margin-bottom: 8px;">Browse similar units in the same area</li>
        <li style="margin-bottom: 8px;">Consider different move-in dates</li>
        <li style="margin-bottom: 8px;">Explore properties in different neighborhoods</li>
        <li>Contact our support for personalized recommendations</li>
      </ul>
    </div>
    
    <div style="background: #e8f5e9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 10px 0; color: #2e7d32;">📞 Next Steps & Support</h4>
      <p style="margin: 0 0 8px 0; color: #666;">
        If you'd like to explore other options or have questions:
      </p>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Email:</strong> peterpj@gmail.com
      </p>
      <p style="margin: 0 0 8px 0; color: #666;">
        <strong>Phone:</strong> 0700 123 456
      </p>
      <p style="margin: 0; color: #666;">
        <strong>Reference:</strong> Booking ID #${bookingDetails.bookingId}
      </p>
    </div>
    
    <div style="text-align: center; padding: 20px; background: #f8f9fa; border-radius: 5px;">
      <p style="margin: 0; color: #666; font-size: 16px;">
        We appreciate your interest in PJ Homes Rentals and hope to assist you in finding your perfect home soon! 🏡
      </p>
    </div>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 25px 0;">
    
    <p style="text-align: center; color: #666; font-size: 12px; margin: 0;">
      Best regards,<br>
      Peter Kamau<br>
      Founder & CEO, PJ Homes Rentals<br>
      📧 peterpj@gmail.com | 📱 0700 123 456
    </p>
  </div>
</div>
  `;
  
  const text = `
Dear ${name},

We regret to inform you that your booking request has been declined.

📋 BOOKING DETAILS
• Booking ID: ${bookingDetails.bookingId}
• Unit: ${bookingDetails.unitNumber}
• Property: ${bookingDetails.propertyName}
• Move-in Date: ${bookingDetails.moveInDate}
• Status: DECLINED ❌

📝 REASON FOR DECLINE
"${bookingDetails.reason}"

🏡 ALTERNATIVE OPTIONS
Don't worry! We have other great properties available:
1. Browse similar units in the same area
2. Consider different move-in dates
3. Explore properties in different neighborhoods
4. Contact our support for personalized recommendations

📞 NEXT STEPS & SUPPORT
If you'd like to explore other options or have questions:
• Email: peterpj@gmail.com
• Phone: 0700 123 456
• Reference: Booking ID ${bookingDetails.bookingId}

We appreciate your interest in PJ Homes Rentals and hope to assist you in finding your perfect home soon!

Best regards,
Peter Kamau
Founder & CEO
PJ Homes Rentals
📧 peterpj@gmail.com
📱 0700 123 456
  `;
  
  return sendEmail(to, subject, text, html);
};