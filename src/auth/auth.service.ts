// src/auth/auth.service.ts
import { getDbPool } from "../db/config.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendWelcomeEmail } from "../mailer/mailer.js";

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    UserID: number;
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string | null;
    UserType: string;
    IsActive: boolean;
    CreatedAt: Date;
  };
}

export interface RegisterData {
  FirstName: string;
  LastName: string;
  Email: string;
  Password: string;
  PhoneNumber?: string;
  UserType?: string;
}

// ✅ Helper function to generate JWT token
const generateToken = (userId: number, email: string, userType: string): string => {
  const jwtSecret = process.env.JWT_SECRET || "pj-homes-rentals-secret-key-2024";
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  
  return jwt.sign(
    {
      userId,
      email,
      userType,
      iat: Math.floor(Date.now() / 1000)
    },
    jwtSecret,
    { expiresIn: expiresIn as jwt.SignOptions['expiresIn'] }
  );
};

// ✅ Verify JWT token
export const verifyToken = (token: string): any => {
  try {
    const jwtSecret = process.env.JWT_SECRET || "pj-homes-rentals-secret-key-2024";
    return jwt.verify(token, jwtSecret);
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
};

// ✅ Send welcome email (async, won't block registration)
const sendRegistrationEmail = async (email: string, firstName: string, lastName: string, userType: string) => {
  try {
    console.log(`📧 Attempting to send welcome email to: ${email}`);
    
    const subject = "🎉 Welcome to PJ Homes Rentals!";
    const name = `${firstName} ${lastName}`;
    
    // Customize message based on user type
    let userSpecificFeatures = "";
    switch(userType.toLowerCase()) {
      case 'tenant':
        userSpecificFeatures = `
🏠 For Tenants:
- Browse available rental units
- Submit booking requests
- Report maintenance issues
- Make online payments
- Track your lease agreements
        `;
        break;
      case 'owner':
        userSpecificFeatures = `
🏢 For Property Owners:
- List your rental properties
- Add units and set rental prices
- Review booking requests
- Manage maintenance issues
- Track rental income
        `;
        break;
      case 'admin':
        userSpecificFeatures = `
⚙️ For Administrators:
- Manage system users
- Oversee all properties
- Monitor system activity
- Generate reports
- Handle escalated issues
        `;
        break;
    }
    
    const text = `
Dear ${firstName},

A warm welcome to PJ Homes Rentals! We're thrilled to have you join our community.

${userSpecificFeatures}

🔐 Account Security Tips:
- Keep your password secure and don't share it
- Log out from shared devices
- Update your password regularly
- Enable two-factor authentication if available

📞 Need Help?
- Email: peterpj018@gmail.com
- Phone: 0700 123 456
- Hours: Mon-Fri, 8AM-5PM

🎯 Get Started:
1. Complete your profile
2. Browse available properties
3. Start your rental journey!

We're here to make your experience smooth and enjoyable. If you have any questions, don't hesitate to reach out.

Best regards,
Peter Kamau
Founder & CEO
PJ Homes Rentals
📧 peterpj018@gmail.com
📱 0700 123 456
    `;
    
    // Update the from address to use peterpj018@gmail.com
    const info = await sendWelcomeEmail(email, name);
    
    console.log(`✅ Welcome email sent successfully to ${email}`);
    return info;
    
  } catch (error) {
    console.error(`❌ Failed to send welcome email to ${email}:`, error);
    // Don't throw error - registration should still succeed even if email fails
    return null;
  }
};

// ✅ Register new user with email notification
export const registerAndLogin = async (data: RegisterData): Promise<AuthResponse> => {
  const db = await getDbPool();
  
  try {
    console.log("Starting registration for:", data.Email);
    
    // Validate required fields
    if (!data.FirstName?.trim() || !data.LastName?.trim() || !data.Email?.trim() || !data.Password?.trim()) {
      return {
        success: false,
        message: "FirstName, LastName, Email, and Password are required"
      };
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.Email)) {
      return {
        success: false,
        message: "Invalid email format"
      };
    }
    
    // Validate password strength
    if (data.Password.length < 6) {
      return {
        success: false,
        message: "Password must be at least 6 characters"
      };
    }
    
    // Check if email already exists
    const emailCheck = await db.request()
      .input("Email", data.Email.trim())
      .query("SELECT UserID FROM Users WHERE Email = @Email");
      
    if (emailCheck.recordset.length > 0) {
      return {
        success: false,
        message: "Email already registered"
      };
    }
    
    // Default to tenant if not specified
    const userType = (data.UserType?.toLowerCase() || "tenant") as "admin" | "owner" | "tenant";
    
    // Validate user type
    const validUserTypes = ['admin', 'owner', 'tenant'];
    if (!validUserTypes.includes(userType)) {
      return {
        success: false,
        message: "UserType must be admin, owner, or tenant"
      };
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(data.Password, 10);
    
    // Insert user and return all user data
    const query = `
      INSERT INTO Users (FirstName, LastName, Email, PasswordHash, PhoneNumber, UserType)
      OUTPUT INSERTED.UserID, INSERTED.FirstName, INSERTED.LastName, 
             INSERTED.Email, INSERTED.PhoneNumber, INSERTED.UserType,
             INSERTED.IsActive, INSERTED.CreatedAt
      VALUES (@FirstName, @LastName, @Email, @PasswordHash, @PhoneNumber, @UserType)
    `;
    
    const result = await db.request()
      .input("FirstName", data.FirstName.trim())
      .input("LastName", data.LastName.trim())
      .input("Email", data.Email.trim())
      .input("PasswordHash", hashedPassword)
      .input("PhoneNumber", data.PhoneNumber?.trim() || null)
      .input("UserType", userType)
      .query(query);
      
    if (result.recordset.length === 0) {
      return {
        success: false,
        message: "Failed to create user"
      };
    }
    
    const user = result.recordset[0];
    console.log("✅ User registered successfully:", user.Email);
    
    // Generate JWT token (auto-login after registration)
    const token = generateToken(user.UserID, user.Email, user.UserType);
    
    // Send welcome email ASYNCHRONOUSLY (don't wait for it)
    // This ensures registration isn't delayed by email service issues
    sendRegistrationEmail(user.Email, user.FirstName, user.LastName, user.UserType)
      .then(emailResult => {
        if (emailResult) {
          console.log(`📧 Welcome email queued for ${user.Email}`);
        }
      })
      .catch(emailError => {
        console.error(`❌ Email sending error (non-blocking):`, emailError);
      });
    
    return {
      success: true,
      message: "Registration successful. You are now logged in! A welcome email has been sent.",
      token,
      user: {
        UserID: user.UserID,
        FirstName: user.FirstName,
        LastName: user.LastName,
        Email: user.Email,
        PhoneNumber: user.PhoneNumber,
        UserType: user.UserType,
        IsActive: user.IsActive,
        CreatedAt: user.CreatedAt
      }
    };
    
  } catch (error: any) {
    console.error("Registration error:", error);
    
    // Handle specific SQL errors
    if (error.number === 2627) { // Unique constraint violation
      return {
        success: false,
        message: "Email already registered"
      };
    }
    
    return {
      success: false,
      message: error.message || "Registration failed. Please try again."
    };
  }
};

// ✅ Login user
export const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
  const db = await getDbPool();
  
  try {
    console.log("Login attempt for:", email);
    
    // Validate inputs
    if (!email?.trim() || !password?.trim()) {
      return {
        success: false,
        message: "Email and password are required"
      };
    }
    
    // Get user with password
    const query = `
      SELECT UserID, FirstName, LastName, Email, PhoneNumber, UserType, 
             PasswordHash, IsActive, CreatedAt
      FROM Users 
      WHERE Email = @Email
    `;
    
    const result = await db.request()
      .input("Email", email.trim())
      .query(query);
      
    if (result.recordset.length === 0) {
      console.log("Login failed: User not found");
      return {
        success: false,
        message: "Invalid email or password"
      };
    }
    
    const user = result.recordset[0];
    
    // Check if account is active
    if (!user.IsActive) {
      return {
        success: false,
        message: "Account is deactivated. Please contact support."
      };
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.PasswordHash);
    if (!isValidPassword) {
      console.log("Login failed: Invalid password");
      return {
        success: false,
        message: "Invalid email or password"
      };
    }
    
    // Generate JWT token
    const token = generateToken(user.UserID, user.Email, user.UserType);
    console.log("✅ Login successful for:", user.Email);
    
    return {
      success: true,
      message: "Login successful",
      token,
      user: {
        UserID: user.UserID,
        FirstName: user.FirstName,
        LastName: user.LastName,
        Email: user.Email,
        PhoneNumber: user.PhoneNumber,
        UserType: user.UserType,
        IsActive: user.IsActive,
        CreatedAt: user.CreatedAt
      }
    };
    
  } catch (error: any) {
    console.error("Login error:", error);
    return {
      success: false,
      message: error.message || "Login failed. Please try again."
    };
  }
};

