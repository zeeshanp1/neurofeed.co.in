import React, { useState } from 'react';
import { updateUserProfile } from '../lib/auth';
import { SoundEffects } from '../lib/sounds';

export const ProfileSetup = ({ user, onComplete }: { user: any, onComplete: () => void }) => {
    const [displayName, setDisplayName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!displayName.trim()) {
            setError('Display name is required');
            SoundEffects.playError();
            return;
        }

        setError('');
        setLoading(true);

        try {
            await updateUserProfile(displayName.trim(), phoneNumber.trim() || undefined);
            SoundEffects.playSuccess();
            onComplete();
        } catch (err: any) {
            setError(err.message || 'Failed to update profile');
            SoundEffects.playError();
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        SoundEffects.playClick();
        // Update profile with just email username as display name
        updateUserProfile(user.email?.split('@')[0] || 'User', undefined)
            .then(() => {
                SoundEffects.playSuccess();
                onComplete();
            })
            .catch(console.error);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: '#0D1117',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            overflow: 'auto'
        }}>
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
                `,
                backgroundSize: '50px 50px',
                opacity: 0.3,
                pointerEvents: 'none'
            }} />

            <div style={{
                maxWidth: '500px',
                width: '100%',
                position: 'relative',
                zIndex: 1
            }}>
                <div style={{
                    textAlign: 'center',
                    marginBottom: '30px'
                }}>
                    <h1 style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '2.5rem',
                        color: '#E6EDF3',
                        marginBottom: '10px',
                        letterSpacing: '1px'
                    }}>
                        Complete Your Profile
                    </h1>
                    <p style={{
                        fontFamily: "'Georgia', serif",
                        fontStyle: 'italic',
                        fontSize: '1rem',
                        color: '#8B949E'
                    }}>
                        Tell us a bit about yourself
                    </p>
                </div>

                <div style={{
                    backgroundColor: 'rgba(22, 27, 34, 0.9)',
                    border: '2px solid #30363D',
                    borderRadius: '8px',
                    padding: '40px',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
                }}>
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{
                                display: 'block',
                                fontFamily: "'Courier New', monospace",
                                fontSize: '0.75rem',
                                color: '#8B949E',
                                marginBottom: '8px',
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}>
                                Display Name <span style={{ color: '#F85149' }}>*</span>
                            </label>
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                onClick={() => SoundEffects.playClick()}
                                placeholder="How should we call you?"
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
                                    transition: 'border-color 0.2s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#58A6FF'}
                                onBlur={(e) => e.target.style.borderColor = '#30363D'}
                            />
                        </div>

                        <div style={{ marginBottom: '25px' }}>
                            <label style={{
                                display: 'block',
                                fontFamily: "'Courier New', monospace",
                                fontSize: '0.75rem',
                                color: '#8B949E',
                                marginBottom: '8px',
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}>
                                Phone Number <span style={{ color: '#8B949E', fontSize: '0.7rem' }}>(Optional)</span>
                            </label>
                            <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                onClick={() => SoundEffects.playClick()}
                                placeholder="+1 234 567 8900"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    backgroundColor: '#0D1117',
                                    border: '2px solid #30363D',
                                    borderRadius: '4px',
                                    color: '#E6EDF3',
                                    fontSize: '1rem',
                                    fontFamily: "'Georgia', serif",
                                    transition: 'border-color 0.2s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#58A6FF'}
                                onBlur={(e) => e.target.style.borderColor = '#30363D'}
                            />
                        </div>

                        {error && (
                            <div style={{
                                backgroundColor: 'rgba(248, 81, 73, 0.1)',
                                border: '2px solid #F85149',
                                borderRadius: '4px',
                                padding: '12px',
                                marginBottom: '20px',
                                color: '#F85149',
                                fontSize: '0.9rem',
                                fontFamily: "'Courier New', monospace"
                            }}>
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
                                boxShadow: loading ? 'none' : '0 4px 12px rgba(35, 134, 54, 0.3)',
                                marginBottom: '15px'
                            }}
                            onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = '#2EA043')}
                            onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = '#238636')}
                        >
                            {loading ? 'SAVING...' : 'CONTINUE TO NEUROFEED'}
                        </button>

                        <button
                            type="button"
                            onClick={handleSkip}
                            disabled={loading}
                            style={{
                                width: '100%',
                                padding: '12px',
                                backgroundColor: 'transparent',
                                color: '#8B949E',
                                border: '1px solid #30363D',
                                borderRadius: '4px',
                                fontSize: '0.9rem',
                                fontWeight: '600',
                                fontFamily: "'Courier New', monospace",
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => !loading && (e.currentTarget.style.borderColor = '#58A6FF', e.currentTarget.style.color = '#58A6FF')}
                            onMouseOut={(e) => !loading && (e.currentTarget.style.borderColor = '#30363D', e.currentTarget.style.color = '#8B949E')}
                        >
                            Skip for now
                        </button>
                    </form>
                </div>

                <div style={{
                    textAlign: 'center',
                    marginTop: '20px',
                    color: '#6B7280',
                    fontSize: '0.75rem',
                    fontFamily: "'Courier New', monospace",
                    letterSpacing: '1px'
                }}>
                    You can update your profile anytime from settings
                </div>
            </div>
        </div>
    );
};
