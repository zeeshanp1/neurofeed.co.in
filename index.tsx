import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { fetchNews } from './src/lib/news';
import EnhancedSolarSystem from './src/components/EnhancedSolarSystem';
import { SplashScreen } from './src/components/SplashScreen';
import { ProfileSetup } from './src/components/ProfileSetup';
import { AuthPopup } from './src/components/AuthPopup';
import { getCurrentUser, onAuthStateChange, signOut, hasProfile } from './src/lib/auth';
import { SoundEffects } from './src/lib/sounds';
import { ReadingProgress, EstimatedReadTime } from './src/components/ReadingProgress';
import { ArticleGridSkeleton } from './src/components/LoadingSkeleton';
import { useBookmarks } from './src/hooks/useBookmarks';
import { useKeyboardShortcuts } from './src/hooks/useKeyboardShortcuts';
import { BookmarkButton } from './src/components/BookmarkButton';
import { ToastContainer, showToast } from './src/components/Toast';
import { QuickActionsMenu } from './src/components/QuickActionsMenu';
import { ParticleOverlay } from './src/components/ParticleEffects';
import { ChatWidget } from './src/components/ChatWidget';

const categories = ['All', 'AI', 'Tech', 'Funding', 'Startups'];
const ARTICLES_PER_PAGE = 50;

// --- TYPES ---
type Article = { id: number; type: 'article'; category: string; title: string; content: string; source: { name: string; url: string; }; groundingSources?: any[]; };
type Theme = 'light' | 'dark';
interface CacheEntry {
    articles: Article[];
    page: number;
    hasMore: boolean;
}


