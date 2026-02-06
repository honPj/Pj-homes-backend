// src/Incidents/incident.service.ts
import { getDbPool } from "../db/config.js";
import { sendEmail } from "../mailer/mailer.js";

export interface IncidentResponse {
  IncidentID: number;
  TenantID: number;
  UnitID: number;
  Title: string;
  Description: string;
  Category: string;
  Status: string;
  Priority: string;
  ReportedDate: Date;
  ResolvedDate: Date | null;
  AssignedTo: number | null;
  ResolutionNotes: string | null;
  
  tenant?: {
    UserID: number;
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
  } | null;
  
  unit?: {
    UnitID: number;
    UnitNumber: string;
    UnitName: string | null;
  } | null;
  
  assignedUser?: {
    UserID: number;
    FirstName: string;
    LastName: string;
    UserType: string;
  } | null;
}

// ✅ Get all incidents
export const getAllIncidents = async (): Promise<IncidentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT i.*, 
           t.FirstName as t_FirstName, t.LastName as t_LastName,
           t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
           u.UnitNumber, u.UnitName,
           a.FirstName as a_FirstName, a.LastName as a_LastName, a.UserType as a_UserType
    FROM Incidents i
    LEFT JOIN Users t ON i.TenantID = t.UserID
    LEFT JOIN Units u ON i.UnitID = u.UnitID
    LEFT JOIN Users a ON i.AssignedTo = a.UserID
    ORDER BY 
      CASE i.Priority 
        WHEN 'emergency' THEN 1
        WHEN 'high' THEN 2
        WHEN 'medium' THEN 3
        WHEN 'low' THEN 4
      END,
      i.ReportedDate DESC
  `;
  const result = await db.request().query(query);
  
  return result.recordset.map((row: any) => ({
    IncidentID: row.IncidentID,
    TenantID: row.TenantID,
    UnitID: row.UnitID,
    Title: row.Title,
    Description: row.Description,
    Category: row.Category,
    Status: row.Status,
    Priority: row.Priority,
    ReportedDate: row.ReportedDate,
    ResolvedDate: row.ResolvedDate,
    AssignedTo: row.AssignedTo,
    ResolutionNotes: row.ResolutionNotes,
    
    tenant: row.t_FirstName ? {
      UserID: row.TenantID,
      FirstName: row.t_FirstName,
      LastName: row.t_LastName,
      Email: row.t_Email,
      PhoneNumber: row.t_PhoneNumber
    } : null,
    
    unit: row.UnitNumber ? {
      UnitID: row.UnitID,
      UnitNumber: row.UnitNumber,
      UnitName: row.UnitName
    } : null,
    
    assignedUser: row.a_FirstName ? {
      UserID: row.AssignedTo,
      FirstName: row.a_FirstName,
      LastName: row.a_LastName,
      UserType: row.a_UserType
    } : null
  }));
};

// ✅ Get incident by ID
export const getIncidentById = async (IncidentID: number): Promise<IncidentResponse | null> => {
  const db = await getDbPool();
  const query = `
    SELECT i.*, 
           t.FirstName as t_FirstName, t.LastName as t_LastName,
           t.Email as t_Email, t.PhoneNumber as t_PhoneNumber,
           u.UnitNumber, u.UnitName,
           a.FirstName as a_FirstName, a.LastName as a_LastName, a.UserType as a_UserType
    FROM Incidents i
    LEFT JOIN Users t ON i.TenantID = t.UserID
    LEFT JOIN Units u ON i.UnitID = u.UnitID
    LEFT JOIN Users a ON i.AssignedTo = a.UserID
    WHERE i.IncidentID = @IncidentID
  `;
  const result = await db.request()
    .input("IncidentID", IncidentID)
    .query(query);
    
  if (!result.recordset.length) return null;
  
  const row = result.recordset[0];
  return {
    IncidentID: row.IncidentID,
    TenantID: row.TenantID,
    UnitID: row.UnitID,
    Title: row.Title,
    Description: row.Description,
    Category: row.Category,
    Status: row.Status,
    Priority: row.Priority,
    ReportedDate: row.ReportedDate,
    ResolvedDate: row.ResolvedDate,
    AssignedTo: row.AssignedTo,
    ResolutionNotes: row.ResolutionNotes,
    
    tenant: row.t_FirstName ? {
      UserID: row.TenantID,
      FirstName: row.t_FirstName,
      LastName: row.t_LastName,
      Email: row.t_Email,
      PhoneNumber: row.t_PhoneNumber
    } : null,
    
    unit: row.UnitNumber ? {
      UnitID: row.UnitID,
      UnitNumber: row.UnitNumber,
      UnitName: row.UnitName
    } : null,
    
    assignedUser: row.a_FirstName ? {
      UserID: row.AssignedTo,
      FirstName: row.a_FirstName,
      LastName: row.a_LastName,
      UserType: row.a_UserType
    } : null
  };
};

// ✅ Report incident
export const reportIncident = async (data: {
  TenantID: number;
  UnitID: number;
  Title: string;
  Description: string;
  Category: string;
  Priority?: string;
}): Promise<{ message: string; incidentId?: number }> => {
  const db = await getDbPool();
  
  // Verify tenant and unit exist
  const tenantCheck = await db.request()
    .input("TenantID", data.TenantID)
    .query("SELECT UserID, Email, FirstName FROM Users WHERE UserID = @TenantID AND UserType = 'tenant'");
    
  if (!tenantCheck.recordset.length) {
    throw new Error("Invalid tenant ID");
  }
  
  const tenant = tenantCheck.recordset[0];
  
  const unitCheck = await db.request()
    .input("UnitID", data.UnitID)
    .query("SELECT UnitNumber, PropertyID FROM Units WHERE UnitID = @UnitID");
    
  if (!unitCheck.recordset.length) {
    throw new Error("Invalid unit ID");
  }
  
  const unit = unitCheck.recordset[0];
  
  // Get property owner
  const ownerQuery = await db.request()
    .input("PropertyID", unit.PropertyID)
    .query("SELECT OwnerID FROM Properties WHERE PropertyID = @PropertyID");
    
  const ownerId = ownerQuery.recordset[0]?.OwnerID;
  
  const query = `
    INSERT INTO Incidents (TenantID, UnitID, Title, Description, Category, Priority, Status)
    OUTPUT INSERTED.IncidentID
    VALUES (@TenantID, @UnitID, @Title, @Description, @Category, @Priority, 'reported')
  `;
  
  try {
    const result = await db.request()
      .input("TenantID", data.TenantID)
      .input("UnitID", data.UnitID)
      .input("Title", data.Title)
      .input("Description", data.Description)
      .input("Category", data.Category)
      .input("Priority", data.Priority || 'medium')
      .query(query);
      
    const incidentId = result.recordset[0]?.IncidentID;
    
    if (incidentId) {
      // Send notifications
      try {
        // Email to tenant
        const tenantEmail = `
