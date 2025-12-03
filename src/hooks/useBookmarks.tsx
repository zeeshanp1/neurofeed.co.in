import { useState, useEffect } from 'react';

export type Article = {
    id: number;
    title: string;
    content: string;
    category: string;
    source: { name: string; url: string };
};

const STORAGE_KEY = 'neurofeed-bookmarks';

export const useBookmarks = () => {
    const [bookmarks, setBookmarks] = useState<number[]>(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    }, [bookmarks]);

    const toggleBookmark = (articleId: number) => {
        setBookmarks(prev =>
            prev.includes(articleId)
                ? prev.filter(id => id !== articleId)
                : [...prev, articleId]
        );
    };

    const isBookmarked = (articleId: number) => bookmarks.includes(articleId);

    return { bookmarks, toggleBookmark, isBookmarked };
};
