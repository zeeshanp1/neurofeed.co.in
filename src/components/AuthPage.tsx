import React, { useState } from 'react';
import { signUp, signIn } from '../lib/auth';
import { SoundEffects } from '../lib/sounds';
import { SplashScreen } from './SplashScreen';

type AuthMode = 'signin' | 'signup';

export const AuthPage = ({ onAuthSuccess }: { onAuthSuccess: () => void }) => {
    const [mode, setMode] = useState<AuthMode>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showSplash, setShowSplash] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            if (mode === 'signup') {
                await signUp(email, password);
                SoundEffects.playSuccess();
                // Show splash animation after a successful sign‑up
                setShowSplash(true);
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
        setSuccess('');
    };

    // If splash flag is set, render the splash screen
    if (showSplash) {
        return <SplashScreen onComplete={onAuthSuccess} />;
    }

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: '#0D1117',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                overflow: 'auto',
            }}
        >
            {/* Background grid */}
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
                    backgroundSize: '50px 50px',
                    opacity: 0.3,
                    pointerEvents: 'none',
                }}
            />

            <div style={{ maxWidth: '500px', width: '100%', position: 'relative', zIndex: 1 }}>
                {/* Header */}
                <div
                    style={{
                        textAlign: 'center',
                        marginBottom: '40px',
                        borderBottom: '3px double #E6EDF3',
                        paddingBottom: '20px',
                    }}
                >
                    <h1
                        style={{
                            fontFamily: "'Cinzel Decorative', serif",
                            fontSize: '3rem',
                            color: '#E6EDF3',
                            marginBottom: '10px',
                            letterSpacing: '2px',
                            textTransform: 'uppercase',
                        }}
                    >
                        NeuroFeed
                    </h1>
                    <p
                        style={{
                            fontFamily: "'Courier New', monospace",
                            fontSize: '0.8rem',
                            color: '#8B949E',
                            letterSpacing: '3px',
                            textTransform: 'uppercase',
                        }}
                    >
                        Est. 2025 • Digital Intelligence Platform
                    </p>
                </div>

                {/* Form container */}
                <div
                    style={{
                        backgroundColor: 'rgba(22, 27, 34, 0.9)',
                        border: '2px solid #30363D',
                        borderRadius: '8px',
                        padding: '40px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                    }}
                >
                    <h2
                        style={{
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '1.8rem',
                            color: '#E6EDF3',
                            marginBottom: '10px',
                            textAlign: 'center',
                            borderBottom: '1px solid #30363D',
                            paddingBottom: '15px',
                        }}
                    >
                        {mode === 'signin' ? 'MEMBER LOGIN' : 'NEW SUBSCRIPTION'}
                    </h2>
                    <p
                        style={{
                            fontFamily: "'Georgia', serif",
                            fontStyle: 'italic',
                            fontSize: '0.95rem',
                            color: '#8B949E',
                            textAlign: 'center',
                            marginBottom: '30px',
                        }}
                    >
                        {mode === 'signin'
                            ? 'Access your personalized news feed'
                            : 'Join the future of intelligent news curation'}
                    </p>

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

                        {/* Success message */}
                        {success && (
                            <div
                                style={{
                                    backgroundColor: 'rgba(46,160,67,0.1)',
                                    border: '2px solid #2EA043',
                                    borderRadius: '4px',
                                    padding: '12px',
                                    marginBottom: '20px',
                                    color: '#2EA043',
                                    fontSize: '0.9rem',
                                    fontFamily: "'Courier New', monospace",
                                }}
                            >
                                ✓ {success}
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
                            {loading ? 'PROCESSING...' : mode === 'signin' ? 'SIGN IN' : 'SUBSCRIBE'}
                        </button>
                    </form>

                    {/* Switch mode link */}
                    <div
                        style={{
                            marginTop: '25px',
                            paddingTop: '25px',
                            borderTop: '1px solid #30363D',
                            textAlign: 'center',
                        }}
                    >
                        <p
                            style={{
                                color: '#8B949E',
                                fontSize: '0.9rem',
                                marginBottom: '10px',
                                fontFamily: "'Georgia', serif",
                                fontStyle: 'italic',
                            }}
                        >
                            {mode === 'signin' ? "Don't have an account?" : 'Already subscribed?'}
                        </p>
                        <button
                            onClick={switchMode}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#58A6FF',
                                fontSize: '0.95rem',
                                fontWeight: '600',
                                fontFamily: "'Courier New', monospace",
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                cursor: 'pointer',
                                textDecoration: 'underline',
                                transition: 'color 0.2s',
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.color = '#79C0FF')}
                            onMouseOut={(e) => (e.currentTarget.style.color = '#58A6FF')}
                        >
                            {mode === 'signin' ? '→ Create Account' : '← Back to Login'}
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div
                    style={{
                        textAlign: 'center',
                        marginTop: '30px',
                        color: '#6B7280',
                        fontSize: '0.75rem',
                        fontFamily: "'Courier New', monospace",
                        letterSpacing: '2px',
                    }}
                >
                    "THE TRUTH IS DIGITAL" • NEUROFEED © 2025
                </div>
            </div>
        </div>
    );
};
