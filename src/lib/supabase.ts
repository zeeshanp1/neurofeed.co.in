import { createClient } from '@supabase/supabase-js';

// Fallback values for Netlify deployment ease
const FALLBACK_URL = 'https://zmmevpiurnluqefqoqop.supabase.co';
const FALLBACK_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InptbWV2cGl1cm5sdXFlZnFvcW9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3MjMxMTIsImV4cCI6MjA3OTI5OTExMn0.H2IlgyT8uQ3lwSaKcUOmNXzr6eZy_80Izu573lH01c0';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || FALLBACK_URL;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || FALLBACK_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Missing Supabase environment variables, using fallbacks or failing.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
