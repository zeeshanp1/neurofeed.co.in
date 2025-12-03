import { supabase } from './supabase';
import { GoogleGenAI } from '@google/genai';

const ARTICLES_PER_PAGE = 1000;

export type Article = {
    id: number;
    type: 'article';
    category: string;
    title: string;
    content: string;
    source: { name: string; url: string; };
    groundingSources?: any[];
    created_at?: string;
};

// Track active refreshes per category to prevent duplicate calls and allow waiting
const refreshPromises = new Map<string, Promise<void>>();

export async function fetchNews(category: string, page: number = 1): Promise<{ articles: Article[], hasMore: boolean }> {
    const offset = (page - 1) * ARTICLES_PER_PAGE;

    // 1. Fetch from Supabase (Pagination handles history)
    const baseQuery = supabase
        .from('news_cache')
        .select('*', { count: 'exact' });

    const query = category === 'All'
        ? baseQuery
        : baseQuery.eq('category', category);

    const { data: cachedArticles, count } = await query
        .order('created_at', { ascending: false }) // Most recent first
        .range(offset, offset + ARTICLES_PER_PAGE - 1);

    const totalCount = count || 0;
    const remainingArticles = totalCount - offset;

    // 2. Auto-refresh when running low on articles (within 800 of the end - increased for 1000 goal)
    if (remainingArticles < 800) {
        console.log(`Running low on articles (${remainingArticles} remaining). Fetching more for ${category}...`);
        refreshNews(category).catch(err => console.error("Background refresh failed:", err));
    }

    // 3. Also check for staleness on first page
    if (page === 1) {
        const hasData = cachedArticles && cachedArticles.length > 0;
        const latestArticleDate = hasData ? new Date(cachedArticles[0].created_at!) : new Date(0);
        const threeHoursAgo = new Date();
        threeHoursAgo.setHours(threeHoursAgo.getHours() - 3);

        if (!hasData || latestArticleDate < threeHoursAgo) {
            console.log(`Refreshing stale news for ${category}...`);
            refreshNews(category).catch(err => console.error("Background refresh failed:", err));
        }
    }

    // 4. Cleanup old articles periodically
    if (page === 1) {
        cleanupOldArticles().catch(err => console.error("Cleanup failed:", err));
    }

    // 5. Check if we need to wait for data
    // If we have no data (or less than requested) AND we are at the end of the list
    if ((!cachedArticles || cachedArticles.length === 0) && (count || 0) <= offset) {
        // We are asking for data that might be generating
        let refreshPromise = refreshPromises.get(category);

        // If no refresh is active, start one!
        if (!refreshPromise) {
            console.log(`No data found for ${category} and no active refresh. Starting one now...`);
            refreshPromise = refreshNews(category);
        }

        if (refreshPromise) {
            console.log(`Waiting for active refresh for ${category}...`);

            // Wait for refresh OR timeout after 15 seconds (increased for parallel batches)
            const timeoutPromise = new Promise(resolve => setTimeout(resolve, 15000));
            await Promise.race([refreshPromise, timeoutPromise]);

            // Retry fetching after refresh
            const retryBaseQuery = supabase
                .from('news_cache')
                .select('*', { count: 'exact' });

            const retryQuery = category === 'All'
                ? retryBaseQuery
                : retryBaseQuery.eq('category', category);

            const { data: retryData, count: retryCount } = await retryQuery
                .order('created_at', { ascending: false })
                .range(offset, offset + ARTICLES_PER_PAGE - 1);

            if (retryData && retryData.length > 0) {
                const mappedArticles: Article[] = retryData.map(a => ({
                    id: a.id,
                    type: 'article',
                    category: a.category,
                    title: a.title,
                    content: a.content,
                    source: { name: a.source_name || 'Unknown', url: a.source_url || '#' },
                    groundingSources: a.grounding_sources,
                    created_at: a.created_at
                }));

                return {
                    articles: mappedArticles,
                    hasMore: true // ALWAYS return true to keep infinite scroll alive
                };
            }
        }
    }

    // 6. Return Data
    if (cachedArticles) {
        const mappedArticles: Article[] = cachedArticles.map(a => ({
            id: a.id,
            type: 'article',
            category: a.category,
            title: a.title,
            content: a.content,
            source: { name: a.source_name || 'Unknown', url: a.source_url || '#' },
            groundingSources: a.grounding_sources,
            created_at: a.created_at
        }));

        return {
            articles: mappedArticles,
            hasMore: true // ALWAYS return true to keep infinite scroll alive
        };
    }

    return { articles: [], hasMore: true };
}

