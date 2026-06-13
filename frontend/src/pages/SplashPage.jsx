import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import logoIcon from "@/assets/logo-icon.png";
import RadarAnimation from "@/components/RadarAnimation";

const SplashPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute inset-0 bg-grid-pattern opacity-20" />
            <RadarAnimation />

            {/* Content */}
            <div className="relative z-10 text-center px-6">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="mb-8"
                >
                    <img
                        src={logoIcon}
                        alt="Aviation Surveillance Logo"
                        className="w-48 h-auto object-contain md:w-64 mx-auto"
                    />
                </motion.div>

                <motion.h1
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="text-3xl md:text-5xl font-bold mb-4"
                >
                    Aircraft Workforce
                    <br />
                    <span className="text-gradient-gold">Surveillance System</span>
                </motion.h1>

                <motion.p
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-10"
                >
                    Ensuring Safety, Discipline, and Drug-Free Aviation Operations
                </motion.p>

                <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.7 }}
                >
                    <Button
                        variant="gold"
                        size="xl"
                        onClick={() => navigate("/login")}
                        className="group"
                    >
                        Enter System
                        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </Button>
                </motion.div>

                {/* Decorative elements */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1, duration: 1 }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2"
                >
                    <p className="text-xs text-muted-foreground/50 tracking-widest uppercase">
                        Secure • Confidential • Compliant
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default SplashPage;
