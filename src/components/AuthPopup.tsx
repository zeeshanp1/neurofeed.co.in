import React, { useState } from 'react';
import { signUp, signIn } from '../lib/auth';
import { SoundEffects } from '../lib/sounds';
import { motion, AnimatePresence } from 'framer-motion';

type AuthMode = 'signin' | 'signup';

interface AuthPopupProps {
    onClose: () => void;
    onAuthSuccess: () => void;
}

export const AuthPopup = ({ onClose, onAuthSuccess }: AuthPopupProps) => {
    const [mode, setMode] = useState<AuthMode>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (mode === 'signup') {
                await signUp(email, password);
                SoundEffects.playSuccess();
                onAuthSuccess();
            } else {
                await signIn(email, password);
                SoundEffects.playSuccess();
                onAuthSuccess();
            }
        } catch (err: any) {
            const msg = err.message || 'Authentication failed';
            setError(msg);
            SoundEffects.playError();
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        SoundEffects.playClick();
        setMode(mode === 'signin' ? 'signup' : 'signin');
        setError('');
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.85)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px',
                    zIndex: 100000,
                    backdropFilter: 'blur(10px)',
                }}
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    transition={{ type: 'spring', duration: 0.5 }}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        maxWidth: '500px',
                        width: '100%',
                        position: 'relative',
                        backgroundColor: 'rgba(22, 27, 34, 0.98)',
                        border: '2px solid #30363D',
                        borderRadius: '12px',
                        padding: '40px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
                    }}
                >
                    {/* Close button */}
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute',
                            top: '15px',
                            right: '15px',
                            background: 'none',
                            border: 'none',
                            color: '#8B949E',
                            fontSize: '28px',
                            cursor: 'pointer',
                            lineHeight: '1',
                            transition: 'color 0.2s',
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.color = '#E6EDF3')}
                        onMouseOut={(e) => (e.currentTarget.style.color = '#8B949E')}
                    >
                        ×
                    </button>

                    {/* Header */}
                    <div
                        style={{
                            textAlign: 'center',
                            marginBottom: '30px',
                        }}
                    >
                        <h2
                            style={{
                                fontFamily: "'Cinzel Decorative', serif",
                                fontSize: '2.2rem',
                                color: '#E6EDF3',
                                marginBottom: '10px',
                                letterSpacing: '2px',
                            }}
                        >
                            NeuroFeed
                        </h2>
                        <p
                            style={{
                                fontFamily: "'Georgia', serif",
                                fontStyle: 'italic',
                                fontSize: '0.95rem',
                                color: '#8B949E',
                                marginBottom: '10px',
                            }}
                        >
                            {mode === 'signin'
                                ? 'Sign in to save your preferences and continue'
                                : 'Create an account to personalize your experience'}
                        </p>
                    </div>

                    {/* Tab switcher */}
                    <div
                        style={{
                            display: 'flex',
                            gap: '10px',
                            marginBottom: '25px',
                            borderBottom: '2px solid #30363D',
                        }}
                    >
                        <button
                            onClick={() => {
                                SoundEffects.playClick();
                                setMode('signin');
                                setError('');
                            }}
                            style={{
                                flex: 1,
                                padding: '12px',
                                background: 'none',
                                border: 'none',
                                borderBottom: mode === 'signin' ? '3px solid #58A6FF' : '3px solid transparent',
                                color: mode === 'signin' ? '#58A6FF' : '#8B949E',
                                fontSize: '1rem',
                                fontWeight: '600',
                                fontFamily: "'Poppins', sans-serif",
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                            }}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => {
                                SoundEffects.playClick();
                                setMode('signup');
                                setError('');
                            }}
                            style={{
                                flex: 1,
                                padding: '12px',
                                background: 'none',
                                border: 'none',
                                borderBottom: mode === 'signup' ? '3px solid #58A6FF' : '3px solid transparent',
                                color: mode === 'signup' ? '#58A6FF' : '#8B949E',
                                fontSize: '1rem',
                                fontWeight: '600',
                                fontFamily: "'Poppins', sans-serif",
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                            }}
                        >
                            Sign Up
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Email */}
                        <div style={{ marginBottom: '20px' }}>
                            <label
                                style={{
                                    display: 'block',
                                    fontFamily: "'Courier New', monospace",
                                    fontSize: '0.75rem',
                                    color: '#8B949E',
                                    marginBottom: '8px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                }}
                            >
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onClick={() => SoundEffects.playClick()}
                                required
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    backgroundColor: '#0D1117',
                                    border: '2px solid #30363D',
                                    borderRadius: '4px',
                                    color: '#E6EDF3',
                                    fontSize: '1rem',
                                    fontFamily: "'Georgia', serif",
                                    transition: 'border-color 0.2s',
                                }}
                                onFocus={(e) => (e.target.style.borderColor = '#58A6FF')}
                                onBlur={(e) => (e.target.style.borderColor = '#30363D')}
                            />
                        </div>

                        {/* Password */}
                        <div style={{ marginBottom: '25px' }}>
                            <label
                                style={{
                                    display: 'block',
                                    fontFamily: "'Courier New', monospace",
                                    fontSize: '0.75rem',
                                    color: '#8B949E',
                                    marginBottom: '8px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                }}
                            >
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onClick={() => SoundEffects.playClick()}
                                required
                                minLength={6}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    backgroundColor: '#0D1117',
                                    border: '2px solid #30363D',
                                    borderRadius: '4px',
                                    color: '#E6EDF3',
                                    fontSize: '1rem',
                                    fontFamily: "'Georgia', serif",
                                    transition: 'border-color 0.2s',
                                }}
                                onFocus={(e) => (e.target.style.borderColor = '#58A6FF')}
                                onBlur={(e) => (e.target.style.borderColor = '#30363D')}
                            />
                        </div>

                        {/* Error message */}
                        {error && (
                            <div
                                style={{
                                    backgroundColor: 'rgba(248,81,73,0.1)',
                                    border: '2px solid #F85149',
                                    borderRadius: '4px',
                                    padding: '12px',
                                    marginBottom: '20px',
                                    color: '#F85149',
                                    fontSize: '0.9rem',
                                    fontFamily: "'Courier New', monospace",
                                }}
                            >
                                ⚠ {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            onClick={() => SoundEffects.playClick()}
                            style={{
                                width: '100%',
                                padding: '14px',
                                backgroundColor: loading ? '#6B7280' : '#238636',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '1rem',
                                fontWeight: '700',
                                fontFamily: "'Poppins', sans-serif",
                                textTransform: 'uppercase',
                                letterSpacing: '2px',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s',
                                boxShadow: loading ? 'none' : '0 4px 12px rgba(35,134,54,0.3)',
                            }}
                            onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#2EA043')}
                            onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#238636')}
                        >
                            {loading ? 'PROCESSING...' : mode === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}
                        </button>
                    </form>

                    {/* Continue without account */}
                    <div
                        style={{
                            marginTop: '20px',
                            paddingTop: '20px',
                            borderTop: '1px solid #30363D',
                            textAlign: 'center',
                        }}
                    >
                        <button
                            onClick={onClose}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#8B949E',
                                fontSize: '0.9rem',
                                fontFamily: "'Georgia', serif",
                                cursor: 'pointer',
                                textDecoration: 'underline',
                                transition: 'color 0.2s',
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.color = '#E6EDF3')}
                            onMouseOut={(e) => (e.currentTarget.style.color = '#8B949E')}
                        >
                            Continue without account
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
