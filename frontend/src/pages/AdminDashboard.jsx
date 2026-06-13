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
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import {
    Shield,
    Users,
    Search,
    Upload,
    Shuffle,
    LogOut,
    Settings,
    Eye,
    Mail,
    Phone,
    Building,
    Filter,
    X,
    FileText,
    AlertCircle,
    CheckCircle,
    Clock,
    Trash2,
    Pencil,
    Save,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import logoIcon from "@/assets/logo-icon.png";
import mammoth from "mammoth";
import * as XLSX from "xlsx";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterDesignation, setFilterDesignation] = useState("");
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [showRandomPicker, setShowRandomPicker] = useState(false);
    const [randomlySelected, setRandomlySelected] = useState([]);
    const [isAnimating, setIsAnimating] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [fileEmployees, setFileEmployees] = useState([]); // Store names from file
    const [isSendingEmail, setIsSendingEmail] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [editPersonnel, setEditPersonnel] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const data = await api.get('/users');
                // Transform data to match dashboard expected format if needed
                // The backend returns user objects which already have most fields
                // We just need to ensure status is set (default to 'Active' if missing)
                const formattedData = data.map(user => ({
                    ...user,
                    id: user.employeeId || user._id, // Use employeeId or fallback to _id
                    status: user.status || 'Active', // Default status
                    designation: user.designation || 'N/A',
                    department: user.department || 'N/A',
                    bloodGroup: user.bloodGroup || 'N/A',
                    phone: user.phone || 'N/A',
                    email: user.email || 'N/A'
                }));
                setEmployees(formattedData);
            } catch (error) {
                console.error("Failed to fetch users:", error);
                toast.error("Failed to load personnel");
                // Fallback to empty list or handle error appropriately
            } finally {
                setIsLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const filteredEmployees = employees.filter((emp) => {
        const matchesSearch =
            (emp.fullName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (emp.id?.toString().toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (emp.email?.toLowerCase() || "").includes(searchTerm.toLowerCase());
        const matchesDesignation =
            !filterDesignation || emp.designation === filterDesignation;
        return matchesSearch && matchesDesignation;
    });

    const uniqueDesignations = [...new Set(employees.map((e) => e.designation))];

    const handleRandomSelection = () => {
        setIsAnimating(true);
        setRandomlySelected([]);

        // Determine source: File or Database
        const sourceList = fileEmployees.length > 0 ? fileEmployees : employees;

        if (sourceList.length === 0) {
            toast.error("No personnel found to select from!");
            setIsAnimating(false);
            return;
        }

        const selectionCount = Math.min(5, sourceList.length);

        // Real random selection without duplicates
        const shuffled = [...sourceList].sort(() => 0.5 - Math.random());
        const winners = shuffled.slice(0, selectionCount);
        
        setRandomlySelected(winners);
        setIsAnimating(false);

        if (fileEmployees.length > 0) {
            toast.success(`Randomly selected ${winners.length} from Uploaded File!`);
        } else {
            toast.success(`Randomly selected ${winners.length} from Database!`);
        }
    };

    const handleSendNotification = async (employee) => {
        const targets = employee ? [employee] : randomlySelected;
        if (!targets || targets.length === 0) return;

        setIsSendingEmail(true);
        let successCount = 0;
        let failCount = 0;

        for (const targetEmployee of targets) {
            if (targetEmployee.id && targetEmployee.id.toString().startsWith('FILE-')) {
                successCount++;
                continue;
            }

            try {
                const assignmentData = {
                    userId: targetEmployee._id || targetEmployee.id,
                    testType: 'Alcohol and Drug Test',
                    notes: 'Routine randomly selected compliance check',
                };

                const data = await api.post('/assignments', assignmentData);
                if (data?._id) {
                    successCount++;
                } else {
                    failCount++;
                }
            } catch (error) {
                console.error('Error creating assignment:', error);
                failCount++;
            }
        }

        setIsSendingEmail(false);

        if (successCount > 0) {
            toast.success(`Sent notifications successfully to ${successCount} personnel.`);
        }
        if (failCount > 0) {
            toast.error(`Failed to send notifications to ${failCount} personnel.`);
        }
    };

    const handleDeleteEmployee = async (id, name) => {
        setEmployeeToDelete({ id, name });
        setIsDeleteDialogOpen(true);
    };

    const confirmDeleteEmployee = async () => {
        if (!employeeToDelete) return;
        const { id, name } = employeeToDelete;

        // Handle simulated/file employees locally
        if (id && id.toString().startsWith('FILE-')) {
            setFileEmployees(fileEmployees.filter(emp => emp.id !== id));
            toast.success("External employee removed from current session");
            if (selectedEmployee?.id === id) setSelectedEmployee(null);
            return;
        }

        try {
            await api.delete(`/users/${id}`);
            // Use either _id or id for filtering to ensure it works for both cases
            setEmployees(employees.filter(emp => (emp._id || emp.id) !== id));
            toast.success("Employee removed successfully from database");
            if (selectedEmployee?._id === id || selectedEmployee?.id === id) {
                setSelectedEmployee(null);
            }
            setIsDeleteDialogOpen(false);
            setEmployeeToDelete(null);
        } catch (error) {
            console.error("Delete error:", error);
            const errorMessage = typeof error === 'object' && error.message ? error.message : error;
            toast.error(`Delete failed: ${errorMessage}. Please check admin permissions.`);
        }
    };

    const handleUpdateEmployee = async (e) => {
        e.preventDefault();
        setIsUpdating(true);

        // Handle simulated/file employees locally
        if (editPersonnel.id && editPersonnel.id.toString().startsWith('FILE-')) {
            setFileEmployees(fileEmployees.map(emp => emp.id === editPersonnel.id ? editPersonnel : emp));
            toast.success("External employee metadata updated for current session");
            setEditPersonnel(null);
            setIsUpdating(false);
            return;
        }

        try {
            const updated = await api.put(`/users/${editPersonnel._id || editPersonnel.id}`, editPersonnel);
            setEmployees(employees.map(emp => (emp._id || emp.id) === updated._id ? { ...emp, ...updated } : emp));
            toast.success("Employee details updated successfully");
            setEditPersonnel(null);
        } catch (error) {
            console.error("Update error:", error);
            const errorMessage = typeof error === 'object' && error.message ? error.message : error;
            toast.error(`Update failed: ${errorMessage}`);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setUploadedFile(file.name);
            if (file.name.endsWith(".doc") || file.name.endsWith(".docx")) {
                try {
                    const arrayBuffer = await file.arrayBuffer();
                    const result = await mammoth.extractRawText({ arrayBuffer });
                    const text = result.value;

                    // Split by new lines or commas to get individual names
                    const lines = text.split(/[\n,]+/)
                        .map(line => line.trim())
                        .filter(line => line.length > 0 && line.length < 100); // Exclude overly long strings

                    if (lines.length > 0) {
                        const extractedEmployees = lines.map((name, index) => ({
                            id: `FILE-${index}`,
                            fullName: name,
                            designation: "External/File",
                            status: "unknown",
                            email: "N/A",
                            phone: "N/A"
                        }));

                        setFileEmployees(extractedEmployees);
                        toast.success(`Parsed ${lines.length} names from "${file.name}"`);
                    } else {
                        toast.warning("File appears empty or could not read text.");
                    }
                } catch (error) {
                    console.error("File parsing error:", error);
                    toast.error("Failed to read Word file.");
                }

            } else if (file.name.endsWith(".xls") || file.name.endsWith(".xlsx") || file.name.endsWith(".csv")) {
                try {
                    const arrayBuffer = await file.arrayBuffer();
                    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                    
                    const lines = [];
                    jsonData.forEach(row => {
                        if (Array.isArray(row)) {
                            row.forEach(cell => {
                                if (cell && typeof cell === 'string' && cell.trim().length > 0) {
                                    // Split by commas just in case multiple names in one cell
                                    const namesInCell = cell.split(/[\n,]+/).map(n => n.trim()).filter(n => n.length > 0);
                                    lines.push(...namesInCell);
                                }
                            });
                        }
                    });

                    if (lines.length > 0) {
                        const extractedEmployees = lines.map((name, index) => ({
                            id: `FILE-${index}`,
                            fullName: name,
                            designation: "External/File",
                            status: "unknown",
                            email: "N/A",
                            phone: "N/A"
                        }));
                        setFileEmployees(extractedEmployees);
                        toast.success(`Parsed ${lines.length} names from "${file.name}"`);
                    } else {
                        toast.warning("Excel file appears empty or has no names in first column.");
                    }
                } catch (error) {
                    console.error("Excel parsing error:", error);
                    toast.error("Failed to read Excel file.");
                }
            } else {
                toast.error("Please upload a Word (.doc/.docx) or Excel (.xls/.xlsx) document");
            }
            // Reset input so the same file could be uploaded again
            e.target.value = null;
        }
    };

    const getStatusBadge = (status) => {
        const s = status?.toLowerCase() || 'pending';
        switch (s) {
            case "compliant":
            case "completed":
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-success/20 text-success">
                        <CheckCircle className="w-3 h-3" /> {s === 'completed' ? 'Completed' : 'Compliant'}
                    </span>
                );
            case "pending":
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-warning/20 text-warning">
                        <Clock className="w-3 h-3" /> Pending
                    </span>
                );
            case "flagged":
            case "suspended":
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-500/20 text-red-500 font-medium">
                        <AlertCircle className="w-3 h-3" /> {s === 'suspended' ? 'Suspended' : 'Flagged'}
                    </span>
                );
            case "active":
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-success/20 text-success font-medium">
                        <CheckCircle className="w-3 h-3" /> Active
                    </span>
                );
            case "restricted":
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-amber-500/20 text-amber-500 font-medium">
                        <Shield className="w-3 h-3" /> Restricted
                    </span>
                );
            case "on leave":
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-blue-500/20 text-blue-500 font-medium">
                        <Clock className="w-3 h-3" /> On Leave
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-muted/20 text-muted-foreground">
                        {status || 'Unknown'}
                    </span>
                );
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="bg-card border-b border-border sticky top-0 z-50">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div
                        className="flex items-center gap-3 cursor-pointer"
                        onClick={() => navigate("/")}
                    >
                        <img src={logoIcon} alt="Logo" className="h-12 w-auto object-contain" />
                        <div className="hidden sm:block">
                            <span className="font-semibold text-lg">AWSS</span>
                            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-accent/20 text-accent font-medium">
                                Admin
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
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

            <main className="container mx-auto px-6 py-8">
                {/* Stats Row */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
                >
                    <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Employees</p>
                                    <p className="text-3xl font-bold">{employees.length}</p>
                                </div>
                                <Users className="w-10 h-10 text-primary/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Compliant</p>
                                    <p className="text-3xl font-bold text-success">
                                        {employees.filter((e) => e.status === "compliant").length}
                                    </p>
                                </div>
                                <CheckCircle className="w-10 h-10 text-success/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Pending</p>
                                    <p className="text-3xl font-bold text-warning">
                                        {employees.filter((e) => e.status === "pending").length}
                                    </p>
                                </div>
                                <Clock className="w-10 h-10 text-warning/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Flagged</p>
                                    <p className="text-3xl font-bold text-destructive">
                                        {employees.filter((e) => e.status === "flagged").length}
                                    </p>
                                </div>
                                <AlertCircle className="w-10 h-10 text-destructive/50" />
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Employee Table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-2"
                    >
                        <Card>
                            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-primary" />
                                    Registered Employees
                                </CardTitle>
                                <div className="flex gap-2">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search..."
                                            className="pl-9 w-48"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {/* Filters */}
                                <div className="flex flex-wrap gap-2 mb-4">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Filter className="w-4 h-4" />
                                        Filters:
                                    </div>
                                    <select
                                        className="text-sm bg-secondary border border-border rounded-lg px-3 py-1.5"
                                        value={filterDesignation}
                                        onChange={(e) => setFilterDesignation(e.target.value)}
                                    >
                                        <option value="">All Designations</option>
                                        {uniqueDesignations.map((d) => (
                                            <option key={d} value={d}>
                                                {d}
                                            </option>
                                        ))}
                                    </select>
                                    {filterDesignation && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setFilterDesignation("");
                                            }}
                                        >
                                            <X className="w-4 h-4 mr-1" /> Clear
                                        </Button>
                                    )}
                                </div>

                                {/* Table */}
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Employee</TableHead>
                                                <TableHead>Designation</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredEmployees.map((emp) => (
                                                <TableRow key={emp.id}>
                                                    <TableCell>
                                                        <div>
                                                            <p className="font-medium">{emp.fullName}</p>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{emp.designation}</TableCell>
                                                    <TableCell>{getStatusBadge(emp.status)}</TableCell>
                                                    <TableCell className="text-right flex items-center justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                                                            onClick={() => setSelectedEmployee(emp)}
                                                            title="View Personnel"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-accent hover:text-accent hover:bg-accent/10"
                                                            onClick={() => setEditPersonnel(emp)}
                                                            title="Edit Details"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                            onClick={() => handleDeleteEmployee(emp._id || emp.id, emp.fullName)}
                                                            title="Remove Personnel"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Side Panel */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-6"
                    >
                        {/* Random Selection */}
                        <Card className="border-accent/30">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Shuffle className="w-5 h-5 text-accent" />
                                    Random Selection
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-sm text-muted-foreground">
                                    Randomly select an employee for routine Alcohol and Drug compliance
                                    testing.
                                </p>

                                {/* File Upload */}
                                <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                                    <input
                                        type="file"
                                        accept=".doc,.docx,.xls,.xlsx,.csv"
                                        className="hidden"
                                        id="file-upload"
                                        onChange={handleFileUpload}
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="cursor-pointer flex flex-col items-center gap-2"
                                    >
                                        <Upload className="w-8 h-8 text-muted-foreground" />
                                        <span className="text-sm text-muted-foreground">
                                            Upload Word or Excel file with names
                                        </span>
                                    </label>
                                    {uploadedFile && (
                                        <div className="mt-2 flex items-center justify-center gap-2 text-sm text-primary">
                                            <FileText className="w-4 h-4" />
                                            {uploadedFile}
                                        </div>
                                    )}
                                </div>

                                <Button
                                    variant="gold"
                                    className="w-full"
                                    onClick={() => {
                                        setShowRandomPicker(true);
                                        handleRandomSelection();
                                    }}
                                >
                                    <Shuffle className="w-4 h-4 mr-2" />
                                    Pick Random Employee
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Random Selection Result */}
                        <AnimatePresence>
                            {showRandomPicker && randomlySelected && randomlySelected.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                >
                                    <Card className={isAnimating ? "border-accent" : "border-primary"}>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Selected Employee{randomlySelected.length > 1 ? 's' : ''}</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                                                {randomlySelected.map((emp, index) => (
                                                    <motion.div
                                                        key={emp.id || index}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        className="p-3 bg-secondary/50 rounded-lg flex items-center justify-center border border-border/50"
                                                    >
                                                        <div className="text-center">
                                                            <p className="text-lg font-bold text-primary">
                                                                {emp.fullName}
                                                            </p>
                                                            {emp.employeeId && emp.employeeId !== "-" && (
                                                                <p className="text-sm font-medium text-muted-foreground mt-0.5">
                                                                    ID: {emp.employeeId}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                            {!isAnimating && (
                                                <Button
                                                    className="w-full mt-4"
                                                    onClick={() => handleSendNotification()}
                                                    disabled={isSendingEmail}
                                                >
                                                    {isSendingEmail ? (
                                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    ) : (
                                                        <Mail className="w-4 h-4 mr-2" />
                                                    )}
                                                    {isSendingEmail ? "Sending..." : `Send Notification${randomlySelected.length > 1 ? 's to All' : ''}`}
                                                </Button>
                                            )}
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>

                {/* View Personnel Modal */}
                <AnimatePresence>
                    {selectedEmployee && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                            onClick={() => setSelectedEmployee(null)}
                        >
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.95, opacity: 0 }}
                                className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl overflow-y-auto max-h-[90vh]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-bold">Employee Details</h2>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setSelectedEmployee(null)}
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>

                                <div className="space-y-4">
                                    <div className="text-center p-4 bg-secondary/50 rounded-lg">
                                        <p className="text-2xl font-bold">{selectedEmployee.fullName}</p>
                                        <div className="mt-2">{getStatusBadge(selectedEmployee.status)}</div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-muted-foreground text-xs uppercase tracking-wider">Designation</p>
                                            <p className="font-medium">{selectedEmployee.designation}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground text-xs uppercase tracking-wider">Department</p>
                                            <p className="font-medium">{selectedEmployee.department}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground text-xs uppercase tracking-wider">Blood Group</p>
                                            <p className="font-medium">{selectedEmployee.bloodGroup}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground text-xs uppercase tracking-wider">Role</p>
                                            <p className="font-medium capitalize">{selectedEmployee.role}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-muted-foreground text-xs uppercase tracking-wider">Email</p>
                                            <p className="font-medium">{selectedEmployee.email}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-muted-foreground text-xs uppercase tracking-wider">Phone</p>
                                            <p className="font-medium">{selectedEmployee.phone}</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            className="flex-1"
                                            onClick={() => handleSendNotification(selectedEmployee)}
                                            disabled={isSendingEmail}
                                        >
                                            {isSendingEmail ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Mail className="w-4 h-4 mr-2" />
                                            )}
                                            {isSendingEmail ? "Sending..." : "Send Test Notification"}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-12 border-destructive/30 text-destructive hover:bg-destructive/10"
                                            onClick={() => handleDeleteEmployee(selectedEmployee._id || selectedEmployee.id, selectedEmployee.fullName)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Edit Personnel Modal */}
                <AnimatePresence>
                    {editPersonnel && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                            onClick={() => setEditPersonnel(null)}
                        >
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.95, opacity: 0 }}
                                className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl overflow-y-auto max-h-[90vh]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-bold flex items-center gap-2">
                                        <Pencil className="w-5 h-5 text-accent" />
                                        Edit Employee
                                    </h2>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setEditPersonnel(null)}
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>

                                <form onSubmit={handleUpdateEmployee} className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Full Name</label>
                                        <Input
                                            value={editPersonnel.fullName}
                                            onChange={(e) => setEditPersonnel({ ...editPersonnel, fullName: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Designation</label>
                                            <Input
                                                value={editPersonnel.designation}
                                                onChange={(e) => setEditPersonnel({ ...editPersonnel, designation: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Department</label>
                                            <Input
                                                value={editPersonnel.department}
                                                onChange={(e) => setEditPersonnel({ ...editPersonnel, department: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Phone Number</label>
                                        <Input
                                            value={editPersonnel.phone}
                                            onChange={(e) => setEditPersonnel({ ...editPersonnel, phone: e.target.value })}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Email Address</label>
                                        <Input
                                            type="email"
                                            value={editPersonnel.email}
                                            onChange={(e) => setEditPersonnel({ ...editPersonnel, email: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full bg-accent hover:bg-accent/90 text-white"
                                        disabled={isUpdating}
                                    >
                                        {isUpdating ? (
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4 mr-2" />
                                        )}
                                        {isUpdating ? "Updating..." : "Save Changes"}
                                    </Button>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Delete Confirmation Dialog */}
                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent className="bg-card/95 backdrop-blur-xl border-destructive/20 shadow-glow max-w-md">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                                <AlertCircle className="w-5 h-5" />
                                CONFIRM REGISTRY REMOVAL
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-muted-foreground pt-2">
                                Are you absolutely sure you want to remove <strong className="text-foreground">{employeeToDelete?.name}</strong> from the official registry?
                                <br /><br />
                                <span className="text-xs italic bg-destructive/10 text-destructive p-2 rounded block">
                                    ⚠️ WARNING: This action cannot be undone. All historical flight safety records associated with this ID will be archived.
                                </span>
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="mt-6">
                            <AlertDialogCancel
                                className="border-border/50 hover:bg-secondary/50"
                                onClick={() => {
                                    setIsDeleteDialogOpen(false);
                                    setEmployeeToDelete(null);
                                }}
                            >
                                ABORT ACTION
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={confirmDeleteEmployee}
                                className="bg-destructive hover:bg-destructive/90 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                            >
                                CONFIRM DELETION
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </main>
        </div>
    );
};

export default AdminDashboard;
