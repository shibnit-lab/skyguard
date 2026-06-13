require('dotenv').config();
const sendEmail = require('./utils/sendEmail');

// Check if an email was provided
const targetEmail = process.argv[2];

if (!targetEmail) {
    console.error("❌ Please provide an email address. Example: node test_awss_certificate.js myemail@example.com");
    process.exit(1);
}

// 1. Mock the Data dynamically
const user = {
    fullName: "Sravan nath A V",
    phone: "1234567890",
    employeeId: "EMP-006",
    designation: "PILOT"
};

const assignment = {
    _id: "8A4F19B2CDEF3456",
    testDate: new Date(),
    testType: "Both",
    testNotes: "Candidate is ensured not using any kind of drug or medications."
};

const isCleared = true; // Simulating a CLEAR
const resultText = 'CLEARED';
const resultColor = '#10b981'; // Tailwind emerald-500
const testDateFormatted = new Date(assignment.testDate).toLocaleString('en-US', { 
    month: '2-digit', day: '2-digit', year: 'numeric', 
    hour: '2-digit', minute: '2-digit', hour12: true 
});

// 2. The exact AWSS HTML template
const messageHtml = `
<div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; background-color: #f5f5f5; color: #000000;">
    <div style="background-color: #ffffff; padding: 40px; border: 1px solid #dcdcdc;box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 40px;">
            <h2 style="margin: 0; font-family: Arial, sans-serif; font-size: 22px; font-weight: bold; text-align: center;">AWSS &ndash; AVIATION WORKFORCE SURVEILLANCE SYSTEM</h2>
        </div>
        
        <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 20px;">DRUG &amp; ALCOHOL TEST CERTIFICATE</h3>
        
        <div style="margin-bottom: 30px; font-size: 14px; line-height: 1.5;">
            <p style="margin: 0;">Certificate No: ${assignment._id.toString().substring(0, 8).toUpperCase()}</p>
            <p style="margin: 0;">Date of Test: ${new Date(assignment.testDate).toLocaleDateString()}</p>
        </div>

        <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">PERSONAL DETAILS</h4>
        <table style="width: 80%; margin-left: 10%; margin-bottom: 30px; font-size: 14px; border-collapse: collapse;">
            <tr>
                <td style="width: 150px; padding: 4px 0;">Full Name:</td>
                <td style="border-bottom: 1px solid #000; padding: 4px 0;">${user.fullName}</td>
            </tr>
            <tr>
                <td style="padding: 4px 0;">Phone Number:</td>
                <td style="border-bottom: 1px solid #000; padding: 4px 0;">${user.phone || 'N/A'}</td>
            </tr>
            <tr>
                <td style="padding: 4px 0;">Employee ID:</td>
                <td style="border-bottom: 1px solid #000; padding: 4px 0;">${user.employeeId || 'N/A'}</td>
            </tr>
            <tr>
                <td style="padding: 4px 0;">Designation:</td>
                <td style="border-bottom: 1px solid #000; padding: 4px 0;">${user.designation || 'N/A'}</td>
            </tr>
        </table>

        <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">TEST DETAILS</h4>
        <div style="margin-bottom: 30px; font-size: 14px; line-height: 1.8;">
            <p style="margin: 0;">Type of Test: &#9632; Drug Screening &#9632; Alcohol     Both</p>
            <p style="margin: 0;">Sample Type: &#9632; Urine &#9632; Blood</p>
            <p style="margin: 0;">Testing Method: blood &amp; urine test</p>
            <p style="margin: 0;">Testing Location: Aviation hospital laboratory</p>
        </div>

        <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">TEST RESULT</h4>
        <div style="margin: 20px auto 40px auto; width: 400px; border: 3px solid ${resultColor}; border-radius: 12px; text-align: center; padding: 15px;">
            <h1 style="margin: 0; color: ${resultColor}; font-size: 42px; font-style: italic; letter-spacing: 2px;">${resultText}</h1>
            <p style="margin: 5px 0 0 0; color: ${resultColor}; font-size: 20px; font-style: italic; font-weight: bold;">${testDateFormatted}</p>
        </div>

        <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">REMARKS</h4>
        <div style="margin-bottom: 40px; font-size: 14px; line-height: 1.5; padding-left: 20px;">
            <p style="margin: 0;">${assignment.testNotes || 'Routine screening completed with standard observations. No abnormalities detected.'}</p>
            ${isCleared ? '<p style="margin: 5px 0 0 0;">This candidate can assure for his duty with approval of this certificate.</p>' : '<p style="margin: 5px 0 0 0; color: #ef4444; font-weight: bold;">This candidate is SUSPENDED from duty pending further review.</p>'}
        </div>

        <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">AUTHORIZATION</h4>
        <div style="font-size: 14px; line-height: 1.5;">
            <p style="margin: 0;">Certified Medical Examiner: MEDICAL AUTHORIZER</p>
            <p style="margin: 0; margin-bottom: 20px;">Qualification / License No.: 1234512345</p>
            
            <div style="display: flex; align-items: flex-end;">
                <span style="margin-right: 15px; margin-bottom: 5px;">Signature: </span>
                <div style="width: 150px; height: 60px; position: relative;">
                    <span style="position: absolute; bottom: 5px; left: 10px; font-family: 'Brush Script MT', cursive, sans-serif; font-size: 28px; color: #000080; transform: rotate(-5deg);">Authorized</span>
                </div>
            </div>
        </div>
    </div>
</div>
`;

// 3. Send the email!
console.log(`⏳ Constructing digital certificate and sending to: ${targetEmail}...`);

sendEmail({
    email: targetEmail,
    subject: `Medical Test Certificate - CLEARED - SkyGuard`,
    message: messageHtml,
}).then(() => {
    console.log("✈️ Script completed successfully! Check the inbox.");
    process.exit(0);
}).catch((err) => {
    console.error("❌ Failed to send:", err);
    process.exit(1);
});