//--- HOOKS ---
function useAuth() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [profileComplete, setProfileComplete] = useState(false);

    useEffect(() => {
        // Check current user
        getCurrentUser().then(currentUser => {
            setUser(currentUser);

            if (currentUser) {
                // Check if user has completed profile using metadata
                setProfileComplete(hasProfile(currentUser));
            }

            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = onAuthStateChange((currentUser) => {
            setUser(currentUser);

            if (currentUser) {
                setProfileComplete(hasProfile(currentUser));
            } else {
                setProfileComplete(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    return { user, loading, signOut, hasProfile: profileComplete };
}
function useTheme() {
    const [theme, setTheme] = useState<Theme>(() => {
        const storedTheme = localStorage.getItem('neurofeed-theme');
        if (storedTheme === 'light' || storedTheme === 'dark') {
            return storedTheme;
        }
        // Default to light, but respect OS dark preference
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.remove('light-theme');
            root.classList.add('dark-theme');
        } else {
            root.classList.remove('dark-theme');
            root.classList.add('light-theme');
        }
        localStorage.setItem('neurofeed-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
    };

    return { theme, toggleTheme };
}


function useCardGlow() {
    const cardRef = useRef<HTMLElement>(null);
    useEffect(() => {
        const card = cardRef.current;
        if (!card) return;

        const handleMouseMove = (e: MouseEvent) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        };
        card.addEventListener('mousemove', handleMouseMove);
        return () => card.removeEventListener('mousemove', handleMouseMove);
    }, []);
    return cardRef;
}

// --- COMPONENTS ---

const ThemeToggle = ({ theme, toggleTheme }: { theme: Theme, toggleTheme: () => void }) => (
    <button onClick={toggleTheme} className="theme-toggle-btn" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
        {theme === 'light' ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
        ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
        )}
    </button>
);

const Header = ({ user, onSignOut, theme, toggleTheme }: { user: any, onSignOut?: () => void, theme?: Theme, toggleTheme?: () => void }) => (
    <header className="header">
        <div className="container">
            {/* Spacer for desktop to maintain centered logo */}
            <div className="header-spacer"></div>

            <div className="header-center">
                <svg
                    className="neurofeed-logo"
                    viewBox="0 0 420 70"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-labelledby="logo-title"
                >
                    <title id="logo-title">NeuroFeed</title>
                    <defs>
                        <pattern id="circuit-pattern" patternUnits="userSpaceOnUse" width="12" height="12">
                            <path d="M0 4 l4-4 M8 12 l4-4" stroke="#4dd4c6" strokeWidth="0.4" />
                            <path d="M-2 10 l4-4 M6 2 l4-4" stroke="#4dd4c6" strokeWidth="0.4" />
                            <circle cx="2" cy="2" r="0.6" fill="#4dd4c6" />
                            <circle cx="5" cy="9" r="0.6" fill="#4dd4c6" />
                            <circle cx="9" cy="5" r="0.6" fill="#4dd4c6" />
                        </pattern>
                    </defs>
                    <text textAnchor="middle" x="210" y="50" className="logo-text-base">
                        NeuroFeed
                    </text>
                    <text textAnchor="middle" x="210" y="50" className="logo-text-overlay">
                        NeuroFeed
                    </text>
                    <text textAnchor="middle" x="210" y="65" className="logo-founder-text">
                        founder = zeeshan patel
                    </text>
                    <g className="logo-decor">
                        <path d="M 52 35 Q 25 15 20 35 T 25 60" />
                        <path d="M 52 35 Q 35 65 25 60" />
                        <path d="M 35 25 C 20 25 20 45 32 48" />
                        <circle cx="52" cy="35" r="1.5" stroke="none" />
                        <circle cx="20" cy="35" r="1.2" stroke="none" />
                        <circle cx="25" cy="60" r="1.2" stroke="none" />
                        <circle cx="35" cy="25" r="1" stroke="none" />
                        <circle cx="32" cy="48" r="1" stroke="none" />
                        <path d="M 368 35 Q 395 15 400 35 T 395 60" />
                        <path d="M 368 35 Q 385 65 395 60" />
                        <path d="M 385 25 C 400 25 400 45 388 48" />
                        <circle cx="368" cy="35" r="1.5" stroke="none" />
                        <circle cx="400" cy="35" r="1.2" stroke="none" />
                        <circle cx="395" cy="60" r="1.2" stroke="none" />
                        <circle cx="385" cy="25" r="1" stroke="none" />
                        <circle cx="388" cy="48" r="1" stroke="none" />
                    </g>
                </svg>
            </div>
            <div className="header-actions" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
            }}>
                {/* Theme Toggle */}
                {theme && toggleTheme && (
                    <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
                )}

                {user && onSignOut && (
                    <>
                        {/* User Display Name */}
                        <div className="user-info" style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            marginRight: '5px'
                        }}>
                            <span style={{
                                color: '#E6EDF3',
                                fontSize: '0.95rem',
                                fontWeight: '600',
                                fontFamily: "'Poppins', sans-serif"
                            }}>
                                {user.user_metadata?.display_name || user.email?.split('@')[0] || 'User'}
                            </span>
                            <span style={{
                                color: '#8B949E',
                                fontSize: '0.75rem',
                                fontFamily: "'Courier New', monospace"
                            }}>
                                {user.email}
                            </span>
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={() => {
                                SoundEffects.playClick();
                                onSignOut();
                            }}
                            style={{
                                background: 'rgba(248, 81, 73, 0.1)',
                                border: '1px solid #F85149',
                                color: '#F85149',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontFamily: "'Courier New', monospace",
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(248, 81, 73, 0.2)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(248, 81, 73, 0.1)';
                            }}
                        >
                            Logout
                        </button>
                    </>
                )}
            </div>
        </div>
    </header>
);


const Hero = () => (
    <section className="hero">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }}>
            <h1 className="hero-title">Your Daily Pulse of Innovation.</h1>
            <p className="hero-tagline">Automatically curated AI, Tech, and Startup news, intelligently summarized for you.</p>
        </motion.div>
    </section>
);

