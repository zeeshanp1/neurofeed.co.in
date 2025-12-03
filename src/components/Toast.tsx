import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SoundEffects } from '../lib/sounds';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

let toastId = 0;
const toastListeners: ((toast: Toast) => void)[] = [];

export const showToast = (message: string, type: ToastType = 'success') => {
    const toast: Toast = {
        id: `toast-${toastId++}`,
        message,
        type
    };

    if (type === 'success') {
        SoundEffects.playSuccess();
    } else if (type === 'error') {
        SoundEffects.playError();
    } else {
        SoundEffects.playClick();
    }

    toastListeners.forEach(listener => listener(toast));

    return toast.id;
};

export const ToastContainer = () => {
    const [toasts, setToasts] = React.useState<Toast[]>([]);

    useEffect(() => {
        const listener = (toast: Toast) => {
            setToasts(prev => [...prev, toast]);

            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== toast.id));
            }, 3000);
        };

        toastListeners.push(listener);

        return () => {
            const index = toastListeners.indexOf(listener);
            if (index > -1) toastListeners.splice(index, 1);
        };
    }, []);

    return (
        <div style={{
            position: 'fixed',
            top: '80px',
            right: '20px',
            zIndex: 999999,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            pointerEvents: 'none'
        }}>
            <AnimatePresence>
                {toasts.map(toast => (
                    <motion.div
                        key={toast.id}
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 100, scale: 0.95 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        style={{
                            background: toast.type === 'success'
                                ? 'linear-gradient(135deg, #10B981, #059669)'
                                : toast.type === 'error'
                                    ? 'linear-gradient(135deg, #EF4444, #DC2626)'
                                    : 'linear-gradient(135deg, #3B82F6, #2563EB)',
                            color: 'white',
                            padding: '12px 20px',
                            borderRadius: '12px',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                            backdropFilter: 'blur(10px)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            minWidth: '250px',
                            maxWidth: '400px',
                            border: '1px solid rgba(255,255,255,0.2)'
                        }}
                    >
                        <span style={{ fontSize: '20px' }}>
                            {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
                        </span>
                        <span style={{
                            fontSize: '14px',
                            fontWeight: '500',
                            flex: 1
                        }}>
                            {toast.message}
                        </span>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};
