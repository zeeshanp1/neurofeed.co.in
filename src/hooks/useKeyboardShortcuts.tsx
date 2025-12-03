import { useEffect } from 'react';

export const useKeyboardShortcuts = (handlers: {
    onEscape?: () => void;
    onArrowUp?: () => void;
    onArrowDown?: () => void;
    onArrowLeft?: () => void;
    onArrowRight?: () => void;
    onSpace?: () => void;
}) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'Escape':
                    handlers.onEscape?.();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    handlers.onArrowUp?.();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    handlers.onArrowDown?.();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    handlers.onArrowLeft?.();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    handlers.onArrowRight?.();
                    break;
                case ' ':
                    if (handlers.onSpace) {
                        e.preventDefault();
                        handlers.onSpace();
                    }
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handlers]);
};
