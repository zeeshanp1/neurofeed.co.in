import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SoundEffects } from '../lib/sounds';

interface QuickAction {
    icon: string;
    label: string;
    action: () => void;
    color: string;
}

export const QuickActionsMenu = ({
    onScrollToTop,
    onToggleTheme,
    bookmarkCount
}: {
    onScrollToTop: () => void;
    onToggleTheme: () => void;
    bookmarkCount: number;
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const actions: QuickAction[] = [
        {
            icon: '↑',
            label: 'Scroll to Top',
            action: () => {
                SoundEffects.playClick();
                onScrollToTop();
                setIsOpen(false);
            },
            color: '#3B82F6'
        },
        {
            icon: '🔖',
            label: `Bookmarks (${bookmarkCount})`,
            action: () => {
                SoundEffects.playClick();
                window.location.hash = '#bookmarks';
                setIsOpen(false);
            },
            color: '#10B981'
        },
        {
            icon: '🎨',
            label: 'Toggle Theme',
            action: () => {
                SoundEffects.playClick();
                onToggleTheme();
                setIsOpen(false);
            },
            color: '#F59E0B'
        },
        {
            icon: '⌨️',
            label: 'Keyboard Shortcuts',
            action: () => {
                SoundEffects.playClick();
                alert('Keyboard Shortcuts:\\n\\n↑↓ - Navigate articles\\nESC - Close viewer\\nClick me for more!');
                setIsOpen(false);
            },
            color: '#8B5CF6'
        }
    ];

    return (
        <>
            <motion.button
                onClick={() => {
                    SoundEffects.playClick();
                    setIsOpen(!isOpen);
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                style={{
                    position: 'fixed',
                    bottom: '30px',
                    right: '30px',
                    zIndex: 99998,
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    color: 'white',
                    fontSize: '24px',
                    cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease'
                }}
            >
                <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3 }}
                >
                    +
                </motion.span>
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.2 }}
                        style={{
                            position: 'fixed',
                            bottom: '100px',
                            right: '30px',
                            zIndex: 99997,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                            minWidth: '200px'
                        }}
                    >
                        {actions.map((action, index) => (
                            <motion.button
                                key={index}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ delay: index * 0.05 }}
                                whileHover={{ scale: 1.05, x: -5 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={action.action}
                                style={{
                                    background: `linear-gradient(135deg, ${action.color}, ${action.color}dd)`,
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '12px',
                                    padding: '12px 16px',
                                    color: 'white',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                                    backdropFilter: 'blur(10px)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <span style={{ fontSize: '18px' }}>{action.icon}</span>
                                <span style={{ flex: 1, textAlign: 'left' }}>{action.label}</span>
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
