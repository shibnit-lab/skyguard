import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Plane, Eye, EyeOff, Shield, User, Stethoscope, Heart, Activity, Droplet } from "lucide-react";
import { toast } from "sonner";
import logoIcon from "@/assets/logo-icon.png";
import { api } from "@/lib/api";

const LoginPage = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState("user");
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        confirmPassword: "",
        fullName: "",
        employeeId: "",
        agency: "",
        bloodGroup: ""
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isLogin && formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setIsLoading(true);
        try {
            let response;
            if (isLogin) {
                // Login
                response = await api.post('/auth/login', {
                    email: formData.email,
                    password: formData.password,
                    role
                });
            } else {
                // Register
                const registrationData = {
                    email: formData.email,
                    password: formData.password,
                    role,
                    fullName: formData.fullName,
                    bloodGroup: formData.bloodGroup,
                    adminSecret: formData.adminSecret
                };

                // Auto-fill for Admin
                if (role === 'admin') {
                    registrationData.fullName = "Administrator";
                    registrationData.employeeId = `ADMIN-${Math.floor(Math.random() * 10000)}`;
                    registrationData.agency = "SkyGuard HQ";
                } else {
                    registrationData.employeeId = formData.employeeId;
                    registrationData.agency = formData.agency;
                }

                response = await api.post('/auth/register', registrationData);
            }

            if (response.token) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response));
            }

            toast.success(isLogin ? "Login successful" : "Registration successful");

            toast.success(isLogin ? "Login successful" : "Registration successful");

            // Navigate based on selected role
            if (role === "admin") {
                navigate("/admin");
            } else if (role === "medical") {
                navigate("/medical");
            } else {
                navigate("/dashboard");
            }

        } catch (error) {
            console.error('Auth error:', error);
            toast.error(error.message || "Authentication failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={`min-h-screen flex items-center justify-center relative overflow-hidden px-4 transition-colors duration-300 ${role === "medical"
            ? "bg-slate-950"
            : "bg-background"
            }`}>
            {/* Background */}
            {role === "medical" ? (
                <>
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-10 right-10 w-32 h-32 bg-red-600 rounded-full blur-3xl" />
                        <div className="absolute bottom-10 left-10 w-40 h-40 bg-red-700 rounded-full blur-3xl" />
                        <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-red-500 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 opacity-30" />
                    </div>
                    <div className="absolute inset-0 bg-grid-pattern opacity-5" />
                </>
            ) : (
                <>
                    <div className="absolute inset-0 bg-grid-pattern opacity-20" />
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
                </>
            )}

            {/* Content */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 w-full max-w-md"
            >
                {/* Logo */}
                <div className="text-center mb-8">
                    <img
                        src={logoIcon}
                        alt="Logo"
                        className="h-24 w-auto object-contain mx-auto mb-4 cursor-pointer"
                        onClick={() => navigate("/")}
                    />
                    <h1 className="text-2xl font-bold">
                        {isLogin ? "Welcome Back" : "Create Account"}
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        {role === "medical"
                            ? isLogin
                                ? "Medical facility health check system"
                                : "Register as a medical authorizer"
                            : isLogin
                                ? "Sign in to access the surveillance system"
                                : "Register to join the surveillance system"}
                    </p>
                </div>

                {/* Role Selection */}
                <div className={`grid gap-2 mb-6 ${isLogin ? 'grid-cols-3' : 'grid-cols-1'}`}>
                    <Button
                        type="button"
                        variant={role === "user" ? "default" : "outline"}
                        className="text-xs h-auto py-2"
                        onClick={() => setRole("user")}
                    >
                        <User className="w-4 h-4 mr-1" />
                        <span>User</span>
                    </Button>

                    {isLogin && (
                        <>
                            <Button
                                type="button"
                                variant={role === "medical" ? "default" : "outline"}
                                className={`text-xs h-auto py-2 transition-all ${role === "medical"
                                    ? "bg-gradient-to-r from-red-600 to-red-700 text-white border-0 hover:from-red-700 hover:to-red-800 shadow-lg shadow-red-900/50"
                                    : "border-emerald-300 hover:border-emerald-400 hover:bg-emerald-50"
                                    }`}
                                onClick={() => setRole("medical")}
                            >
                                <Stethoscope className="w-4 h-4 mr-1" />
                                <span>Medical</span>
                            </Button>
                            
                            <Button
                                type="button"
                                variant={role === "admin" ? "gold" : "outline"}
                                className="text-xs h-auto py-2"
                                onClick={() => setRole("admin")}
                            >
                                <Shield className="w-4 h-4 mr-1" />
                                <span>Admin</span>
                            </Button>
                        </>
                    )}
                </div>

                <Card className={`border-border/50 transition-all duration-300 ${role === "medical"
                    ? "border-red-900/30 bg-slate-900 shadow-2xl shadow-red-900/30"
                    : ""
                    }`}>
                    <CardHeader className={`pb-4 ${role === "medical"
                        ? "bg-gradient-to-r from-slate-900 via-red-950/20 to-slate-900 border-b border-red-900/40"
                        : ""
                        }`}>
                        <CardTitle className={`text-lg flex items-center gap-2 ${role === "medical" ? "text-red-400" : ""
                            }`}>
                            {role === "admin" ? (
                                <>
                                    <Shield className="w-5 h-5 text-accent" />
                                    Administrator Access
                                </>
                            ) : role === "medical" ? (
                                <>
                                    <div className="flex items-center gap-2">
                                        <div className="relative">
                                            <Stethoscope className="w-5 h-5 text-red-500" />
                                            <Heart className="w-3 h-3 text-red-600 absolute -bottom-1 -right-1 animate-pulse" />
                                        </div>
                                        Medical Authorizer Portal
                                    </div>
                                </>
                            ) : (
                                <>
                                    <Plane className="w-5 h-5 text-primary" />
                                    Staff Portal
                                </>
                            )}
                        </CardTitle>
                        <CardDescription className={role === "medical" ? "text-red-300/80" : ""}>
                            {role === "admin"
                                ? "Full system control and user management"
                                : role === "medical"
                                    ? "Professional Alcohol and Drug test management and surveillance"
                                    : "Access your profile and notifications"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {!isLogin && (
                                <>
                                    {role !== 'admin' && (
                                        <div className="space-y-2">
                                            <label className={`text-sm font-medium ${role === "medical" ? "text-red-300" : ""}`}>Full Name</label>
                                            <Input
                                                type="text"
                                                placeholder="John Doe"
                                                value={formData.fullName}
                                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                className={role === "medical" ? "border-red-900/40 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-red-600 focus:ring-red-600/20" : ""}
                                                required
                                            />
                                        </div>
                                    )}
                                    {role !== 'admin' && (
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-2">
                                                <label className={`text-sm font-medium ${role === "medical" ? "text-red-300" : ""}`}>Employee ID</label>
                                                <Input
                                                    type="text"
                                                    placeholder="EMP-001"
                                                    value={formData.employeeId}
                                                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                                                    className={role === "medical" ? "border-red-900/40 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-red-600 focus:ring-red-600/20" : ""}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className={`text-sm font-medium ${role === "medical" ? "text-red-300" : ""}`}>Agency</label>
                                                <Input
                                                    type="text"
                                                    placeholder="SkyGuard"
                                                    value={formData.agency}
                                                    onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                                                    className={role === "medical" ? "border-red-900/40 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-red-600 focus:ring-red-600/20" : ""}
                                                    required
                                                />
                                            </div>
                                        </div>
                                    )}
                                    {role === 'admin' && (
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-amber-500">Admin Secret Key</label>
                                            <Input
                                                type="password"
                                                placeholder="Enter admin secret key"
                                                value={formData.adminSecret || ''}
                                                onChange={(e) => setFormData({ ...formData, adminSecret: e.target.value })}
                                                className="border-amber-500/50 focus:border-amber-500 focus:ring-amber-500/20"
                                                required
                                            />
                                        </div>
                                    )}
                                </>
                            )}

                            <div className="space-y-2">
                                <label className={`text-sm font-medium ${role === "medical" ? "text-red-300" : ""
                                    }`}>
                                    Email Address
                                </label>
                                <Input
                                    type="email"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className={
                                        role === "medical"
                                            ? "border-red-900/40 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-red-600 focus:ring-red-600/20"
                                            : ""
                                    }
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className={`text-sm font-medium ${role === "medical" ? "text-red-300" : ""
                                    }`}>
                                    Password
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={(e) =>
                                            setFormData({ ...formData, password: e.target.value })
                                        }
                                        className={
                                            role === "medical"
                                                ? "border-red-900/40 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-red-600 focus:ring-red-600/20"
                                                : ""
                                        }
                                        required
                                    />
                                    <button
                                        type="button"
                                        className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${role === "medical"
                                            ? "text-red-500 hover:text-red-400"
                                            : "text-muted-foreground hover:text-foreground"
                                            }`}
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {!isLogin && (
                                <div className="space-y-2">
                                    <label className={`text-sm font-medium ${role === "medical" ? "text-red-300" : ""
                                        }`}>
                                        Confirm Password
                                    </label>
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                confirmPassword: e.target.value,
                                            })
                                        }
                                        className={
                                            role === "medical"
                                                ? "border-red-900/40 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-red-600 focus:ring-red-600/20"
                                                : ""
                                        }
                                        required
                                    />
                                </div>
                            )}

                            {role === "medical" && (
                                <div className="bg-red-950/30 p-3 rounded-lg border border-red-900/40 mt-4">
                                    <div className="flex gap-2 text-xs text-red-300">
                                        <Activity className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                        <p>
                                            Secure access to patient health records and test management systems
                                        </p>
                                    </div>
                                </div>
                            )}

                            <Button
                                type="submit"
                                variant={role === "admin" ? "gold" : role === "medical" ? "default" : "default"}
                                className={`w-full transition-all ${role === "medical"
                                    ? "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg shadow-red-900/50"
                                    : ""
                                    }`}
                                size="lg"
                                disabled={isLoading}
                            >
                                {isLoading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
                            </Button>
                        </form>

                        <div className="mt-6 text-center">
                            {role !== 'admin' && role !== 'medical' && (
                                <button
                                    type="button"
                                    className={`text-sm transition-colors ${role === "medical"
                                        ? "text-red-400 hover:text-red-300"
                                        : "text-muted-foreground hover:text-primary"
                                        }`}
                                    onClick={() => setIsLogin(!isLogin)}
                                >
                                    {isLogin
                                        ? "Don't have an account? Sign up"
                                        : "Already have an account? Sign in"}
                                </button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {
                    role === "medical" && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="mt-6 grid grid-cols-3 gap-3"
                        >
                            <div className="bg-slate-800/50 backdrop-blur p-3 rounded-lg border border-red-900/40 text-center hover:border-red-700/60 transition-colors">
                                <Stethoscope className="w-5 h-5 text-red-500 mx-auto mb-1" />
                                <p className="text-xs font-medium text-red-300">Health Tests</p>
                            </div>
                            <div className="bg-slate-800/50 backdrop-blur p-3 rounded-lg border border-red-900/40 text-center hover:border-red-700/60 transition-colors">
                                <Droplet className="w-5 h-5 text-red-600 mx-auto mb-1" />
                                <p className="text-xs font-medium text-red-300">Surveillance</p>
                            </div>
                            <div className="bg-slate-800/50 backdrop-blur p-3 rounded-lg border border-red-900/40 text-center hover:border-red-700/60 transition-colors">
                                <Activity className="w-5 h-5 text-red-500 mx-auto mb-1" />
                                <p className="text-xs font-medium text-red-300">Monitoring</p>
                            </div>
                        </motion.div>
                    )
                }

                <p className={`text-center mt-6 text-xs transition-colors ${role === "medical" ? "text-red-400/70" : "text-muted-foreground"
                    }`}>
                    By continuing, you agree to our Terms of Service and Privacy Policy
                </p>
            </motion.div >
        </div >
    );
};

export default LoginPage;
