import React from 'react';
import { motion } from 'framer-motion';

export const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
    React.useEffect(() => {
        const timer = setTimeout(() => {
            onComplete();
        }, 3000); // 3 seconds
        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                backgroundColor: '#000000',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 999999,
                overflow: 'hidden',
            }}
        >
            {/* Cosmic Background */}
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'radial-gradient(circle at 50% 50%, #1a2c38 0%, #05080a 100%)',
                    opacity: 1,
                }}
            />

            {/* Stars/Grain effect */}
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E")`,
                    opacity: 0.4,
                    mixBlendMode: 'overlay',
                }}
            />

            {/* Central Planet/Glow Effect (Inspired by Comet) */}
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                style={{
                    position: 'absolute',
                    width: '60vw',
                    height: '60vw',
                    maxWidth: '600px',
                    maxHeight: '600px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 30% 30%, rgba(77, 212, 198, 0.1) 0%, transparent 60%)',
                    filter: 'blur(40px)',
                    zIndex: 0,
                }}
            />

            {/* Logo Container */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 0.2 }}
                style={{
                    zIndex: 2,
                    textAlign: 'center',
                    padding: '0 20px',
                    maxWidth: '100%',
                }}
            >
                <img
                    src="/favicon.png"
                    alt="NeuroFeed Logo"
                    style={{
                        width: 'clamp(60px, 15vw, 100px)',
                        height: 'auto',
                        marginBottom: '20px',
                        filter: 'drop-shadow(0 0 20px rgba(77, 212, 198, 0.4))'
                    }}
                />
                <h1
                    style={{
                        fontFamily: "'Cinzel Decorative', serif",
                        fontSize: 'clamp(2rem, 8vw, 4rem)',
                        color: '#E6EDF3',
                        marginBottom: '10px',
                        letterSpacing: 'clamp(2px, 0.5vw, 4px)',
                        textShadow: '0 0 30px rgba(77, 212, 198, 0.3)',
                        lineHeight: '1.2',
                    }}
                >
                    NeuroFeed
                </h1>
                <p
                    style={{
                        fontFamily: "'Courier New', monospace",
                        fontSize: 'clamp(0.7rem, 2.5vw, 1rem)',
                        color: '#8B949E',
                        letterSpacing: 'clamp(2px, 1vw, 6px)',
                        textTransform: 'uppercase',
                        opacity: 0.8,
                    }}
                >
                    Welcome to the Future
                </p>
            </motion.div>

            {/* Founder Credit - Bottom Left */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.8 }}
                style={{
                    position: 'absolute',
                    bottom: 'clamp(20px, 5vw, 40px)',
                    left: 'clamp(20px, 5vw, 40px)',
                    textAlign: 'left',
                    zIndex: 2,
                }}
            >
                <p
                    style={{
                        color: '#4dd4c6',
                        fontSize: 'clamp(0.65rem, 2vw, 0.75rem)',
                        fontFamily: "'Courier New', monospace",
                        letterSpacing: 'clamp(1px, 0.5vw, 2px)',
                        textTransform: 'uppercase',
                        marginBottom: '4px',
                    }}
                >
                    Founder
                </p>
                <p
                    style={{
                        color: '#E6EDF3',
                        fontSize: 'clamp(0.85rem, 2.5vw, 1rem)',
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: '500',
                        letterSpacing: 'clamp(0.5px, 0.3vw, 1px)',
                    }}
                >
                    Zeeshan Patel
                </p>
            </motion.div>
        </motion.div>
    );
};
