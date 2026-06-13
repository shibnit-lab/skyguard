import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Home, AlertTriangle } from "lucide-react";

const NotFound = () => {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    }, [location.pathname]);

    return (
        <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden px-4">
            <div className="absolute inset-0 bg-grid-pattern opacity-20" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 text-center max-w-md"
            >
                <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="w-24 h-24 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6"
                >
                    <AlertTriangle className="w-12 h-12 text-destructive" />
                </motion.div>

                <h1 className="text-6xl font-bold mb-4 text-gradient-primary">404</h1>
                <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
                <p className="text-muted-foreground mb-8">
                    The page you're looking for doesn't exist or has been moved. Please
                    check the URL or return to the home page.
                </p>

                <Button variant="gold" size="lg" onClick={() => navigate("/")}>
                    <Home className="w-4 h-4 mr-2" />
                    Return Home
                </Button>
            </motion.div>
        </div>
    );
};

export default NotFound;