// ✅ Get user profile (for authenticated requests)
export const getUserProfile = async (userId: number): Promise<AuthResponse> => {
  const db = await getDbPool();
  
  try {
    const query = `
      SELECT UserID, FirstName, LastName, Email, PhoneNumber, UserType, 
             IsActive, CreatedAt
      FROM Users 
      WHERE UserID = @UserID
    `;
    
    const result = await db.request()
      .input("UserID", userId)
      .query(query);
      
    if (result.recordset.length === 0) {
      return {
        success: false,
        message: "User not found"
      };
    }
    
    const user = result.recordset[0];
    
    return {
      success: true,
      message: "Profile retrieved successfully",
      user: {
        UserID: user.UserID,
        FirstName: user.FirstName,
        LastName: user.LastName,
        Email: user.Email,
        PhoneNumber: user.PhoneNumber,
        UserType: user.UserType,
        IsActive: user.IsActive,
        CreatedAt: user.CreatedAt
      }
    };
    
  } catch (error: any) {
    console.error("Get profile error:", error);
    return {
      success: false,
      message: error.message || "Failed to get profile"
    };
  }
};

// ✅ Change password
export const changePassword = async (
  userId: number, 
  currentPassword: string, 
  newPassword: string
): Promise<AuthResponse> => {
  const db = await getDbPool();
  
  try {
    if (!currentPassword?.trim() || !newPassword?.trim()) {
      return {
        success: false,
        message: "Current password and new password are required"
      };
    }
    
    if (newPassword.length < 6) {
      return {
        success: false,
        message: "New password must be at least 6 characters"
      };
    }
    
    // Get current password hash
    const query = `
      SELECT PasswordHash FROM Users WHERE UserID = @UserID
    `;
    
    const result = await db.request()
      .input("UserID", userId)
      .query(query);
      
    if (result.recordset.length === 0) {
      return {
        success: false,
        message: "User not found"
      };
    }
    
    const currentHash = result.recordset[0].PasswordHash;
    
    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, currentHash);
    if (!isValid) {
      return {
        success: false,
        message: "Current password is incorrect"
      };
    }
    
    // Hash new password
    const newHash = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await db.request()
      .input("UserID", userId)
      .input("PasswordHash", newHash)
      .query("UPDATE Users SET PasswordHash = @PasswordHash WHERE UserID = @UserID");
      
    return {
      success: true,
      message: "Password changed successfully"
    };
    
  } catch (error: any) {
    console.error("Change password error:", error);
    return {
      success: false,
      message: error.message || "Failed to change password"
    };
  }
};