const CategoryFilter = ({
    activeCategory,
    setActiveCategory,
    isLoading,
    bookmarkCount
}: {
    activeCategory: string;
    setActiveCategory: (category: string) => void;
    isLoading: boolean;
    bookmarkCount?: number;
}) => {
    const handleCategoryClick = (category: string) => {
        SoundEffects.playClick();
        setActiveCategory(category);
    };

    return (
        <div className="category-filter">
            {categories.map(category => (
                <button
                    key={category}
                    className={`category-btn ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => handleCategoryClick(category)}
                    aria-pressed={activeCategory === category}
                    disabled={isLoading}
                >
                    {category}
                </button>
            ))}
            {bookmarkCount && bookmarkCount > 0 && (
                <button
                    className={`category-btn ${activeCategory === 'Bookmarks' ? 'active' : ''}`}
                    onClick={() => handleCategoryClick('Bookmarks')}
                    aria-pressed={activeCategory === 'Bookmarks'}
                    disabled={isLoading}
                    style={{
                        position: 'relative',
                        paddingRight: '2.5rem'
                    }}
                >
                    Bookmarks
                    <span style={{
                        position: 'absolute',
                        top: '-6px',
                        right: '8px',
                        background: '#10B981',
                        color: 'white',
                        borderRadius: '10px',
                        padding: '2px 6px',
                        fontSize: '0.7rem',
                        fontWeight: 'bold'
                    }}>
                        {bookmarkCount}
                    </span>
                </button>
            )}
        </div>
    );
};

const ShareButton = ({ article }: { article: Article }) => {
    const [popoverOpen, setPopoverOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const popoverRef = useRef<HTMLDivElement>(null);
    const shareUrl = `${window.location.origin}${window.location.pathname}#article-${article.id}`;

    const handleShare = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (navigator.share) {
            try {
                await navigator.share({
                    title: article.title,
                    text: `Check out this article from NeuroFeed: ${article.title}`,
                    url: shareUrl,
                });
            } catch (error) {
                console.error('Error sharing:', error);
            }
        } else {
            setPopoverOpen(prev => !prev);
        }
    };

    const handleCopyLink = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => {
            setCopied(false);
            setPopoverOpen(false);
        }, 1500);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setPopoverOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [popoverRef]);

    const twitterUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(article.title)}`;
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

    return (
        <div className="share-container" ref={popoverRef} onClick={(e) => e.stopPropagation()}>
            <button onClick={handleShare} className="share-btn" aria-label="Share article">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
            </button>
            <AnimatePresence>
                {popoverOpen && (
                    <motion.div
                        className="share-popover"
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                    >
                        <button onClick={handleCopyLink} className="share-popover-item">{copied ? 'Copied!' : 'Copy Link'}</button>
                        <a href={twitterUrl} target="_blank" rel="noopener noreferrer" className="share-popover-item">Share on Twitter</a>
                        <a href={linkedInUrl} target="_blank" rel="noopener noreferrer" className="share-popover-item">Share on LinkedIn</a>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
};

const ArticleCard = ({
    article,
    onReadMore,
    isBookmarked,
    onToggleBookmark
}: {
    article: Article;
    onReadMore: () => void;
    isBookmarked?: boolean;
    onToggleBookmark?: () => void;
}) => {
    const cardRef = useCardGlow();

    const handleClick = () => {
        SoundEffects.playClick();
        onReadMore();
    };

    return (
        <motion.article
            ref={cardRef}
            className="article-card"
            variants={cardVariants}
            whileHover={{ y: -5, scale: 1.02, transition: { duration: 0.2 } }}
            onClick={handleClick}
            aria-labelledby={`article-title-${article.id}`}
        >
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <p className="card-category">{article.category}</p>
                <h3 id={`article-title-${article.id}`}>{article.title}</h3>
                <p>{`${article.content.substring(0, 280)}...`}</p>
            </div>
            <div className="article-card-actions">
                {onToggleBookmark && (
                    <BookmarkButton
                        isBookmarked={!!isBookmarked}
                        onClick={onToggleBookmark}
                    />
                )}
                <ShareButton article={article} />
            </div>
        </motion.article>
    );
};

const pageVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3, ease: "easeIn" } }
};

const GroundingSources = ({ sources }: { sources: any[] }) => {
    if (!sources || sources.length === 0) return null;

    const uniqueSources = sources.reduce((acc, current) => {
        const uri = current.web?.uri || current.maps?.uri;
        if (uri && !acc.find(item => (item.web?.uri || item.maps?.uri) === uri)) {
            acc.push(current);
        }
        return acc;
    }, []);

    return (
        <div className="grounding-sources">
            <h4>Sources from Google Search</h4>
            <ul>
                {uniqueSources.map((source, index) => {
                    const uri = source.web?.uri || source.maps?.uri;
                    const title = source.web?.title || source.maps?.title || uri;
                    return (
                        <li key={index}>
                            <a href={uri} target="_blank" rel="noopener noreferrer" title={title}>
                                {title}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

const ArticleViewer = ({
    articles,
    initialArticleId,
    onClose,
    isBookmarked,
    onToggleBookmark
}: {
    articles: Article[];
    initialArticleId: number;
    onClose: () => void;
    isBookmarked?: (id: number) => boolean;
    onToggleBookmark?: (id: number) => void;
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const articleRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
    const [currentArticleIndex, setCurrentArticleIndex] = useState(() =>
        articles.findIndex(a => a.id === initialArticleId)
    );

    // Keyboard shortcuts
    useKeyboardShortcuts({
        onEscape: () => {
            SoundEffects.playClick();
            onClose();
        },
        onArrowUp: () => {
            if (currentArticleIndex > 0) {
                SoundEffects.playClick();
                scrollToArticle(currentArticleIndex - 1);
            }
        },
        onArrowDown: () => {
            if (currentArticleIndex < articles.length - 1) {
                SoundEffects.playClick();
                scrollToArticle(currentArticleIndex + 1);
            }
        },
    });

    const scrollToArticle = (index: number) => {
        if (containerRef.current) {
            const scrollPosition = index * window.innerHeight;
            containerRef.current.scrollTo({
                top: scrollPosition,
                behavior: 'smooth'
            });
            setCurrentArticleIndex(index);
        }
    };

    useEffect(() => {
        document.body.style.overflow = 'hidden';

        // Scroll to the initial article
        const initialIndex = articles.findIndex(a => a.id === initialArticleId);
        if (initialIndex !== -1 && containerRef.current) {
            const scrollPosition = initialIndex * window.innerHeight;
            containerRef.current.scrollTo({
                top: scrollPosition,
                behavior: 'auto'
            });
            setCurrentArticleIndex(initialIndex);
        }

        return () => {
            document.body.style.overflow = '';
        }
    }, [articles, initialArticleId]);

    // Track scroll position for current article
    useEffect(() => {
        const handleScroll = () => {
            if (containerRef.current) {
                const scrollTop = containerRef.current.scrollTop;
                const newIndex = Math.round(scrollTop / window.innerHeight);
                if (newIndex !== currentArticleIndex) {
                    setCurrentArticleIndex(newIndex);
                }
            }
        };

        const container = containerRef.current;
        container?.addEventListener('scroll', handleScroll);
        return () => container?.removeEventListener('scroll', handleScroll);
    }, [currentArticleIndex]);

    const currentArticle = articles[currentArticleIndex];

    return (
        <>
            <ReadingProgress />
            <div
                ref={containerRef}
                className="article-viewer-container"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    backgroundColor: '#0D1117',
                    color: '#FFFFFF',
                    zIndex: 99999,
                    overflowY: 'scroll',
                    overflowX: 'hidden',
                    scrollSnapType: 'y mandatory',
                    scrollBehavior: 'smooth',
                    WebkitOverflowScrolling: 'touch'
                }}
            >
                <motion.button
                    onClick={() => {
                        SoundEffects.playClick();
                        onClose();
                    }}
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        zIndex: 100000,
                        background: 'rgba(51, 51, 51, 0.8)',
                        backdropFilter: 'blur(10px)',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '50%',
                        width: '50px',
                        height: '50px',
                        cursor: 'pointer',
                        fontSize: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease'
                    }}
                >
                    ×
                </motion.button>

                {/* Navigation hints */}
                <div style={{
                    position: 'fixed',
                    bottom: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 100000,
                    background: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(10px)',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    color: '#8B949E',
                    display: 'flex',
                    gap: '16px',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <span>↑↓ Navigate</span>
                    <span>ESC Close</span>
                    <span>{currentArticleIndex + 1} / {articles.length}</span>
                </div>

                {articles.map((article) => (
                    <div
                        key={article.id}
                        ref={(el) => { articleRefs.current[article.id] = el; }}
                        style={{
                            minHeight: '100vh',
                            width: '100%',
                            scrollSnapAlign: 'start',
                            scrollSnapStop: 'always',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '80px 20px 40px',
                            boxSizing: 'border-box',
                            overflowY: 'auto'
                        }}
                    >
                        <div style={{
                            maxWidth: '800px',
                            width: '100%',
                            color: '#FFFFFF'
                        }}>
                            <p style={{ color: '#8B949E', fontSize: '0.9rem', marginBottom: '10px', textTransform: 'uppercase' }}>
                                {article.category}
                            </p>

                            <h1 style={{
                                color: '#FFFFFF',
                                fontSize: 'clamp(2rem, 5vw, 3rem)',
                                marginBottom: '20px',
                                lineHeight: '1.2'
                            }}>
                                {article.title}
                            </h1>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                                marginBottom: '32px',
                                paddingBottom: '20px',
                                borderBottom: '1px solid rgba(255,255,255,0.1)',
                                flexWrap: 'wrap'
                            }}>
                                <EstimatedReadTime content={article.content} />
                                <div style={{ flex: 1 }} />
                                {onToggleBookmark && (
                                    <BookmarkButton
                                        isBookmarked={!!isBookmarked?.(article.id)}
                                        onClick={() => onToggleBookmark(article.id)}
                                    />
                                )}
                                <ShareButton article={article} />
                            </div>

                            <div style={{
                                fontSize: '1.1rem',
                                lineHeight: '1.8',
                                color: '#E6EDF3',
                                marginBottom: '40px'
                            }}>
                                {article.content}
                            </div>

                            {article.source && (
                                <div style={{
                                    padding: '16px',
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '12px',
                                    borderLeft: '3px solid #10B981'
                                }}>
                                    <p style={{ color: '#8B949E', fontSize: '0.85rem', marginBottom: '8px' }}>Source</p>
                                    <a
                                        href={article.source.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            color: '#10B981',
                                            textDecoration: 'none',
                                            fontSize: '1rem'
                                        }}
                                    >
                                        {article.source.name} →
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};



const Footer = () => (
    <footer className="footer">
        <div className="container">
            <p>&copy; {new Date().getFullYear()} NeuroFeed. All Rights Reserved.</p>
            <div className="footer-socials">
                <a href="#" target="_blank" rel="noopener noreferrer" aria-label="Twitter">Twitter</a>
                <a href="#" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">LinkedIn</a>
                <a href="#" target="_blank" rel="noopener noreferrer" aria-label="Github">Github</a>
            </div>
        </div>
    </footer>
);

// --- MAIN APP ---

const gridVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const cardVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const App = () => {
    // ALL HOOKS MUST BE CALLED FIRST (before any conditional returns)
    const [showSplash, setShowSplash] = useState(true);
    const { user, loading: authLoading, signOut: handleSignOut, hasProfile } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [activeCategory, setActiveCategory] = useState('All');
    const [cachedArticles, setCachedArticles] = useState<{ [key: string]: CacheEntry }>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [activeArticleId, setActiveArticleId] = useState<number | null>(null);
    const [showAuthPopup, setShowAuthPopup] = useState(false);
    const sentinelRef = useRef(null);
    const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks();

    const currentCache = useMemo(() => cachedArticles[activeCategory], [cachedArticles, activeCategory]);
    const articles = useMemo(() => {
        if (activeCategory === 'Bookmarks') {
            // Get all articles from all categories and filter by bookmarks
            const allArticles: Article[] = [];
            Object.values(cachedArticles).forEach(cache => {
                allArticles.push(...cache.articles);
            });
            return allArticles.filter(article => isBookmarked(article.id));
        }
        return currentCache?.articles || [];
    }, [currentCache, activeCategory, cachedArticles, bookmarks, isBookmarked]);

    // ALL useCallback and useEffect hooks MUST be here (before any conditional returns)
    const fetchArticles = useCallback(async (category: string, page: number = 1) => {
        const isInitialLoad = page === 1;
        if (isInitialLoad) {
            setIsLoading(true);
        } else {
            setIsFetchingMore(true);
        }

        try {
            const { articles: newArticles, hasMore } = await fetchNews(category, page);

            setCachedArticles(prev => {
                const existingArticles = isInitialLoad ? [] : prev[category]?.articles || [];
                return {
                    ...prev,
                    [category]: {
                        articles: [...existingArticles, ...newArticles],
                        page: page,
                        hasMore: hasMore,
                    }
                };
            });

        } catch (error) {
            console.error("Error fetching news:", error);
            const message =
                error instanceof Error
                    ? error.message
                    : typeof error === 'string'
                        ? error
                        : 'An unknown error occurred';
            alert(`Failed to fetch news: ${message}`);
        } finally {
            if (isInitialLoad) {
                setIsLoading(false);
            } else {
                setIsFetchingMore(false);
            }
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowSplash(false);
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    // Timer to show auth popup after 10 minutes for non-authenticated users
    useEffect(() => {
        if (!user && !authLoading) {
            const timer = setTimeout(() => {
                setShowAuthPopup(true);
            }, 10 * 60 * 1000); // 10 minutes in milliseconds

            return () => clearTimeout(timer);
        }
    }, [user, authLoading]);

    useEffect(() => {
        // Fetch articles for everyone (authenticated or not)
        if (!cachedArticles[activeCategory]) {
            fetchArticles(activeCategory);
        } else {
            setIsLoading(false);
        }
    }, [activeCategory, fetchArticles, cachedArticles]);

    useEffect(() => {
        // Set up infinite scroll for everyone (authenticated or not)
        if (isLoading || isFetchingMore || !sentinelRef.current) return;

        const observer = new IntersectionObserver(
            entries => {
                const entry = entries[0];
                if (entry.isIntersecting && currentCache?.hasMore) {
                    fetchArticles(activeCategory, currentCache.page + 1);
                }
            },
            { rootMargin: '200px' }
        );

        observer.observe(sentinelRef.current);

        return () => observer.disconnect();
    }, [isLoading, isFetchingMore, currentCache, activeCategory, fetchArticles]);

    // Handle deep-linking from URL hash
    useEffect(() => {
        const hash = window.location.hash;
        if (hash && hash.startsWith('#article-')) {
            const id = parseInt(hash.substring('#article-'.length), 10);
            if (!isNaN(id)) {
                setActiveArticleId(id);
            }
        }
    }, []);

    const articlesForViewer = useMemo(() => {
        if (!activeArticleId) {
            return [];
        }

        // Find the article across all cached categories
        for (const cat in cachedArticles) {
            const found = cachedArticles[cat].articles.find(a => a.id === activeArticleId);
            if (found) {
                return cachedArticles[cat].articles; // Return the whole list for scrolling
            }
        }
        return [];
    }, [activeArticleId, cachedArticles]);

    // NOW we can do conditional returns (after ALL hooks)
    if (showSplash) {
        return <SplashScreen onComplete={() => setShowSplash(false)} />;
    }

    const handleSelectArticle = (id: number) => {
        setActiveArticleId(id);
        try {
            window.history.pushState(null, '', `#article-${id}`);
        } catch (e) {
            console.warn("Could not update URL hash. This can happen in sandboxed environments.", e);
        }
    };

    const handleBackToFeed = () => {
        setActiveArticleId(null);
        try {
            window.history.pushState(null, '', window.location.pathname);
        } catch (e) {
            console.warn("Could not update URL hash. This can happen in sandboxed environments.", e);
        }
    };

    // Show loading while checking auth (quick check, don't block)
    if (authLoading) {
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
                color: '#E6EDF3',
                fontSize: '1.2rem',
                fontFamily: "'Poppins', sans-serif"
            }}>
                Loading...
            </div>
        );
    }

    // Show profile setup if user is logged in but hasn't completed profile
    if (user && !hasProfile) {
        return <ProfileSetup user={user} onComplete={() => window.location.reload()} />;
    }

    console.log('Render decision:', {
        activeArticleId,
        articlesForViewerLength: articlesForViewer.length,
        willShowViewer: activeArticleId && articlesForViewer.length > 0
    });

    return (
        <>
            <ParticleOverlay />
            <ToastContainer />
            <EnhancedSolarSystem onPlanetClick={(name) => {
                SoundEffects.playClick();
                showToast(`You clicked ${name}! 🪐`, 'info');
            }} />
            <Header user={user} onSignOut={handleSignOut} theme={theme} toggleTheme={toggleTheme} />

            {/* Quick Actions Menu */}
            <QuickActionsMenu
                onScrollToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                onToggleTheme={toggleTheme}
                bookmarkCount={bookmarks.length}
            />

            {/* Auth Popup - Show after 10 minutes for non-authenticated users */}
            {showAuthPopup && !user && (
                <AuthPopup
                    onClose={() => setShowAuthPopup(false)}
                    onAuthSuccess={() => window.location.reload()}
                />
            )}
            {activeArticleId && articlesForViewer.length > 0 ? (
                <ArticleViewer
                    key="viewer"
                    articles={articlesForViewer}
                    initialArticleId={activeArticleId}
                    onClose={handleBackToFeed}
                    isBookmarked={isBookmarked}
                    onToggleBookmark={toggleBookmark}
                />
            ) : (
                <motion.div key="feed" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
                    <Hero />
                    <main className="container">
                        <CategoryFilter
                            activeCategory={activeCategory}
                            setActiveCategory={setActiveCategory}
                            isLoading={isLoading && articles.length === 0}
                            bookmarkCount={bookmarks.length}
                        />

                        <section id="latest-articles" aria-labelledby="articles-title">
                            <h2 id="articles-title" className="section-title">Latest Articles</h2>

                            <AnimatePresence>
                                {isLoading && articles.length === 0 && (
                                    <ArticleGridSkeleton />
                                )}
                            </AnimatePresence>
                            <motion.div
                                className="articles-grid"
                                variants={gridVariants}
                                initial="hidden"
                                animate="visible"
                            >
                                {articles.map(article => (
                                    <ArticleCard
                                        key={article.id}
                                        article={article}
                                        onReadMore={() => handleSelectArticle(article.id)}
                                        isBookmarked={isBookmarked(article.id)}
                                        onToggleBookmark={() => toggleBookmark(article.id)}
                                    />
                                ))}
                            </motion.div>
                            <div ref={sentinelRef} aria-hidden="true" style={{ height: '1px' }}></div>
                            {isFetchingMore && (
                                <div className="fetching-more-indicator">
                                    <div className="spinner"></div>
                                </div>
                            )}
                        </section>
                    </main>
                </motion.div>
            )}
            <ChatWidget user={user} />
            <Footer />
        </>
    );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);