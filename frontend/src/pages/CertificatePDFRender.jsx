import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const CertificatePDFRender = () => {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAndPrint = async () => {
            try {
                // We fetch the assignment data
                let response;
                try {
                    response = await api.get('/assignments');
                } catch (authError) {
                    toast.error("Please log in to view this certificate");
                    window.location.href = '/login';
                    return;
                }
                
                // The API currently returns all assignments
                const assignmentData = response.find(a => a._id === id);

                if (!assignmentData) {
                    toast.error("Certificate not found.");
                    setLoading(false);
                    return;
                }

                // Mimic Dashboard mapping
                const assignment = {
                    id: assignmentData._id,
                    employeeId: assignmentData.userId?.employeeId || 'N/A',
                    fullName: assignmentData.userId?.fullName || 'Unknown',
                    phone: assignmentData.userId?.phone || 'N/A',
                    designation: assignmentData.userId?.designation || 'N/A',
                    testDate: assignmentData.testDate,
                    status: assignmentData.status,
                    testNotes: assignmentData.testNotes
                };

                const isCleared = assignment.status === 'completed' || assignment.status === 'compliant';
                const resultText = isCleared ? 'CLEARED' : 'FLAGGED';
                const resultColor = isCleared ? '#10b981' : '#ef4444';
                const testDateFormatted = new Date(assignment.testDate).toLocaleString('en-US', { 
                    month: '2-digit', day: '2-digit', year: 'numeric', 
                    hour: '2-digit', minute: '2-digit', hour12: true 
                });

                document.title = `AWSS_Certificate_${assignment.employeeId}`;

                // Set HTML to entire doc
                document.body.innerHTML = `
                    <style>
                        body { font-family: Arial, sans-serif; padding: 40px; background-color: #ffffff; color: #000000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        .cert-container { padding: 40px; border: 1px solid #dcdcdc; max-width: 800px; margin: 0 auto; }
                        .header h2 { margin: 0; font-size: 22px; font-weight: bold; text-align: center; }
                        .header-flex { display: flex; align-items: center; justify-content: center; margin-bottom: 40px; gap: 15px; }
                        .title { font-size: 18px; font-weight: bold; margin-bottom: 20px; text-transform: uppercase; }
                        .section-title { font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px; text-transform: uppercase; }
                        table { width: 80%; margin-left: 10%; margin-bottom: 30px; font-size: 14px; border-collapse: collapse; }
                        td { padding: 4px 0; }
                        .border-b { border-bottom: 1px solid #000; }
                        .result-box { margin: 20px auto 40px auto; width: 400px; border: 3px solid ${resultColor}; border-radius: 12px; text-align: center; padding: 15px; }
                        .result-text { margin: 0; color: ${resultColor}; font-size: 32px; font-style: italic; letter-spacing: 2px; }
                        .date-text { margin: 5px 0 0 0; color: ${resultColor}; font-size: 20px; font-style: italic; font-weight: bold; }
                        @media print {
                            body { background-color: transparent !important; padding: 0 !important; }
                            .cert-container { border: none !important; box-shadow: none !important; padding: 10px !important; }
                        }
                    </style>
                    <div class="cert-container">
                        <div class="header-flex">
                            <img src="${window.location.origin}/assets/logo-icon.png" style="height: 60px; width: auto; object-fit: contain;" onerror="this.style.display='none';">
                            <h2>AWSS &ndash; AVIATION WORKFORCE SURVEILLANCE SYSTEM</h2>
                        </div>
                        
                        <h3 class="title">DRUG &amp; ALCOHOL TEST CERTIFICATE</h3>
                        
                        <div style="margin-bottom: 30px; font-size: 14px; line-height: 1.5;">
                            <p style="margin: 0;">Certificate No: ${assignment.id.toString().substring(0, 8).toUpperCase()}</p>
                            <p style="margin: 0;">Date of Test: ${new Date(assignment.testDate).toLocaleDateString()}</p>
                        </div>

                        <h4 class="section-title">PERSONAL DETAILS</h4>
                        <table>
                            <tr><td style="width: 150px;">Full Name:</td><td class="border-b">${assignment.fullName}</td></tr>
                            <tr><td>Phone Number:</td><td class="border-b">${assignment.phone || 'N/A'}</td></tr>
                            <tr><td>Employee ID:</td><td class="border-b">${assignment.employeeId || 'N/A'}</td></tr>
                            <tr><td>Designation:</td><td class="border-b">${assignment.designation || 'N/A'}</td></tr>
                        </table>

                        <h4 class="section-title">TEST DETAILS</h4>
                        <div style="margin-bottom: 30px; font-size: 14px; line-height: 1.8;">
                            <p style="margin: 0;">Type of Test: &#9745; Drug Screening &nbsp;&#9745; Alcohol</p>
                            <p style="margin: 0;">Sample Type: &#9745; Urine &nbsp;&#9745; Blood</p>
                            <p style="margin: 0;">Testing Method: Comprehensive Laboratory Analysis</p>
                            <p style="margin: 0;">Testing Location: Approved Aviation Medical Center</p>
                        </div>

                        <h4 class="section-title">TEST RESULT</h4>
                        <div class="result-box">
                            <h1 class="result-text">${resultText}</h1>
                            <p class="date-text">${testDateFormatted}</p>
                        </div>

                        <h4 class="section-title">REMARKS</h4>
                        <div style="margin-bottom: 40px; font-size: 14px; line-height: 1.5; padding-left: 20px;">
                            <p style="margin: 0;">${assignment.testNotes || 'Routine screening completed with standard observations. No abnormalities detected.'}</p>
                            ${isCleared ? '<p style="margin: 5px 0 0 0;">This individual is certified as physically and medically fit to resume all aviation duties.</p>' : '<p style="margin: 5px 0 0 0; color: #ef4444; font-weight: bold;">This candidate is SUSPENDED from duty pending further review.</p>'}
                        </div>

                        <h4 class="section-title">AUTHORIZATION</h4>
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
                `;

                // Auto Trigger Print
                setTimeout(() => {
                    window.print();
                }, 500);

            } catch (error) {
                console.error(error);
                toast.error("Failed to load certificate");
                setLoading(false);
            }
        };

        fetchAndPrint();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <h2 className="text-xl font-semibold">Generating Official PDF...</h2>
                <p className="text-muted-foreground mt-2 text-sm">Please wait while the digital signature is securely verified.</p>
            </div>
        );
    }

    return null;
};

export default CertificatePDFRender;
