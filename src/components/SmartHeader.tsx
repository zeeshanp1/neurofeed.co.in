import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export const useSmartHeader = () => {
    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY < 50) {
                setIsVisible(true);
            } else if (currentScrollY > lastScrollY) {
                // Scrolling down
                setIsVisible(false);
            } else {
                // Scrolling up
                setIsVisible(true);
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    return { isVisible };
};

export const SmartHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isVisible } = useSmartHeader();

    return (
        <motion.div
            initial={{ y: 0 }}
            animate={{ y: isVisible ? 0 : -100 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            style={{
                position: 'sticky',
                top: 0,
                zIndex: 10,
                width: '100%'
            }}
        >
            {children}
        </motion.div>
    );
};
