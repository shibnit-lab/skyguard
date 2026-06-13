const Assignment = require('../models/Assignment');
const User = require('../models/User'); // Import User model
const sendEmail = require('../utils/sendEmail'); // Import Email utility

// @desc    Get assignments (For Medical Authorizer)
// @route   GET /api/assignments
// @access  Private (Medical Auth Only)
const getAssignments = async (req, res) => {
    try {
        // Can filter by status if needed query param exists
        const assignments = await Assignment.find().populate('userId', 'fullName employeeId email designation agency department bloodGroup phone');
        res.status(200).json(assignments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get my assignments (For Pilot)
// @route   GET /api/assignments/my
// @access  Private
const getMyAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({ userId: req.user.id });
        res.status(200).json(assignments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Submit Test Results
// @route   PUT /api/assignments/:id/result
// @access  Private (Medical Auth Only)
const submitTestResult = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            res.status(404).json({ message: 'Assignment not found' });
            return;
        }

        assignment.status = req.body.status || 'completed';
        assignment.testNotes = req.body.testNotes;
        assignment.resultFile = req.body.resultFile;
        assignment.testDate = Date.now(); // Or specific date

        const updatedAssignment = await assignment.save();

        // [NEW] Update User Status based on medical result
        const user = await User.findById(assignment.userId);
        if (user) {
            // Map the frontend status strictly to match Admin Dashboard filters
            if (assignment.status === 'flagged') {
                user.status = 'flagged';
            } else if (assignment.status === 'completed' || assignment.status === 'compliant') {
                user.status = 'compliant';
            }
            await user.save();
            console.log(`Updated status for ${user.fullName} to: ${user.status}`);
        }

        // [NEW] Send Email Notification
        if (user && user.email) {
            console.log(`Attempting to send result email to: ${user.email}`);
            try {
                const isCleared = assignment.status === 'completed' || assignment.status === 'compliant';
                const resultText = isCleared ? 'CLEARED' : 'FLAGGED';
                const resultColor = isCleared ? '#10b981' : '#ef4444'; // Green or Red
                const resultBoxBorder = isCleared ? '#34d399' : '#f87171';
                const testDateFormatted = new Date(assignment.testDate).toLocaleString('en-US', { 
                    month: '2-digit', day: '2-digit', year: 'numeric', 
                    hour: '2-digit', minute: '2-digit', hour12: true 
                });
                
                // Static signature placeholder (or base64 if available)
                const signatureImg = "https://upload.wikimedia.org/wikipedia/commons/fee/fef/Signature_Placeholder.png";

                await sendEmail({
                    email: user.email,
                    subject: `Medical Test Certificate - ${resultText} - SkyGuard`,
                    message: `
                        <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 15px; background-color: #f5f5f5; color: #000000; box-sizing: border-box;">
                            <div style="background-color: #ffffff; padding: 25px; border: 1px solid #dcdcdc;box-shadow: 0 4px 6px rgba(0,0,0,0.1); box-sizing: border-box; width: 100%;">
                                <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 30px;">
                                    <h2 style="margin: 0; font-family: Arial, sans-serif; font-size: 20px; font-weight: bold; text-align: center;">AWSS &ndash; AVIATION WORKFORCE SURVEILLANCE SYSTEM</h2>
                                </div>
                                
                                <h3 style="font-size: 18px; font-weight: bold; margin-bottom: 20px;">DRUG &amp; ALCOHOL TEST CERTIFICATE</h3>
                                
                                <div style="margin-bottom: 30px; font-size: 14px; line-height: 1.5;">
                                    <p style="margin: 0;">Certificate No: ${assignment._id.toString().substring(0, 8).toUpperCase()}</p>
                                    <p style="margin: 0;">Date of Test: ${new Date(assignment.testDate).toLocaleDateString()}</p>
                                </div>

                                <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">PERSONAL DETAILS</h4>
                                <table style="width: 100%; margin-bottom: 30px; font-size: 14px; border-collapse: collapse;">
                                    <tr>
                                        <td style="width: 120px; padding: 4px 0;">Full Name:</td>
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
                                    <p style="margin: 0;">Type of Test: &#9745; Drug Screening &nbsp;&#9745; Alcohol</p>
                                    <p style="margin: 0;">Sample Type: &#9745; Urine &nbsp;&#9745; Blood</p>
                                    <p style="margin: 0;">Testing Method: Comprehensive Laboratory Analysis</p>
                                    <p style="margin: 0;">Testing Location: Approved Aviation Medical Center</p>
                                </div>

                                <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">TEST RESULT</h4>
                                <div style="margin: 20px auto 40px auto; width: 90%; max-width: 350px; border: 3px solid ${resultColor}; border-radius: 12px; text-align: center; padding: 15px; box-sizing: border-box;">
                                    <h1 style="margin: 0; color: ${resultColor}; font-size: 28px; font-style: italic; letter-spacing: 2px;">${resultText}</h1>
                                    <p style="margin: 5px 0 0 0; color: ${resultColor}; font-size: 16px; font-style: italic; font-weight: bold;">${testDateFormatted}</p>
                                </div>

                                <h4 style="font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px;">REMARKS</h4>
                                <div style="margin-bottom: 40px; font-size: 14px; line-height: 1.5; padding-left: 20px;">
                                    <p style="margin: 0;">${assignment.testNotes || 'Routine screening completed with standard observations. No abnormalities detected.'}</p>
                                    ${isCleared ? '<p style="margin: 5px 0 0 0;">This individual is certified as physically and medically fit to resume all aviation duties.</p>' : '<p style="margin: 5px 0 0 0; color: #ef4444; font-weight: bold;">This candidate is SUSPENDED from duty pending further review.</p>'}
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
                            
                            <div style="text-align: center; margin-top: 40px; margin-bottom: 20px;">
                                <a href="http://localhost:5173/certificate/${assignment._id}" style="background-color: #0ea5e9; color: #ffffff; padding: 14px 28px; text-decoration: none; font-size: 16px; font-weight: bold; border-radius: 6px; display: inline-block; font-family: Arial, sans-serif;">DOWNLOAD OFFICIAL PDF</a>
                                <p style="font-size: 12px; color: #6b7280; margin-top: 15px;">Clicking this button will securely log you into the portal and generate a printable PDF version of your certificate.</p>
                            </div>
                        </div>
                    `,
                });
            } catch (emailError) {
                console.error("Failed to send email:", emailError);
                // Don't fail the request if email fails
            }
        }

        res.status(200).json(updatedAssignment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new assignment (Triggered by Admin notification)
// @route   POST /api/assignments
// @access  Private (Admin Only)
const createAssignment = async (req, res) => {
    try {
        const { userId, testType, notes } = req.body;

        const assignment = await Assignment.create({
            userId,
            testType: testType || 'Alcohol and Drug (A&D) Testing',
            testNotes: notes || 'Immediate Mandatory Screening',
            status: 'pending',
            testDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to 1 week from now
        });

        res.status(201).json(assignment);

        // [NEW] Send Email Notification
        const user = await User.findById(userId);
        if (user && user.email) {
            console.log(`Attempting to send new assignment email to: ${user.email}`);
            const now = new Date();
            const timestamp = now.toLocaleDateString("en-IN", {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }) + " at " + now.toLocaleTimeString("en-IN", {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });

            try {
                await sendEmail({
                    email: user.email,
                    subject: '🚨 URGENT: AVIATION SAFETY COMPLIANCE NOTIFICATION',
                    message: `
                        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; border: 4px solid #d32f2f; padding: 30px; border-radius: 10px; max-width: 600px; margin: auto;">
                            <div style="text-align: center; margin-bottom: 20px;">
                                <h1 style="color: #d32f2f; margin: 0; font-size: 24px;">SKYGUARD AVIATION SURVEILLANCE</h1>
                                <p style="font-weight: bold; color: #1a237e; letter-spacing: 1px;">OFFICIAL AIRFORCE SAFETY DIVISION</p>
                            </div>
                            
                            <hr style="border: 1px solid #eee;">
                            
                            <p><strong>Dear Personnel ${user.fullName},</strong></p>
                            <p>This is an automated <strong>Priority-One</strong> directive. You have been selected for a mandatory <strong>${testType || 'Alcohol & Drug (A&D) Compliance Screening'}</strong>.</p>
                            
                            <div style="background-color: #fff4f4; border-left: 5px solid #d32f2f; padding: 20px; margin: 20px 0;">
                                <p style="margin: 0; font-size: 1.1em; color: #d32f2f; font-weight: bold;">⚠️ ACTION REQUIRED: IMMEDIATE REPORTING</p>
                                <p style="margin: 10px 0 0 0;">Report to the base Medical Facility within <strong>60 MINUTES</strong> of the timestamp indicated below.</p>
                            </div>

                            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; color: #666;">Personnel ID:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">${user.employeeId}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; color: #666;">Notification Time:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold; color: #d32f2f;">${timestamp}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; color: #666;">Testing Protocol:</td>
                                    <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">Routine Random Selection</td>
                                </tr>
                            </table>

                            <p style="color: #d32f2f; font-weight: bold;">CRITICAL NOTICE:</p>
                            <p style="font-size: 0.9em; line-height: 1.5;">Failure to report within the 60-minute window, or refusal to participate, will be classified as a <strong>Grade-A Compliance Breach</strong>. Such violations result in immediate flight-duty suspension and mandatory disciplinary review.</p>
                            
                            <p style="margin-top: 30px; font-weight: bold;">Bring this notification and your official Service ID.</p>
                            
                            <hr style="border: 1px solid #eee; margin-top: 30px;">
                            <p style="font-size: 0.75em; color: #999; text-align: center;">CONFIDENTIAL | FOR OFFICIAL USE ONLY | SKYGUARD SMS ENGINE</p>
                        </div>
                    `,
                });
            } catch (emailError) {
                console.error("Failed to send email:", emailError);
            }
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAssignments,
    getMyAssignments,
    submitTestResult,
    createAssignment,
};