Dear ${tenant.FirstName},

Your maintenance request has been received! 🔧

Incident Details:
- Title: ${data.Title}
- Category: ${data.Category}
- Priority: ${data.Priority || 'medium'}
- Status: Reported
- Incident ID: ${incidentId}

We will assign someone to investigate and resolve this issue as soon as possible.

Thank you for reporting this issue.

PJ Homes Rentals
        `;
        
        await sendEmail(tenant.Email, "PJ Homes - Maintenance Request Received", tenantEmail);
        
        // Email to owner if available
        if (ownerId) {
          const ownerResult = await db.request()
            .input("OwnerID", ownerId)
            .query("SELECT Email, FirstName FROM Users WHERE UserID = @OwnerID");
            
          if (ownerResult.recordset.length) {
            const owner = ownerResult.recordset[0];
            const ownerEmail = `
Dear ${owner.FirstName},

A new maintenance request has been reported by a tenant.

Incident Details:
- Title: ${data.Title}
- Category: ${data.Category}
- Priority: ${data.Priority || 'medium'}
- Unit: ${unit.UnitNumber}
- Tenant: ${tenant.FirstName}
- Description: ${data.Description.substring(0, 200)}...

Please review and assign this incident in your dashboard.

PJ Homes Rentals
            `;
            
            await sendEmail(owner.Email, "PJ Homes - New Maintenance Request", ownerEmail);
          }
        }
        
        console.log("📧 Incident notification emails sent.");
      } catch (emailError) {
        console.error("❌ Failed to send incident emails:", emailError);
      }
      
      return {
        message: "Incident reported successfully ✅",
        incidentId
      };
    } else {
      return { message: "Failed to report incident ❌" };
    }
  } catch (error: any) {
    throw new Error(error.message || "Failed to report incident");
  }
};

// ✅ Update incident
export const updateIncident = async (
  IncidentID: number,
  data: {
    Title?: string;
    Description?: string;
    Category?: string;
    Status?: string;
    Priority?: string;
    ResolutionNotes?: string;
    AssignedTo?: number;
  }
): Promise<IncidentResponse | null> => {
  const db = await getDbPool();
  
  const query = `
    UPDATE Incidents
    SET
      Title = COALESCE(@Title, Title),
      Description = COALESCE(@Description, Description),
      Category = COALESCE(@Category, Category),
      Status = COALESCE(@Status, Status),
      Priority = COALESCE(@Priority, Priority),
      ResolutionNotes = COALESCE(@ResolutionNotes, ResolutionNotes),
      AssignedTo = COALESCE(@AssignedTo, AssignedTo),
      ResolvedDate = CASE 
        WHEN @Status = 'resolved' OR @Status = 'closed' THEN COALESCE(ResolvedDate, GETDATE())
        ELSE ResolvedDate
      END
    WHERE IncidentID = @IncidentID
  `;
  
  await db.request()
    .input("IncidentID", IncidentID)
    .input("Title", data.Title ?? null)
    .input("Description", data.Description ?? null)
    .input("Category", data.Category ?? null)
    .input("Status", data.Status ?? null)
    .input("Priority", data.Priority ?? null)
    .input("ResolutionNotes", data.ResolutionNotes ?? null)
    .input("AssignedTo", data.AssignedTo ?? null)
    .query(query);
    
  return await getIncidentById(IncidentID);
};

// ✅ Get incidents by tenant
export const getIncidentsByTenant = async (TenantID: number): Promise<IncidentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT i.*, u.UnitNumber, u.UnitName
    FROM Incidents i
    LEFT JOIN Units u ON i.UnitID = u.UnitID
    WHERE i.TenantID = @TenantID
    ORDER BY i.ReportedDate DESC
  `;
  const result = await db.request()
    .input("TenantID", TenantID)
    .query(query);
  return result.recordset;
};

// ✅ Get incidents by unit
export const getIncidentsByUnit = async (UnitID: number): Promise<IncidentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT i.*, t.FirstName, t.LastName, t.PhoneNumber
    FROM Incidents i
    LEFT JOIN Users t ON i.TenantID = t.UserID
    WHERE i.UnitID = @UnitID
    ORDER BY i.ReportedDate DESC
  `;
  const result = await db.request()
    .input("UnitID", UnitID)
    .query(query);
  return result.recordset;
};

// ✅ Get open incidents
export const getOpenIncidents = async (): Promise<IncidentResponse[]> => {
  const db = await getDbPool();
  const query = `
    SELECT i.*, t.FirstName, t.LastName, u.UnitNumber
    FROM Incidents i
    LEFT JOIN Users t ON i.TenantID = t.UserID
    LEFT JOIN Units u ON i.UnitID = u.UnitID
    WHERE i.Status IN ('reported', 'in_progress')
    ORDER BY 
      CASE i.Priority 
        WHEN 'emergency' THEN 1
        WHEN 'high' THEN 2
        WHEN 'medium' THEN 3
        WHEN 'low' THEN 4
      END,
      i.ReportedDate
  `;
  const result = await db.request().query(query);
  return result.recordset;
};