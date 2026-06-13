import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import {
    User,
    Bell,
    Settings,
    LogOut,
    Plane,
    Edit2,
    Save,
    X,
    Mail,
    Phone,
    Building,
    Briefcase,
    Calendar,
    MapPin,
    Download,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import logoIcon from "@/assets/logo-icon.png";

const UserDashboard = () => {
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [complianceStatus, setComplianceStatus] = useState("unknown");
    const [latestAssignment, setLatestAssignment] = useState(null);
    const [latestResolvedAssignment, setLatestResolvedAssignment] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [profile, setProfile] = useState(() => {
        const storedUser = localStorage.getItem('user');
        const user = storedUser ? JSON.parse(storedUser) : null;
        return {
            fullName: user?.fullName || "Guest User",
            age: user?.age || "-",
            gender: user?.gender || "-",
            bloodGroup: user?.bloodGroup || "-",
            phone: user?.phone || "-",
            email: user?.email || "-",
            address: user?.address || "-",
            designation: user?.designation || "-",
            agency: user?.agency || "-",
            employeeId: user?.employeeId || "-",
            department: user?.department || "-",
            aviationDivision: user?.aviationDivision || "-",
            experience: user?.experience || "-",
            emergencyContact: user?.emergencyContact || "-",
            licenseNumber: user?.licenseNumber || "-",
            baseStation: user?.baseStation || "-",
            medicalClass: user?.medicalClass || "-",
        };
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const userData = await api.get('/users/me');
                setProfile(prev => ({
                    ...prev,
                    ...userData
                }));
                // Update local storage to keep it fresh
                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                localStorage.setItem('user', JSON.stringify({ ...currentUser, ...userData }));

                // Fetch Assignments for Compliance Status
                const myAssignments = await api.get('/assignments/my');
                if (myAssignments && myAssignments.length > 0) {
                    // Sort by date (newest first)
                    const sorted = myAssignments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    const latest = sorted[0];
                    setLatestAssignment(latest);
                    setComplianceStatus(latest.status);
                    
                    const resolved = sorted.find(a => a.status === 'completed' || a.status === 'flagged' || a.status === 'compliant');
                    if (resolved) {
                        setLatestResolvedAssignment(resolved);
                    }
                    
                    // Generate Notifications Chronologically
                    const generatedNotifs = [];
                    sorted.forEach(a => {
                        // Assignment Created (The Selection Alert)
                        generatedNotifs.push({
                            id: `${a._id}-created`,
                            title: 'Mandatory Screening Alert',
                            message: 'You have been selected for a random drug & alcohol test. Report to the Medical Facility immediately.',
                            date: new Date(a.createdAt).toLocaleDateString(),
                            color: 'destructive'
                        });
                        
                        // Assignment Resolved
                        if (a.status === 'completed' || a.status === 'compliant') {
                            generatedNotifs.push({
                                id: `${a._id}-cleared`,
                                title: 'Test Results Cleared',
                                message: 'Your recent medical test results have been evaluated and you are cleared for aviation duty.',
                                date: new Date(a.testDate || a.updatedAt || a.createdAt).toLocaleDateString(),
                                color: 'success'
                            });
                        } else if (a.status === 'flagged') {
                            generatedNotifs.push({
                                id: `${a._id}-flagged`,
                                title: 'Suspension Notice',
                                message: 'Your test results require urgent attention. You are temporarily suspended from flight duty.',
                                date: new Date(a.testDate || a.updatedAt || a.createdAt).toLocaleDateString(),
                                color: 'destructive'
                            });
                        }
                    });

                    // Default Welcome Notification
                    generatedNotifs.push({
                        id: 'system-welcome',
                        title: 'System Access Granted',
                        message: 'Profile verification completed. Welcome to the AWSS portal.',
                        date: new Date(userData.createdAt || new Date()).toLocaleDateString(),
                        color: 'primary'
                    });

                    // Sort descending
                    generatedNotifs.sort((x, y) => new Date(y.date) - new Date(x.date));
                    setNotifications(generatedNotifs);

                } else {
                    setComplianceStatus("compliant"); // Default if no tests yet? Or 'unknown'
                }

            } catch (error) {
                console.error("Failed to fetch data:", error);
            }
        };

        fetchProfile();
    }, []);

    const [editedProfile, setEditedProfile] = useState(profile);

    const handleSave = async () => {
        try {
            // Sanitize payload to remove placeholders and handle types
            const payload = { ...editedProfile };
            Object.keys(payload).forEach(key => {
                if (payload[key] === "-" || payload[key] === "") {
                    payload[key] = null;
                }
            });

            // Ensure numbers are sent as numbers
            if (payload.age) payload.age = Number(payload.age);
            if (payload.experience) payload.experience = Number(payload.experience);

            const updatedUser = await api.put('/users/profile', payload);
            setProfile(updatedUser);
            // Update local storage with new user data
            const currentUser = JSON.parse(localStorage.getItem('user'));
            localStorage.setItem('user', JSON.stringify({ ...currentUser, ...updatedUser }));

            setIsEditing(false);
            toast.success("Profile updated successfully");
        } catch (error) {
            console.error('Update failed:', error);
            toast.error(`Failed to update profile: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleCancel = () => {
        setEditedProfile(profile);
        setIsEditing(false);
    };

    const designations = [
        "Pilot",
        "Co-Pilot",
        "Aircraft Manager",
        "Flight Engineer",
        "Ground Staff",
        "Security Officer",
        "Air Traffic Controller",
        "Cabin Crew",
        "Maintenance Engineer",
    ];

    const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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
                        <span className="font-semibold text-lg hidden sm:block">AWSS</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
                        </Button>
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
                {/* Welcome Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold mb-2">
                        Welcome, <span className="text-gradient-primary">{profile.fullName}</span>
                    </h1>
                    <p className="text-muted-foreground">
                        {profile.designation} at {profile.agency}
                    </p>
                </motion.div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Profile Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-2"
                    >
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary" />
                                    Profile Information
                                </CardTitle>
                                {!isEditing ? (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsEditing(true)}
                                    >
                                        <Edit2 className="w-4 h-4 mr-2" />
                                        Edit
                                    </Button>
                                ) : (
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" onClick={handleCancel}>
                                            <X className="w-4 h-4 mr-2" />
                                            Cancel
                                        </Button>
                                        <Button variant="default" size="sm" onClick={handleSave}>
                                            <Save className="w-4 h-4 mr-2" />
                                            Save
                                        </Button>
                                    </div>
                                )}
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-8">
                                    {/* Personal Details */}
                                    <div>
                                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                            <User className="w-4 h-4 text-muted-foreground" />
                                            Personal Details
                                        </h3>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Full Name</label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.fullName || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, fullName: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.fullName || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Age</label>
                                                {isEditing ? (
                                                    <Input
                                                        type="number"
                                                        value={editedProfile.age || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, age: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.age ? `${profile.age} years` : "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Gender</label>
                                                {isEditing ? (
                                                    <Select
                                                        value={editedProfile.gender}
                                                        onValueChange={(value) =>
                                                            setEditedProfile({ ...editedProfile, gender: value })
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Male">Male</SelectItem>
                                                            <SelectItem value="Female">Female</SelectItem>
                                                            <SelectItem value="Other">Other</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <p className="font-medium">{profile.gender || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Blood Group</label>
                                                {isEditing ? (
                                                    <Select
                                                        value={editedProfile.bloodGroup}
                                                        onValueChange={(value) =>
                                                            setEditedProfile({ ...editedProfile, bloodGroup: value })
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {bloodGroups.map((bg) => (
                                                                <SelectItem key={bg} value={bg}>
                                                                    {bg}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <p className="font-medium">{profile.bloodGroup || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground flex items-center gap-1">
                                                    <Phone className="w-3 h-3" /> Phone
                                                </label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.phone || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, phone: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.phone || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground flex items-center gap-1">
                                                    <Mail className="w-3 h-3" /> Email
                                                </label>
                                                {isEditing ? (
                                                    <Input
                                                        type="email"
                                                        value={editedProfile.email || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, email: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.email || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-sm text-muted-foreground flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" /> Address
                                                </label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.address || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, address: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.address || "-"}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Professional Details */}
                                    <div>
                                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                            <Briefcase className="w-4 h-4 text-muted-foreground" />
                                            Professional Details
                                        </h3>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Designation</label>
                                                {isEditing ? (
                                                    <Select
                                                        value={editedProfile.designation}
                                                        onValueChange={(value) =>
                                                            setEditedProfile({ ...editedProfile, designation: value })
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {designations.map((d) => (
                                                                <SelectItem key={d} value={d}>
                                                                    {d}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <p className="font-medium">{profile.designation || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground flex items-center gap-1">
                                                    <Building className="w-3 h-3" /> Agency
                                                </label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.agency || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, agency: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.agency || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Employee ID</label>
                                                <p className="font-medium">{profile.employeeId}</p>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Department</label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.department || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, department: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.department || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground flex items-center gap-1">
                                                    <Plane className="w-3 h-3" /> Aviation Division
                                                </label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.aviationDivision || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({
                                                                ...editedProfile,
                                                                aviationDivision: e.target.value,
                                                            })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.aviationDivision || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" /> Experience
                                                </label>
                                                {isEditing ? (
                                                    <Input
                                                        type="number"
                                                        value={editedProfile.experience || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, experience: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.experience ? `${profile.experience} years` : "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">License Number</label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.licenseNumber || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, licenseNumber: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.licenseNumber || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Base Station</label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.baseStation || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({ ...editedProfile, baseStation: e.target.value })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.baseStation || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-muted-foreground">Medical Class</label>
                                                {isEditing ? (
                                                    <Select
                                                        value={editedProfile.medicalClass}
                                                        onValueChange={(value) =>
                                                            setEditedProfile({ ...editedProfile, medicalClass: value })
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select Class" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Class 1">Class 1</SelectItem>
                                                            <SelectItem value="Class 2">Class 2</SelectItem>
                                                            <SelectItem value="Class 3">Class 3</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <p className="font-medium">{profile.medicalClass || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-sm text-muted-foreground">Emergency Contact</label>
                                                {isEditing ? (
                                                    <Input
                                                        value={editedProfile.emergencyContact || ""}
                                                        onChange={(e) =>
                                                            setEditedProfile({
                                                                ...editedProfile,
                                                                emergencyContact: e.target.value,
                                                            })
                                                        }
                                                    />
                                                ) : (
                                                    <p className="font-medium">{profile.emergencyContact || "-"}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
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
                        {/* Status Card */}
                        <Card className={`border-${complianceStatus === 'flagged' ? 'destructive' : complianceStatus === 'pending' ? 'warning' : 'success'}/30 bg-${complianceStatus === 'flagged' ? 'destructive' : complianceStatus === 'pending' ? 'warning' : 'success'}/5`}>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`w-3 h-3 rounded-full bg-${complianceStatus === 'flagged' ? 'destructive' : complianceStatus === 'pending' ? 'warning' : 'success'} animate-pulse`} />
                                    <span className={`font-medium text-${complianceStatus === 'flagged' ? 'destructive' : complianceStatus === 'pending' ? 'warning' : 'success'} capitalize`}>
                                        {complianceStatus === 'flagged' ? 'Action Required' : complianceStatus === 'pending' ? 'Test Pending' : 'Compliant Status'}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {complianceStatus === 'flagged'
                                        ? "Your latest test result requires attention. Please contact the Medical Officer."
                                        : complianceStatus === 'pending'
                                            ? "You have a scheduled test pending. Please check notifications."
                                            : "Your last test was cleared. You are currently in compliance with aviation safety standards."
                                    }
                                </p>
                                
                                {latestResolvedAssignment && (
                                    <div className="mt-5 pt-4 border-t border-border/10">
                                        <Button 
                                            variant="outline" 
                                            size="sm"
                                            className="w-full sm:w-auto font-semibold gap-2 transition-all hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border-foreground/20"
                                            onClick={() => window.open(`/certificate/${latestResolvedAssignment._id}`, '_blank')}
                                        >
                                            <Download className="w-4 h-4" />
                                            Download Latest Certificate
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Notifications */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Bell className="w-4 h-4 text-primary" />
                                    Recent Notifications
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                                {notifications.length > 0 ? (
                                    notifications.map(notif => (
                                        <div key={notif.id} className={`border-l-2 border-${notif.color} pl-4 py-2`}>
                                            <p className="font-medium text-sm text-foreground/90">{notif.title}</p>
                                            <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">
                                                {notif.message}
                                            </p>
                                            <p className="text-xs text-muted-foreground/60 mt-1">
                                                {notif.date}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-6 text-muted-foreground">
                                        <Bell className="w-8 h-8 mx-auto -mb-2 opacity-20" />
                                        <p className="text-sm mt-4">No recent notifications</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default UserDashboard;
