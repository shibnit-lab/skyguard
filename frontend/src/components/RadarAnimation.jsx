import { motion } from "framer-motion";
import { Plane, Shield, Radio } from "lucide-react";

const RadarAnimation = () => {
    return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
            {/* Radar circles */}
            {[1, 2, 3, 4].map((i) => (
                <motion.div
                    key={i}
                    className="absolute rounded-full border border-primary/20"
                    initial={{ width: 100, height: 100, opacity: 0.8 }}
                    animate={{
                        width: [100 + i * 150, 100 + i * 150 + 400],
                        height: [100 + i * 150, 100 + i * 150 + 400],
                        opacity: [0.4, 0],
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        delay: i * 1,
                        ease: "linear",
                    }}
                />
            ))}

            {/* Radar sweep */}
            <motion.div
                className="absolute w-64 h-64"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
                <div
                    className="absolute top-1/2 left-1/2 w-1/2 h-0.5 origin-left"
                    style={{
                        background: "linear-gradient(90deg, hsl(217 91% 60% / 0.8), transparent)",
                    }}
                />
            </motion.div>

            {/* Center dot */}
            <motion.div
                className="absolute w-4 h-4 rounded-full bg-primary shadow-glow"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
            />

            {/* Floating icons */}
            <motion.div
                className="absolute top-1/4 left-1/4"
                animate={{ y: [-10, 10, -10], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
            >
                <Plane className="w-6 h-6 text-primary/40" />
            </motion.div>

            <motion.div
                className="absolute bottom-1/3 right-1/4"
                animate={{ y: [10, -10, 10], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 5, repeat: Infinity }}
            >
                <Shield className="w-5 h-5 text-accent/40" />
            </motion.div>

            <motion.div
                className="absolute top-1/3 right-1/3"
                animate={{ y: [-5, 15, -5], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 6, repeat: Infinity }}
            >
                <Radio className="w-4 h-4 text-primary/30" />
            </motion.div>
        </div>
    );
};

export default RadarAnimation;
