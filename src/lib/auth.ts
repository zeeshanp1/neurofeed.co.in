import { supabase } from './supabase';

export type User = {
    id: string;
    email: string;
    created_at: string;
};

export async function signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: undefined,
            data: {
                email_confirm: false
            }
        }
    });

    if (error) throw error;

    // Auto sign in after signup
    if (data.user && !data.session) {
        return await signIn(email, password);
    }

    return data;
}

export async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) throw error;
    return data;
}

export async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

export async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

export function onAuthStateChange(callback: (user: any) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
        callback(session?.user ?? null);
    });
}

// Profile management using Auth metadata (no database table needed!)
export function hasProfile(user: any) {
    return !!(user?.user_metadata?.display_name);
}

export async function updateUserProfile(displayName: string, phoneNumber?: string) {
    const { data, error } = await supabase.auth.updateUser({
        data: {
            display_name: displayName,
            phone_number: phoneNumber || null
        }
    });

    if (error) throw error;
    return data;
}
