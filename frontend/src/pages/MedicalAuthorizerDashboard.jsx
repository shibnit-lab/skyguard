import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import {
    Stethoscope,
    LogOut,
    Settings,
    Search,
    Eye,
    Upload,
    Mail,
    CheckCircle,
    Clock,
    AlertCircle,
    FileUp,
    Send,
    Download,
    Droplet,
    Loader2,
    Phone,
    Calendar,
    X,
} from "lucide-react";
import { toast } from "sonner";
import logoIcon from "@/assets/logo-icon.png";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

const MedicalAuthorizerDashboard = () => {
    const navigate = useNavigate();
    const [assignments, setAssignments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
    const [isResultDialogOpen, setIsResultDialogOpen] = useState(false);
    const [resultNotes, setResultNotes] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("compliant");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchAssignments = async () => {
            setIsLoading(true);
            try {
                const data = await api.get('/assignments');

                if (!Array.isArray(data)) {
                    console.error("Expected array from API but got:", data);
                    throw new Error("Invalid data format received");
                }

                // Map API response to match Dashboard structure (excluding orphans)
                const formattedData = data
                    .filter(item => item.userId) // Strip out 'Unknown' orphaned tests from deleted employees
                    .map(item => ({
                        id: item._id,
                        employeeId: item.userId?.employeeId || 'N/A',
                        fullName: item.userId?.fullName || 'Unknown',
                        email: item.userId?.email || 'N/A',
                        phone: item.userId?.phone || 'N/A',
                        designation: item.userId?.designation || 'N/A',
                        agency: item.userId?.agency || 'N/A',
                        department: item.userId?.department || 'N/A',
                        bloodGroup: item.userId?.bloodGroup || 'N/A',
                        testDate: item.testDate,
                        assignedDate: item.createdAt,
                        status: item.status || 'pending', // Default to pending
                        testNotes: item.testNotes,
                        resultFile: item.resultFile
                    }));
                console.log("Assignments loaded:", formattedData);
                setAssignments(formattedData);
            } catch (error) {
                console.error("Failed to fetch assignments:", error);
                toast.error("Failed to load assignments");
            } finally {
                setIsLoading(false);
            }
        };
        fetchAssignments();
    }, []);

    const filteredAssignments = assignments.filter((assignment) => {
        const matchesSearch =
            (assignment.fullName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (assignment.employeeId?.toString().toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (assignment.email?.toLowerCase() || "").includes(searchTerm.toLowerCase());

        const matchesStatus =
            filterStatus === "all" || assignment.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status) => {
        const s = status?.toLowerCase() || 'pending';
        switch (s) {
            case "compliant":
            case "completed":
                return "bg-green-500/10 text-green-700 border-green-500/20";
            case "pending":
                return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
            case "flagged":
                return "bg-red-500/10 text-red-700 border-red-500/20";
            default:
                return "bg-gray-500/10 text-gray-700 border-gray-500/20";
        }
    };

    const getStatusIcon = (status) => {
        const s = status?.toLowerCase() || 'pending';
        switch (s) {
            case "compliant":
            case "completed":
                return <CheckCircle className="w-4 h-4" />;
            case "pending":
                return <Clock className="w-4 h-4" />;
            case "flagged":
                return <AlertCircle className="w-4 h-4" />;
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    const handleViewDetails = (assignment) => {
        setSelectedAssignment(assignment);
        setIsDetailDialogOpen(true);
    };

    const handleResultSubmission = async (assignment) => {
        setSelectedAssignment(assignment);
        setResultNotes("");
        setSelectedStatus("completed");
        setIsResultDialogOpen(true);
    };


    const handleSubmitResult = async () => {
        if (!selectedAssignment) return;

        setIsSubmitting(true);
        try {
            // Call API to update assignment
            const response = await api.put(`/assignments/${selectedAssignment.id}/result`, {
                status: selectedStatus,
                testNotes: resultNotes
            });

            // Update assignment status locally
            const updatedAssignments = assignments.map((a) =>
                a.id === selectedAssignment.id
                    ? { ...a, status: selectedStatus, testNotes: resultNotes }
                    : a
            );
            setAssignments(updatedAssignments);

            // Send notification email (Backend handles this if configured, or we can log it)
            console.log("Result submitted for:", selectedAssignment.fullName);

            toast.success("Test results submitted successfully!");
            setIsResultDialogOpen(false);
            setSelectedAssignment(null);
            setResultNotes("");
        } catch (error) {
            console.error("Failed to submit results:", error);
            toast.error("Failed to submit results");
        } finally {
            setIsSubmitting(false);
        }
    };

    const sendNotificationEmail = async (assignment, type) => {
        try {
            // This would connect to your email service
            // For now, we'll log it and show a toast
            console.log(`Email sent to admin and ${assignment.fullName} about ${type}`);
        } catch (error) {
            console.error("Email service error:", error);
        }
    };


    const handleDownloadCertificate = (assignment) => {
        const isCleared = assignment.status === 'completed' || assignment.status === 'compliant';
        const resultText = isCleared ? 'CLEARED' : 'FLAGGED';
        const resultColor = isCleared ? '#10b981' : '#ef4444';
        const testDateFormatted = new Date(assignment.testDate).toLocaleString('en-US', { 
            month: '2-digit', day: '2-digit', year: 'numeric', 
            hour: '2-digit', minute: '2-digit', hour12: true 
        });

        const printWindow = window.open('', '_blank', 'width=800,height=900');
        if (!printWindow) {
            toast.error("Please allow popups to download the certificate");
            return;
        }

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>AWSS - Medical Certificate - ${assignment.employeeId}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; background-color: #f5f5f5; color: #000000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    .cert-container { background-color: #ffffff; padding: 40px; border: 1px solid #dcdcdc; box-shadow: 0 4px 6px rgba(0,0,0,0.1); max-width: 800px; margin: 0 auto; }
                    .header h2 { margin: 0; font-size: 22px; font-weight: bold; text-align: center; }
                    .header-flex { display: flex; align-items: center; justify-content: center; margin-bottom: 40px; gap: 15px; }
                    .title { font-size: 18px; font-weight: bold; margin-bottom: 20px; text-transform: uppercase; }
                    .section-title { font-size: 14px; font-style: italic; font-weight: bold; margin-bottom: 15px; text-transform: uppercase; }
                    table { width: 80%; margin-left: 10%; margin-bottom: 30px; font-size: 14px; border-collapse: collapse; }
                    td { padding: 4px 0; }
                    .border-b { border-bottom: 1px solid #000; }
                    .result-box { margin: 20px auto 40px auto; width: 80%; max-width: 400px; border: 3px solid ${resultColor}; border-radius: 12px; text-align: center; padding: 15px; box-sizing: border-box; }
                    .result-text { margin: 0; color: ${resultColor}; font-size: 32px; font-style: italic; letter-spacing: 2px; }
                    .date-text { margin: 5px 0 0 0; color: ${resultColor}; font-size: 16px; font-style: italic; font-weight: bold; }
                    @media print {
                        body { background-color: transparent !important; padding: 0 !important; }
                        .cert-container { border: none !important; box-shadow: none !important; padding: 10px !important; }
                    }
                </style>
            </head>
            <body>
                 <div class="cert-container">
                    <div class="header-flex">
                        <h2>AWSS &ndash; AVIATION WORKFORCE SURVEILLANCE SYSTEM</h2>
                    </div>
                    
                    <h3 class="title">DRUG &amp; ALCOHOL TEST CERTIFICATE</h3>
                    
                    <div style="margin-bottom: 30px; font-size: 14px; line-height: 1.5;">
                        <p style="margin: 0;">Certificate No: ${assignment.id ? assignment.id.toString().substring(0, 8).toUpperCase() : 'N/A'}</p>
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
                <script>
                     setTimeout(() => {
                         window.print();
                     }, 500);
                </script>
            </body>
            </html>
        `;
        
        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
    };

    const stats = {
        total: assignments.length,
        pending: assignments.filter((a) => a.status === "pending").length,
        compliant: assignments.filter((a) => a.status === "completed").length,
        flagged: assignments.filter((a) => a.status === "flagged").length,
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
                <div className="flex items-center justify-between p-4 md:p-6">
                    <div className="flex items-center gap-3">
                        <img
                            src={logoIcon}
                            alt="Logo"
                            className="h-12 w-auto object-contain cursor-pointer"
                            onClick={() => navigate("/")}
                        />
                        <div>
                            <h1 className="text-xl font-bold flex items-center gap-2">
                                <Stethoscope className="w-6 h-6 text-blue-500" />
                                Medical Authorizer
                            </h1>
                            <p className="text-xs text-muted-foreground">Alcohol and Drug Test Management</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                >
                                    <Settings className="w-5 h-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Settings</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => {
                                    toast.success("Logged out successfully");
                                    navigate("/login");
                                }} className="cursor-pointer text-destructive focus:text-destructive">
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="p-4 md:p-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0 }}
                    >
                        <Card className="border-border/50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    Total Assignments
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold">{stats.total}</div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Alcohol and Drug test assignments
                                </p>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="bg-card/50 backdrop-blur-xl border-border/50 shadow-card">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-warning" />
                                    Total Pending
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-warning">
                                    {stats.pending}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Awaiting medical review
                                </p>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="bg-card/50 backdrop-blur-xl border-border/50 shadow-card">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-success" />
                                    Compliant
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-success">
                                    {stats.compliant}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Safety requirements met
                                </p>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="bg-card/50 backdrop-blur-xl border-border/50 shadow-card">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 text-destructive" />
                                    Flagged
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-destructive">
                                    {stats.flagged}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Suspended personnel
                                </p>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Search and Filter */}
                <Card className="border-border/50 mb-6">
                    <CardHeader>
                        <CardTitle className="text-lg">Alcohol and Drug Test Assignments</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name, ID, or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>

                            <div className="flex gap-2">
                                {["all", "pending", "compliant", "flagged"].map(
                                    (status) => (
                                        <Button
                                            key={status}
                                            variant={filterStatus === status ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => setFilterStatus(status)}
                                            className="capitalize"
                                        >
                                            {status}
                                        </Button>
                                    )
                                )}
                            </div>
                        </div>

                        {/* Table */}
                        <div className="border rounded-lg overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead>Employee</TableHead>
                                        <TableHead>Contact</TableHead>
                                        <TableHead>Test Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <AnimatePresence>
                                        {filteredAssignments.length > 0 ? (
                                            filteredAssignments.map((assignment, index) => (
                                                <motion.tr
                                                    key={assignment.id}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0 }}
                                                    transition={{ delay: index * 0.05 }}
                                                    className="hover:bg-muted/50 transition-colors"
                                                >
                                                    <TableCell>
                                                        <div>
                                                            <p className="font-medium">{assignment.fullName}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {assignment.employeeId}
                                                            </p>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            <p className="flex items-center gap-1">
                                                                <Mail className="w-3 h-3" />
                                                                {assignment.email}
                                                            </p>
                                                            <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                                                <Phone className="w-3 h-3" />
                                                                {assignment.phone}
                                                            </p>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1 text-sm">
                                                            <Calendar className="w-4 h-4 text-muted-foreground" />
                                                            {new Date(assignment.testDate).toLocaleDateString()}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div
                                                            className={`flex items-center gap-2 w-fit px-3 py-1 rounded-full text-sm border ${getStatusColor(
                                                                assignment.status
                                                            )}`}
                                                        >
                                                            {getStatusIcon(assignment.status)}
                                                            {(assignment.status || 'pending').charAt(0).toUpperCase() +
                                                                (assignment.status || 'pending').slice(1)}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex gap-2 justify-end">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleViewDetails(assignment)}
                                                                title="View Details"
                                                            >
                                                                <Eye className="w-4 h-4" />
                                                            </Button>

                                                            {assignment.status !== "completed" && (
                                                                <div className="flex items-center gap-2">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="text-success hover:text-success hover:bg-success/10 border border-transparent hover:border-success/20 transition-all duration-300"
                                                                        title="Mark as Compliant"
                                                                        onClick={() => {
                                                                            handleResultSubmission(assignment);
                                                                            setSelectedStatus("completed");
                                                                        }}
                                                                    >
                                                                        <CheckCircle className="w-4 h-4 mr-1.5" />
                                                                        <span className="font-semibold tracking-wide text-xs">CLEAR</span>
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="text-destructive hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all duration-300"
                                                                        title="Flag Abnormal"
                                                                        onClick={() => {
                                                                            handleResultSubmission(assignment);
                                                                            setSelectedStatus("flagged");
                                                                        }}
                                                                    >
                                                                        <AlertCircle className="w-4 h-4 mr-1.5" />
                                                                        <span className="font-semibold tracking-wide text-xs">FLAG</span>
                                                                    </Button>
                                                                </div>
                                                            )}

                                                            {(assignment.status === "completed" || assignment.status === "flagged") && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="text-green-600 border border-transparent hover:border-green-300 hover:bg-green-50"
                                                                    title="Download Certificate PDF"
                                                                    onClick={() => handleDownloadCertificate(assignment)}
                                                                >
                                                                    <Download className="w-4 h-4" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </motion.tr>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-8">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <Droplet className="w-8 h-8 text-muted-foreground" />
                                                        <p className="text-muted-foreground">
                                                            No Alcohol and Drug test assignments found
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </AnimatePresence>
                                </TableBody>
                            </Table>
                        </div>

                        <div className="mt-4 text-xs text-muted-foreground">
                            Showing {filteredAssignments.length} of {assignments.length} assignments
                        </div>
                    </CardContent>
                </Card>
            </main>

            {/* Centered Result Submission Modal */}
            <Dialog
                open={isResultDialogOpen}
                onOpenChange={(open) => {
                    setIsResultDialogOpen(open);
                    if (!open) {
                        setSelectedAssignment(null);
                        setResultNotes("");
                    }
                }}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Submit Test Results</DialogTitle>
                        <DialogDescription>
                            Confirm medical compliance outcome for {selectedAssignment?.fullName}
                        </DialogDescription>
                    </DialogHeader>

                    {selectedAssignment && (
                        <div className="space-y-6">
                            <div className="bg-muted/50 p-4 rounded-lg">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-muted-foreground text-xs uppercase font-bold">Employee</p>
                                        <p className="font-semibold text-base">{selectedAssignment.fullName}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground text-xs uppercase font-bold">Designation</p>
                                        <p className="font-semibold">{selectedAssignment.designation}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground text-xs uppercase font-bold">Employee ID</p>
                                        <p className="font-mono">{selectedAssignment.employeeId}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground text-xs uppercase font-bold">Outcome</p>
                                        <p className={`font-bold ${selectedStatus === 'completed' ? 'text-green-600' : 'text-red-600'}`}>
                                            {selectedStatus.toUpperCase()}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium">Test Findings & Remarks <span className="text-muted-foreground font-normal text-xs ml-2">(Optional)</span></label>
                                    <Textarea
                                        placeholder="Enter detailed observations... This will be added as remarks in the final certificate."
                                        value={resultNotes}
                                        onChange={(e) => setResultNotes(e.target.value)}
                                        className="min-h-[120px]"
                                    />
                                </div>
                            </div>

                            <DialogFooter className="gap-2">
                                <Button variant="outline" onClick={() => setIsResultDialogOpen(false)} disabled={isSubmitting}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleSubmitResult}
                                    disabled={isSubmitting}
                                    className={selectedStatus === 'completed' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'}
                                >
                                    {isSubmitting ? "Processing..." : `Confirm ${selectedStatus === 'completed' ? 'Clearance' : 'Suspension'}`}
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Centered Profile Detail Modal */}
            <Dialog
                open={isDetailDialogOpen}
                onOpenChange={(open) => {
                    setIsDetailDialogOpen(open);
                    if (!open) setSelectedAssignment(null);
                }}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Employee Health Profile</DialogTitle>
                        <DialogDescription>
                            Detailed compliance report
                        </DialogDescription>
                    </DialogHeader>

                    {selectedAssignment && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Full Name</label>
                                        <p className="text-lg font-semibold">{selectedAssignment.fullName}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Employee ID</label>
                                        <p className="font-mono text-sm">{selectedAssignment.employeeId}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Role</label>
                                        <p className="text-lg font-semibold">{selectedAssignment.designation}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Blood Group</label>
                                        <p className="text-lg font-bold text-red-600">{selectedAssignment.bloodGroup}</p>
                                    </div>
                                </div>
                            </div>
                            <Button className="w-full" variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                                Close
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default MedicalAuthorizerDashboard;
