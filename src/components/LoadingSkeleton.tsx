import React from 'react';
import { motion } from 'framer-motion';

export const ArticleSkeleton = () => (
    <div className="article-card" style={{ cursor: 'default', pointerEvents: 'none' }}>
        <div className="skeleton-wrapper">
            <motion.div
                className="skeleton skeleton-category"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                style={{
                    height: '12px',
                    width: '60px',
                    borderRadius: '4px',
                    marginBottom: '12px',
                }}
            />
            <motion.div
                className="skeleton skeleton-title"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.1 }}
                style={{
                    height: '24px',
                    width: '90%',
                    borderRadius: '4px',
                    marginBottom: '8px',
                }}
            />
            <motion.div
                className="skeleton skeleton-title-2"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                style={{
                    height: '24px',
                    width: '70%',
                    borderRadius: '4px',
                    marginBottom: '16px',
                }}
            />
            <motion.div
                className="skeleton skeleton-text"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                style={{
                    height: '14px',
                    width: '100%',
                    borderRadius: '4px',
                    marginBottom: '8px',
                }}
            />
            <motion.div
                className="skeleton skeleton-text"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                style={{
                    height: '14px',
                    width: '95%',
                    borderRadius: '4px',
                    marginBottom: '8px',
                }}
            />
            <motion.div
                className="skeleton skeleton-text"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                style={{
                    height: '14px',
                    width: '80%',
                    borderRadius: '4px',
                }}
            />
        </div>

        <style>{`
      .skeleton {
        background: color-mix(in srgb, var(--color-text-secondary) 20%, transparent);
      }
    `}</style>
    </div>
);

export const ArticleGridSkeleton = () => (
    <div className="articles-grid">
        {[...Array(6)].map((_, i) => (
            <ArticleSkeleton key={i} />
        ))}
    </div>
);
