import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Plane, Shield, Users, CheckCircle, ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-aviation.jpg";

const HomePage = () => {
    const navigate = useNavigate();

    const features = [
        {
            icon: Shield,
            title: "Safety First",
            description: "Comprehensive surveillance ensuring drug and alcohol-free aviation personnel for maximum flight safety.",
        },
        {
            icon: Users,
            title: "Workforce Monitoring",
            description: "Systematic tracking and random testing of all aviation staff across multiple agencies.",
        },
        {
            icon: CheckCircle,
            title: "Regulatory Compliance",
            description: "Full adherence to aviation safety standards and international regulatory requirements.",
        },
    ];

    const teamMembers = ["Sravan Nath A V", "Sandhra B K", "Shibini T", "Sharafiya"];

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
                {/* Background Image */}
                <div className="absolute inset-0">
                    <img
                        src={heroImage}
                        alt="Aircraft surveillance"
                        className="w-full h-full object-cover opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
                    <div className="absolute inset-0 bg-grid-pattern opacity-30" />
                </div>

                {/* Content */}
                <div className="relative z-10 container mx-auto px-6 py-20 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="flex items-center justify-center gap-3 mb-6"
                    >
                        <Plane className="w-10 h-10 text-primary" />
                        <span className="text-sm font-medium tracking-widest uppercase text-primary">
                            Aviation Surveillance System
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                        className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
                    >
                        <span className="text-foreground">Aircraft Workforce</span>
                        <br />
                        <span className="text-gradient-gold">Surveillance System</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10"
                    >
                        Ensuring safety, discipline, and drug-free aviation operations through
                        comprehensive workforce monitoring and regulatory compliance.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <Button
                            variant="gold"
                            size="xl"
                            onClick={() => navigate("/splash")}
                            className="group"
                        >
                            Get Started
                            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                        </Button>
                        <Button variant="hero-outline" size="xl" onClick={() => navigate("/login")}>
                            Sign In
                        </Button>
                    </motion.div>
                </div>

                {/* Scroll indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2"
                >
                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2"
                    >
                        <motion.div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    </motion.div>
                </motion.div>
            </section>

            {/* About Section */}
            <section className="py-24 bg-secondary/30">
                <div className="container mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">About The System</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            A comprehensive surveillance platform designed to maintain the highest
                            standards of safety in aviation through systematic workforce monitoring.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-card border border-border rounded-2xl p-8 hover:border-primary/50 transition-all duration-300"
                            >
                                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                                    <feature.icon className="w-7 h-7 text-primary" />
                                </div>
                                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                                <p className="text-muted-foreground">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why It Matters Section */}
            <section className="py-24">
                <div className="container mx-auto px-6">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-3xl md:text-4xl font-bold mb-6">
                                Why Drug & Alcohol Surveillance{" "}
                                <span className="text-gradient-primary">Matters in Aviation</span>
                            </h2>
                            <p className="text-muted-foreground mb-6 leading-relaxed">
                                Aviation safety is paramount. A single lapse in judgment due to substance
                                impairment can result in catastrophic consequences. Our surveillance system
                                ensures that all aviation personnel maintain the highest standards of
                                sobriety and fitness for duty.
                            </p>
                            <ul className="space-y-4">
                                {[
                                    "Random testing prevents substance abuse among personnel",
                                    "Confidential handling of all test results",
                                    "Compliance with international aviation safety standards",
                                    "Protection of passengers, crew, and aircraft",
                                ].map((item, index) => (
                                    <motion.li
                                        key={index}
                                        initial={{ opacity: 0, x: -20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        className="flex items-center gap-3"
                                    >
                                        <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                                        <span>{item}</span>
                                    </motion.li>
                                ))}
                            </ul>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="bg-card border border-border rounded-2xl p-8"
                        >
                            <h3 className="text-2xl font-semibold mb-6 text-center">
                                Safety, Compliance & Trust
                            </h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="text-center p-4 bg-secondary/50 rounded-xl">
                                    <div className="text-3xl font-bold text-primary mb-1">100%</div>
                                    <div className="text-sm text-muted-foreground">Confidentiality</div>
                                </div>
                                <div className="text-center p-4 bg-secondary/50 rounded-xl">
                                    <div className="text-3xl font-bold text-accent mb-1">24/7</div>
                                    <div className="text-sm text-muted-foreground">Monitoring</div>
                                </div>
                                <div className="text-center p-4 bg-secondary/50 rounded-xl">
                                    <div className="text-3xl font-bold text-success mb-1">ISO</div>
                                    <div className="text-sm text-muted-foreground">Certified</div>
                                </div>
                                <div className="text-center p-4 bg-secondary/50 rounded-xl">
                                    <div className="text-3xl font-bold text-primary mb-1">DGCA</div>
                                    <div className="text-sm text-muted-foreground">Compliant</div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Team Credits Footer */}
            <footer className="py-12 border-t border-border bg-card/50">
                <div className="container mx-auto px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <p className="text-sm text-muted-foreground mb-4">Generated By</p>
                        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-6">
                            {teamMembers.map((member) => (
                                <span key={member} className="text-foreground font-medium">
                                    {member}
                                </span>
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Aircraft Workforce Surveillance System © {new Date().getFullYear()}
                        </p>
                    </motion.div>
                </div>
            </footer>
        </div>
    );
};

export default HomePage;
