interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export function getNewMatchEmailTemplate(data: {
  userName: string;
  jobTitle: string;
  companyName: string;
  matchScore: number;
  jobUrl: string;
}): EmailTemplate {
  const { userName, jobTitle, companyName, matchScore, jobUrl } = data;
  const scorePercent = Math.round(matchScore * 100);

  return {
    subject: `New Job Match: ${jobTitle} at ${companyName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .match-score { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border: 2px solid #667eea; }
            .score { font-size: 48px; font-weight: bold; color: #667eea; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎯 New Job Match!</h1>
            </div>
            <div class="content">
              <p>Hi ${userName},</p>
              <p>Great news! We found a job that matches your profile:</p>
              
              <div class="match-score">
                <div class="score">${scorePercent}%</div>
                <p style="color: #6b7280; margin-top: 10px;">Match Score</p>
              </div>

              <h2 style="color: #1f2937;">${jobTitle}</h2>
              <p style="color: #6b7280; font-size: 18px;">${companyName}</p>

              <p>This position is a great match based on your skills, experience, and preferences.</p>

              <div style="text-align: center;">
                <a href="${jobUrl}" class="button">View Job Details</a>
              </div>

              <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                You're receiving this email because you opted in to job match notifications.
                You can update your preferences in your account settings.
              </p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} AI Job Portal. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Hi ${userName},

Great news! We found a job that matches your profile:

${jobTitle} at ${companyName}
Match Score: ${scorePercent}%

This position is a great match based on your skills, experience, and preferences.

View job details: ${jobUrl}

You're receiving this email because you opted in to job match notifications.
    `,
  };
}

export function getApplicationStatusEmailTemplate(data: {
  userName: string;
  jobTitle: string;
  companyName: string;
  status: string;
  statusMessage: string;
  applicationUrl: string;
}): EmailTemplate {
  const {
    userName,
    jobTitle,
    companyName,
    status,
    statusMessage,
    applicationUrl,
  } = data;

  const statusEmoji: Record<string, string> = {
    PENDING: "⏳",
    REVIEWING: "👀",
    SHORTLISTED: "⭐",
    INTERVIEW_SCHEDULED: "📅",
    INTERVIEWED: "✅",
    OFFER_EXTENDED: "🎉",
    ACCEPTED: "🎊",
    REJECTED: "😔",
  };

  return {
    subject: `Application Update: ${jobTitle} at ${companyName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .status-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border-left: 4px solid #667eea; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${statusEmoji[status] || "📬"} Application Update</h1>
            </div>
            <div class="content">
              <p>Hi ${userName},</p>
              <p>Your application status has been updated:</p>
              
              <div class="status-box">
                <h2 style="color: #1f2937; margin: 0;">${jobTitle}</h2>
                <p style="color: #6b7280; margin: 10px 0;">${companyName}</p>
                <p style="font-size: 18px; font-weight: bold; color: #667eea; margin: 10px 0;">
                  ${status.replace("_", " ")}
                </p>
                <p style="color: #6b7280;">${statusMessage}</p>
              </div>

              <div style="text-align: center;">
                <a href="${applicationUrl}" class="button">View Application</a>
              </div>

              <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                You're receiving this email because you applied to this position.
              </p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} AI Job Portal. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Hi ${userName},

Your application status has been updated:

${jobTitle} at ${companyName}
Status: ${status.replace("_", " ")}

${statusMessage}

View application: ${applicationUrl}
    `,
  };
}

export function getNewApplicationEmailTemplate(data: {
  companyName: string;
  candidateName: string;
  jobTitle: string;
  matchScore: number;
  applicationUrl: string;
}): EmailTemplate {
  const { companyName, candidateName, jobTitle, matchScore, applicationUrl } =
    data;
  const scorePercent = Math.round(matchScore * 100);

  return {
    subject: `New Application: ${candidateName} applied to ${jobTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .match-score { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border: 2px solid #10b981; }
            .score { font-size: 48px; font-weight: bold; color: #10b981; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📩 New Application Received</h1>
            </div>
            <div class="content">
              <p>Hi ${companyName} Team,</p>
              <p>You have a new application for <strong>${jobTitle}</strong>:</p>
              
              <div class="match-score">
                <h2 style="color: #1f2937; margin: 0;">${candidateName}</h2>
                <div class="score">${scorePercent}%</div>
                <p style="color: #6b7280; margin-top: 10px;">Match Score</p>
              </div>

              <p>This candidate is a strong match based on their skills and experience.</p>

              <div style="text-align: center;">
                <a href="${applicationUrl}" class="button">Review Application</a>
              </div>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} AI Job Portal. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Hi ${companyName} Team,

You have a new application for ${jobTitle}:

Candidate: ${candidateName}
Match Score: ${scorePercent}%

This candidate is a strong match based on their skills and experience.

Review application: ${applicationUrl}
    `,
  };
}

export function getJobUpdateEmailTemplate(data: {
  userName: string;
  jobTitle: string;
  companyName: string;
  updateType: string;
  updateMessage: string;
  jobUrl: string;
}): EmailTemplate {
  const { userName, jobTitle, companyName, updateType, updateMessage, jobUrl } =
    data;

  return {
    subject: `Job Update: ${jobTitle} at ${companyName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .update-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔔 Job Update</h1>
            </div>
            <div class="content">
              <p>Hi ${userName},</p>
              <p>A job you saved has been updated:</p>
              
              <div class="update-box">
                <h2 style="color: #1f2937; margin: 0;">${jobTitle}</h2>
                <p style="color: #6b7280; margin: 10px 0;">${companyName}</p>
                <p style="font-weight: bold; color: #f59e0b; margin: 10px 0;">
                  ${updateType}
                </p>
                <p style="color: #6b7280;">${updateMessage}</p>
              </div>

              <div style="text-align: center;">
                <a href="${jobUrl}" class="button">View Updated Job</a>
              </div>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} AI Job Portal. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Hi ${userName},

A job you saved has been updated:

${jobTitle} at ${companyName}
Update: ${updateType}

${updateMessage}

View updated job: ${jobUrl}
    `,
  };
}
