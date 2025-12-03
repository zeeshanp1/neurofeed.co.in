import React from 'react';
import { motion } from 'framer-motion';
import { SoundEffects } from '../lib/sounds';
import { createBookmarkParticles } from './ParticleEffects';
import { showToast } from './Toast';

export const BookmarkButton = ({
    isBookmarked,
    onClick
}: {
    isBookmarked: boolean;
    onClick: () => void;
}) => {
    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();

        // Create particle effect at button position
        const rect = e.currentTarget.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        createBookmarkParticles(x, y);

        // Play sound and show toast
        if (isBookmarked) {
            SoundEffects.playClick();
            showToast('Bookmark removed', 'info');
        } else {
            SoundEffects.playSuccess();
            showToast('Article bookmarked! ✨', 'success');
        }

        onClick();
    };

    return (
        <motion.button
            onClick={handleClick}
            className="bookmark-btn"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            style={{
                background: isBookmarked ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                border: `1px solid ${isBookmarked ? '#10B981' : 'var(--color-border)'}`,
                color: isBookmarked ? '#10B981' : 'var(--color-text-secondary)',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
            }}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
        >
            <motion.svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={isBookmarked ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={isBookmarked ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.3 }}
            >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </motion.svg>
        </motion.button>
    );
};
