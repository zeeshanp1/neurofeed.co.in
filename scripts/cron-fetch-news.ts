import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config();

// Initialize Supabase
const FALLBACK_URL = 'https://zmmevpiurnluqefqoqop.supabase.co';
const FALLBACK_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InptbWV2cGl1cm5sdXFlZnFvcW9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MjMxMTIsImV4cCI6MjA3OTI5OTExMn0.H2IlgyT8uQ3lwSaKcUOmNXzr6eZy_80Izu573lH01c0';
const FALLBACK_GEMINI_KEY = 'AIzaSyCxj__yEQHJ8vsGjGpm8DHNYZ63mSRRyfA';

const supabaseUrl = process.env.VITE_SUPABASE_URL || FALLBACK_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || FALLBACK_KEY;
const geminiKey = process.env.VITE_GEMINI_API_KEY || process.env.API_KEY || FALLBACK_GEMINI_KEY;

if (!supabaseUrl || !supabaseKey || !geminiKey) {
    console.error("Missing environment variables and fallbacks failed.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const ai = new GoogleGenAI({ apiKey: geminiKey });

const CATEGORIES = ['AI', 'Tech', 'Funding', 'Startups'];
const BATCH_SIZE = 25; // Articles per batch
const BATCHES_PER_CATEGORY = 5; // 5 * 25 = 125 articles per category -> 500 total

async function fetchAndSaveNews() {
    console.log("Starting daily news fetch...");
    console.log(`Target: ${CATEGORIES.length * BATCH_SIZE * BATCHES_PER_CATEGORY} articles total`);

    for (const category of CATEGORIES) {
        console.log(`Fetching news for category: ${category}`);

        for (let i = 0; i < BATCHES_PER_CATEGORY; i++) {
            console.log(`  - Batch ${i + 1}/${BATCHES_PER_CATEGORY}`);
            await fetchBatch(category);
            // Small delay to avoid rate limits
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    console.log("Cleaning up old news...");
    await cleanupOldArticles();

    console.log("Daily update complete!");
}

async function fetchBatch(category: string) {
    const now = new Date();
    const currentMonth = now.toLocaleString('default', { month: 'long' });
    const currentYear = now.getFullYear();

    const query = `Find ${BATCH_SIZE} distinct, recent, and important news articles about ${category} from ${currentMonth} ${currentYear}. Ensure they are different from generic headlines.`;

    const prompt = `You are a news curator for a website called NeuroFeed.
    Fetch news based on: "${query}".
    Response MUST be a valid JSON array.
    Each object keys: "title", "summary" (detailed, ~300 words), "sourceName", "url".
    NO markdown formatting. Just raw JSON.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt,
        });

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

        // Clean markdown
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
            grounding_sources: groundingSources
        }));

        // Insert into Supabase
        const { error } = await supabase.from('news_cache').insert(newArticles);

        if (error) {
            console.error(`    Error saving batch for ${category}:`, error.message);
        } else {
            console.log(`    Saved ${newArticles.length} articles.`);
        }

    } catch (error) {
        console.error(`    Failed to fetch batch for ${category}:`, error);
    }
}

async function cleanupOldArticles() {
    const fiveDaysAgo = new Date();
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

    const { error } = await supabase
        .from('news_cache')
        .delete()
        .lt('created_at', fiveDaysAgo.toISOString());

    if (error) {
        console.error('Error cleaning up old articles:', error.message);
    } else {
        console.log('Old articles cleaned up successfully.');
    }
}

fetchAndSaveNews();
