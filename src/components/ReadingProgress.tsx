import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export const ReadingProgress = () => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const updateProgress = () => {
            const scrollContainer = document.querySelector('.article-viewer-container');
            if (!scrollContainer) return;

            const scrollTop = scrollContainer.scrollTop;
            const scrollHeight = scrollContainer.scrollHeight - scrollContainer.clientHeight;
            const percentage = (scrollTop / scrollHeight) * 100;
            setProgress(Math.min(100, Math.max(0, percentage)));
        };

        const scrollContainer = document.querySelector('.article-viewer-container');
        scrollContainer?.addEventListener('scroll', updateProgress);
        return () => scrollContainer?.removeEventListener('scroll', updateProgress);
    }, []);

    return (
        <motion.div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                height: '3px',
                background: 'linear-gradient(90deg, #10B981, #2563EB)',
                zIndex: 9999,
                transformOrigin: 'left',
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progress / 100 }}
            transition={{ duration: 0.1 }}
            className="reading-progress-bar"
        />
    );
};

export const EstimatedReadTime = ({ content }: { content: string }) => {
    const words = content.split(/\s+/).length;
    const readingTime = Math.ceil(words / 200); // Average reading speed: 200 words/min

    return (
        <span style={{
            fontSize: '0.85rem',
            color: '#8B949E',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
        }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
            </svg>
            {readingTime} min read
        </span>
    );
};