// Function to fetch fresh news from Gemini and save to Supabase
async function refreshNews(category: string) {
    if (refreshPromises.has(category)) {
        return refreshPromises.get(category);
    }

    const promise = (async () => {
        try {
            await performRefresh(category);
        } finally {
            refreshPromises.delete(category);
        }
    })();

    refreshPromises.set(category, promise);
    return promise;
}

async function performRefresh(category: string) {
    const FALLBACK_GEMINI_KEY = 'AIzaSyCxj__yEQHJ8vsGjGpm8DHNYZ63mSRRyfA';
    const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || process.env.API_KEY || FALLBACK_GEMINI_KEY;

    if (!apiKey) {
        console.error("No API Key found for Gemini");
        return;
    }

    // Run 4 batches in parallel to generate ~200 articles per refresh
    // This helps reach the 1000 article target much faster
    console.log(`Starting parallel generation for ${category} (4 batches)...`);

    const batchPromises = Array(4).fill(0).map((_, i) =>
        generateBatch(category, apiKey, i)
            .catch(err => console.error(`Batch ${i} failed:`, err))
    );

    await Promise.all(batchPromises);
    console.log(`Parallel generation for ${category} complete.`);
}

async function generateBatch(category: string, apiKey: string, batchIndex: number) {
    const ai = new GoogleGenAI({ apiKey });

    const now = new Date();
    const currentMonth = now.toLocaleString('default', { month: 'long' });
    const currentYear = now.getFullYear();
    const today = now.toLocaleDateString();

    // Add randomness to query to get diverse results across batches
    const sortOptions = ['newest', 'relevance', 'date'];
    const sort = sortOptions[batchIndex % sortOptions.length];

    // Fetch a batch of fresh news
    const query = category === 'All'
        ? `Find 50 distinct, latest, and most important news articles across AI, Tech, Funding, and Startups from today (${today}) and this month (${currentMonth} ${currentYear}). Sort by ${sort}. Batch ${batchIndex}.`
        : `Find 50 distinct, latest, and most important news articles about ${category} from today (${today}) and this month (${currentMonth} ${currentYear}). Sort by ${sort}. Batch ${batchIndex}.`;

    const prompt = `You are a news curator for a website called NeuroFeed.
  Fetch news based on: "${query}".
  Ensure the news is CURRENT and from reliable sources.
  Response MUST be a valid JSON array.
  Each object keys: "title", "summary" (detailed, 300 words), "sourceName", "url".
  NO markdown formatting. Just raw JSON.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: prompt,
        tools: [{ googleSearch: {} }] // Enable Google Search for real-time news
    } as any);

    const text = response.text;
    let jsonString: string;

    if (typeof text === 'function') {
        jsonString = (text as any)();
    } else if (typeof text === 'string') {
        jsonString = text;
    } else {
        return;
    }

    if (!jsonString) return;

    if (jsonString.includes('```json')) {
        jsonString = jsonString.replace(/```json/g, '').replace(/```/g, '');
    } else if (jsonString.includes('```')) {
        jsonString = jsonString.replace(/```/g, '');
    }

    const jsonMatch = jsonString.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return;

    const parsedArticles = JSON.parse(jsonMatch[0]);
    const groundingSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const newArticles = parsedArticles.map((item: any) => ({
        category,
        title: item.title,
        content: item.summary,
        source_name: item.sourceName,
        source_url: item.url,
        grounding_sources: groundingSources,
        created_at: new Date().toISOString() // Mark as fresh
    }));

    // Insert into Supabase
    const { error } = await supabase.from('news_cache').insert(newArticles);

    if (error) console.error('Error saving news:', error);
    else console.log(`Saved ${newArticles.length} new articles for ${category} (Batch ${batchIndex})`);
}

async function cleanupOldArticles() {
    // Keep 90 days of history to support extensive scrolling
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { error } = await supabase
        .from('news_cache')
        .delete()
        .lt('created_at', ninetyDaysAgo.toISOString());

    if (error) console.error('Error cleaning up old articles:', error);
}
