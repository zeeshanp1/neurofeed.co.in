# Setting Up Direct Messaging (Instagram/WhatsApp Style)

To enable the new Direct Messaging system, you need to update your database schema.

## 1. Run the SQL Script
1.  Go to your **Supabase Dashboard**.
2.  Open the **SQL Editor**.
3.  Click **New Query**.
4.  Copy and paste the contents of `chat_schema.sql` (located in your project root).
5.  Click **Run**.

**Note:** This script will drop the old `messages` table if you created it earlier. This is necessary to switch to the new private conversation architecture.

## 2. Verify Realtime
1.  In Supabase Dashboard, go to **Database** -> **Replication**.
2.  Ensure the `supabase_realtime` publication exists.
3.  Ensure `messages` and `conversations` tables are enabled for replication.

## Features Added
- **Private DMs**: Chat 1-on-1 with other users.
- **Inbox**: See all your active conversations.
- **User Search**: Find people by name to start chatting.
- **Real-time**: Messages appear instantly.

## Troubleshooting
- **"Error creating chat"**: Ensure you have run the new SQL script.
- **Can't find users**: Users must have signed up and have a profile in the `profiles` table.
