# "All" Category & Data Loading Fix

## Problem
The user requested to "load all the supabase data". Previously, the "All" category was only showing articles that were specifically tagged with the category "All". This meant that articles tagged as "AI", "Tech", etc., were hidden from the main feed, making it seem like data was missing or loading stopped early.

## Solution
I have modified the article fetching logic to ensure the "All" category truly retrieves **every single article** in the database, regardless of its specific category tag.

### Changes Made
**File**: `src/lib/news.ts`

1. **Modified `fetchNews` Query**:
   - **Before**: `query.eq('category', category)` (Filtered by "All" tag)
   - **After**: `if (category !== 'All') { query.eq('category', category) }`
   - **Impact**: When "All" is selected, NO category filter is applied. The query returns everything.

2. **Updated Retry Logic**:
   - Applied the same logic to the retry mechanism (used when waiting for new articles).
   - Ensures that after a background refresh, the system fetches the complete list.

### Result
- **Complete Data Access**: The "All" feed now aggregates content from "AI", "Tech", "Funding", "Startups", and "All".
- **More Content**: Users will see significantly more articles in the main feed.
- **True Infinite Scroll**: Combined with the previous fix, users can scroll through the entire database history without interruption.

## Verification
1. Select the "All" category in the app.
2. You should see articles with various category labels (AI, Tech, etc.) mixed together.
3. Scrolling should continue indefinitely as long as there is data in the database.

---
**Date**: November 30, 2024  
**Author**: Antigravity AI Assistant
