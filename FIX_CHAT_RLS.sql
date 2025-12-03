-- Fix RLS Recursion Error
-- The previous policy caused an infinite loop. We will fix it using a helper function.

-- 1. Create a helper function to check participation securely
CREATE OR REPLACE FUNCTION public.is_participant(conversation_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.conversation_participants
    WHERE conversation_id = conversation_uuid
    AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Drop the buggy policy
DROP POLICY IF EXISTS "Users can view participants" ON public.conversation_participants;

-- 3. Create the new safe policy
CREATE POLICY "Users can view participants"
ON public.conversation_participants FOR SELECT
USING (
  public.is_participant(conversation_id)
);

-- 4. Also fix Conversations policy just in case
DROP POLICY IF EXISTS "Users can view their conversations" ON public.conversations;

CREATE POLICY "Users can view their conversations"
ON public.conversations FOR SELECT
USING (
  public.is_participant(id)
);
