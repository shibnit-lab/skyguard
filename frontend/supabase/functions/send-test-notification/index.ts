import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  employeeName?: string;
  employeeEmail?: string;
  designation?: string;
  agency?: string;
  // New fields for medical authorizer notifications
  to?: string[];
  testType?: "result_submitted" | "flagged_result" | "normal_result";
  employeeId?: string;
  testData?: {
    testDate: string;
    bloodGroup: string;
    designation: string;
    agency: string;
  };
  resultNotes?: string;
  hasAttachment?: boolean;
}

const generateResultEmailTemplate = (
  employeeName: string,
  testType: "result_submitted" | "flagged_result" | "normal_result",
  testData?: any,
  resultNotes?: string,
  isAdmin: boolean = false
): string => {
  const statusColor =
    testType === "flagged_result" ? "#dc2626" : "#16a34a";
  const statusText =
    testType === "flagged_result" ? "Abnormal Results" : "Results Submitted";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .status-badge { background: ${statusColor}; color: white; padding: 10px 20px; border-radius: 4px; display: inline-block; margin: 20px auto; font-weight: bold; text-align: center; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
          .info-item { padding: 15px; background: white; border-radius: 4px; border-left: 4px solid ${statusColor}; }
          .info-item label { display: block; font-size: 12px; color: #6b7280; text-transform: uppercase; margin-bottom: 5px; }
          .info-item value { display: block; font-size: 16px; font-weight: bold; }
          .notes { background: white; padding: 20px; margin: 20px 0; border-radius: 4px; border-left: 4px solid #3b82f6; }
          .notes-title { font-weight: bold; margin-bottom: 10px; }
          .footer { background: #f3f4f6; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; border-radius: 0 0 8px 8px; }
          .flag-warning { background: #fee2e2; border: 1px solid #fecaca; padding: 15px; border-radius: 4px; margin: 20px 0; color: #991b1b; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Blood Test Result Notification</h1>
            <p>SkyGuard Health Management System</p>
          </div>
          
          <div class="content">
            <p>Dear ${isAdmin ? "Administrator" : employeeName},</p>
            
            <p>${
              isAdmin
                ? `Blood test results have been submitted for <strong>${employeeName}</strong>.`
                : `Your blood test results have been processed and are ready for review.`
            }</p>

            <div style="text-align: center;">
              <span class="status-badge">${statusText}</span>
            </div>

            ${
              testData
                ? `
            <div class="info-grid">
              <div class="info-item">
                <label>Employee Name</label>
                <value>${employeeName}</value>
              </div>
              <div class="info-item">
                <label>Blood Group</label>
                <value style="color: #dc2626;">${testData.bloodGroup}</value>
              </div>
              <div class="info-item">
                <label>Test Date</label>
                <value>${new Date(testData.testDate).toLocaleDateString()}</value>
              </div>
              <div class="info-item">
                <label>Designation</label>
                <value>${testData.designation}</value>
              </div>
              <div class="info-item">
                <label>Agency</label>
                <value>${testData.agency}</value>
              </div>
            </div>
            `
                : ""
            }

            ${
              resultNotes
                ? `
            <div class="notes">
              <div class="notes-title">Test Results & Notes:</div>
              <p>${resultNotes.replace(/\n/g, "<br>")}</p>
            </div>
            `
                : ""
            }

            ${
              testType === "flagged_result"
                ? `
            <div class="flag-warning">
              <strong>⚠️ Important Notice:</strong> This test has been flagged for abnormal results. Please review the detailed results and contact your medical provider for further guidance.
            </div>
            `
                : ""
            }

            <p style="margin-top: 30px;">
              ${
                isAdmin
                  ? "You can access the detailed results and manage this case from the admin dashboard."
                  : "If you have any questions regarding your results, please contact your medical provider or the administration."
              }
            </p>
          </div>

          <div class="footer">
            <p>This is an automated notification from SkyGuard Blood Test Management System.</p>
            <p>© 2024 SkyGuard. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: NotificationRequest = await req.json();

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    // Check if this is a medical authorizer result submission
    if (body.testType && body.to) {
      const recipients = body.to;
      const employeeName = body.employeeName || "Employee";
      const resultNotes = body.resultNotes || "";
      const testData = body.testData;

      console.log(`Sending test result notification to ${recipients.join(", ")}`);

      // Send emails to all recipients (admin and employee)
      const emailPromises = recipients.map((email) => {
        const isAdmin = email.includes("admin");
        const htmlContent = generateResultEmailTemplate(
          employeeName,
          body.testType as "result_submitted" | "flagged_result" | "normal_result",
          testData,
          resultNotes,
          isAdmin
        );

        return fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "SkyGuard Medical <onboarding@resend.dev>",
            to: [email],
            subject:
              body.testType === "flagged_result"
                ? `ALERT: Abnormal Blood Test Results - ${employeeName}`
                : `Blood Test Results Submitted - ${employeeName}`,
            html: htmlContent,
          }),
        });
      });

      const responses = await Promise.all(emailPromises);
      const allSuccess = responses.every((r) => r.ok);

      if (!allSuccess) {
        throw new Error("Failed to send one or more emails");
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "Test result notifications sent successfully",
          recipientCount: recipients.length,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Original notification logic (for initial blood test assignments)
    const { employeeName, employeeEmail, designation, agency } = body;

    if (!employeeName || !employeeEmail) {
      throw new Error("Missing required fields: employeeName, employeeEmail");
    }

    console.log(`Sending test notification to ${employeeName} at ${employeeEmail}`);

    const testDate = new Date();
    const deadlineDate = new Date(testDate.getTime() + 3 * 60 * 60 * 1000); // 3 hours from now
    
    const formattedDeadline = deadlineDate.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'short'
    });

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px;">✈️ Aircraft Workforce Surveillance System</h1>
          <p style="color: #e4c87b; margin: 10px 0 0 0; font-size: 14px;">OFFICIAL NOTIFICATION</p>
        </div>
        
        <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #fef3cd; border-left: 4px solid #e4c87b; padding: 15px; margin-bottom: 20px; border-radius: 4px;">
            <strong style="color: #856404;">⚠️ URGENT COMPLIANCE NOTICE</strong>
          </div>
          
          <p>Dear <strong>${employeeName}</strong>,</p>
          
          <p>You have been randomly selected for a <strong>mandatory drug and alcohol compliance blood test</strong> as part of our routine aviation safety surveillance program.</p>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #16213e;">📋 Employee Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666;">Name:</td>
                <td style="padding: 8px 0; font-weight: bold;">${employeeName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">Designation:</td>
                <td style="padding: 8px 0; font-weight: bold;">${designation}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">Agency:</td>
                <td style="padding: 8px 0; font-weight: bold;">${agency}</td>
              </tr>
            </table>
          </div>
          
          <div style="background-color: #d4edda; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <h3 style="margin-top: 0; color: #155724;">🕐 Test Deadline</h3>
            <p style="font-size: 18px; font-weight: bold; color: #155724; margin: 0;">
              Within 3 hours of this notification
            </p>
            <p style="color: #155724; margin: 5px 0 0 0; font-size: 14px;">
              Deadline: ${formattedDeadline}
            </p>
          </div>
          
          <h3 style="color: #16213e;">📝 Instructions</h3>
          <ol style="padding-left: 20px;">
            <li>Report to the designated medical facility immediately</li>
            <li>Carry valid identification (Employee ID, Government ID)</li>
            <li>Do not consume any food or beverages before the test</li>
            <li>Failure to comply may result in disciplinary action</li>
          </ol>
          
          <div style="background-color: #e8f4fd; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #0c5460; font-size: 14px;">
              <strong>ℹ️ Note:</strong> This is a routine compliance test as mandated by aviation safety regulations. All results are kept strictly confidential.
            </p>
          </div>
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          
          <p style="font-size: 12px; color: #666; text-align: center;">
            This is an automated notification from the Aircraft Workforce Surveillance System.<br>
            For queries, contact your department supervisor or the AWSS administration.
          </p>
          
          <p style="font-size: 12px; color: #666; text-align: center; margin-top: 20px;">
            © ${new Date().getFullYear()} Aircraft Workforce Surveillance System<br>
            <em>Ensuring Safety, Discipline, and Drug-Free Aviation Operations</em>
          </p>
        </div>
      </body>
      </html>
    `;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Aircraft Surveillance System <onboarding@resend.dev>",
        to: [employeeEmail],
        subject: "URGENT: Mandatory Blood Test Scheduled - AWSS Compliance",
        html: emailHtml,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Resend API error:", data);
      throw new Error(data.message || "Failed to send email");
    }

    console.log("Email sent successfully:", data);

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending notification:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
