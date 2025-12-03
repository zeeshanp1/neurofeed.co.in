import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { SoundEffects } from '../lib/sounds';

interface Profile {
    id: string;
    display_name: string;
}

interface Conversation {
    id: string;
    updated_at: string;
    participants: Profile[];
    last_message?: string;
}

interface Message {
    id: string;
    conversation_id: string;
    sender_id: string;
    content: string;
    created_at: string;
}

interface ChatWidgetProps {
    user: any;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ user }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [view, setView] = useState<'inbox' | 'search' | 'chat'>('inbox');
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Profile[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // --- EFFECTS ---

    // Load Inbox on Open
    useEffect(() => {
        if (isOpen && user) {
            fetchConversations();
        }
    }, [isOpen, user]);

    // Subscribe to Realtime Messages when in a chat
    useEffect(() => {
        if (!activeConversation) return;

        const channel = supabase
            .channel(`chat:${activeConversation.id}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `conversation_id=eq.${activeConversation.id}`
            }, (payload) => {
                const newMsg = payload.new as Message;
                setMessages(prev => [...prev, newMsg]);
                if (newMsg.sender_id !== user.id) {
                    SoundEffects.playClick();
                }
                scrollToBottom();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [activeConversation]);

    // Scroll to bottom
    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    // --- DATA FETCHING ---

    const fetchConversations = async () => {
        // This is complex in Supabase without a view, but we'll try a simplified approach
        // 1. Get all conversation IDs for current user
        const { data: myConvos } = await supabase
            .from('conversation_participants')
            .select('conversation_id')
            .eq('user_id', user.id);

        if (!myConvos || myConvos.length === 0) {
            setConversations([]);
            return;
        }

        const convoIds = myConvos.map(c => c.conversation_id);

        // 2. Get participants for these conversations (excluding me)
        const { data: participants } = await supabase
            .from('conversation_participants')
            .select('conversation_id, profiles(id, display_name)')
            .in('conversation_id', convoIds)
            .neq('user_id', user.id); // Get the OTHER person

        if (!participants) return;

        // 3. Map to Conversation objects
        const mapped: Conversation[] = participants.map((p: any) => ({
            id: p.conversation_id,
            updated_at: new Date().toISOString(), // We could fetch this from conversations table
            participants: [p.profiles], // The other user
            last_message: 'Click to view messages'
        }));

        setConversations(mapped);
    };

    const searchUsers = async (query: string) => {
        if (!query.trim()) return;

        const { data } = await supabase
            .from('profiles')
            .select('id, display_name')
            .ilike('display_name', `%${query}%`)
            .neq('id', user.id) // Don't show myself
            .limit(10);

        if (data) setSearchResults(data);
    };

    const startChat = async (otherUser: Profile) => {
        // 1. Check if conversation already exists
        // (Simplified: Just create new for now, or check locally)
        const existing = conversations.find(c => c.participants[0].id === otherUser.id);
        if (existing) {
            openChat(existing);
            return;
        }

        // 2. Create new conversation
        const { data: convo, error: convoError } = await supabase
            .from('conversations')
            .insert({})
            .select()
            .single();

        if (convoError || !convo) {
            console.error('Error creating chat:', convoError);
            return;
        }

        // 3. Add participants
        await supabase.from('conversation_participants').insert([
            { conversation_id: convo.id, user_id: user.id },
            { conversation_id: convo.id, user_id: otherUser.id }
        ]);

        // 4. Open it
        const newConvo: Conversation = {
            id: convo.id,
            updated_at: convo.created_at,
            participants: [otherUser]
        };

        setConversations(prev => [newConvo, ...prev]);
        openChat(newConvo);
    };

    const openChat = async (convo: Conversation) => {
        setActiveConversation(convo);
        setView('chat');

        // Fetch messages
        const { data } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', convo.id)
            .order('created_at', { ascending: true });

        if (data) {
            setMessages(data);
            scrollToBottom();
        }
    };

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeConversation) return;

        const content = newMessage.trim();
        setNewMessage('');

        await supabase.from('messages').insert({
            conversation_id: activeConversation.id,
            sender_id: user.id,
            content: content
        });

        // Realtime will handle the UI update
    };

    // --- RENDER ---

    return (
        <>
            {/* Toggle Button (Hidden when open) */}
            {!isOpen && (
                <motion.button
                    onClick={() => setIsOpen(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                        position: 'fixed',
                        bottom: '100px',
                        right: '24px',
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        backgroundColor: '#10B981',
                        color: 'white',
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                        zIndex: 9999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                    }}
                >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                </motion.button>
            )}

            {/* Full Screen Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            width: '100%',
                            height: '100%',
                            backgroundColor: '#1F2937',
                            zIndex: 99999,
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                    >
                        {/* Header */}
                        <div style={{
                            padding: '16px',
                            backgroundColor: '#10B981',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}>
                            {/* Left Side: Back Button or Title */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                {view === 'chat' ? (
                                    <>
                                        <button
                                            onClick={() => setView('inbox')}
                                            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: 0 }}
                                        >
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                                        </button>
                                        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
                                            {activeConversation?.participants[0]?.display_name || 'Chat'}
                                        </h3>
                                    </>
                                ) : (
                                    <>
                                        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Messages</h3>
                                        {view === 'inbox' && (
                                            <button
                                                onClick={() => setView('search')}
                                                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                                            >
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                                            </button>
                                        )}
                                        {view === 'search' && (
                                            <button
                                                onClick={() => setView('inbox')}
                                                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                                            >
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Right Side: Close Button */}
                            <button
                                onClick={() => setIsOpen(false)}
                                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '4px' }}
                            >
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>

                        {/* Content */}
                        <div style={{ flex: 1, overflowY: 'auto', backgroundColor: '#111827' }}>

                            {/* VIEW: INBOX */}
                            {view === 'inbox' && (
                                <div>
                                    {conversations.length === 0 ? (
                                        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9CA3AF' }}>
                                            <div style={{ marginBottom: '16px' }}>
                                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                                            </div>
                                            <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>No conversations yet</p>
                                            <p style={{ fontSize: '0.9rem', marginBottom: '24px' }}>Start chatting with other users!</p>
                                            <button
                                                onClick={() => setView('search')}
                                                style={{ padding: '12px 24px', backgroundColor: '#10B981', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}
                                            >
                                                Start a Chat
                                            </button>
                                        </div>
                                    ) : (
                                        conversations.map(convo => (
                                            <div
                                                key={convo.id}
                                                onClick={() => openChat(convo)}
                                                style={{
                                                    padding: '16px',
                                                    borderBottom: '1px solid #374151',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '16px'
                                                }}
                                            >
                                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.2rem' }}>
                                                    {convo.participants[0]?.display_name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ color: 'white', fontWeight: 'bold', fontSize: '1.1rem' }}>{convo.participants[0]?.display_name}</div>
                                                    <div style={{ color: '#9CA3AF', fontSize: '0.9rem' }}>Tap to chat</div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* VIEW: SEARCH */}
                            {view === 'search' && (
                                <div style={{ padding: '16px' }}>
                                    <input
                                        type="text"
                                        placeholder="Search users..."
                                        value={searchQuery}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value);
                                            searchUsers(e.target.value);
                                        }}
                                        autoFocus
                                        style={{
                                            width: '100%',
                                            padding: '16px',
                                            borderRadius: '12px',
                                            border: '1px solid #374151',
                                            backgroundColor: '#1F2937',
                                            color: 'white',
                                            marginBottom: '24px',
                                            fontSize: '1rem'
                                        }}
                                    />
                                    <div>
                                        {searchResults.map(profile => (
                                            <div
                                                key={profile.id}
                                                onClick={() => startChat(profile)}
                                                style={{
                                                    padding: '16px',
                                                    borderBottom: '1px solid #374151',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '16px',
                                                    color: 'white'
                                                }}
                                            >
                                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                                    {profile.display_name.charAt(0).toUpperCase()}
                                                </div>
                                                <span style={{ fontSize: '1.1rem' }}>{profile.display_name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* VIEW: CHAT */}
                            {view === 'chat' && (
                                <div style={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    backgroundImage: 'radial-gradient(#1F2937 1px, transparent 1px)',
                                    backgroundSize: '20px 20px'
                                }}>
                                    <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {messages.map(msg => {
                                            const isMe = msg.sender_id === user.id;
                                            return (
                                                <div key={msg.id} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                                                    <div style={{
                                                        backgroundColor: isMe ? '#10B981' : '#374151',
                                                        color: isMe ? 'white' : '#E5E7EB',
                                                        padding: '12px 16px',
                                                        borderRadius: isMe ? '16px 16px 0 16px' : '16px 16px 16px 0',
                                                        fontSize: '1rem',
                                                        lineHeight: '1.5'
                                                    }}>
                                                        {msg.content}
                                                    </div>
                                                    <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '4px', textAlign: isMe ? 'right' : 'left' }}>
                                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    <form onSubmit={sendMessage} style={{ padding: '16px', backgroundColor: '#1F2937', display: 'flex', gap: '12px', borderTop: '1px solid #374151' }}>
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="Message..."
                                            style={{ flex: 1, padding: '12px 20px', borderRadius: '24px', border: '1px solid #374151', backgroundColor: '#111827', color: 'white', outline: 'none', fontSize: '1rem' }}
                                        />
                                        <button type="submit" disabled={!newMessage.trim()} style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: newMessage.trim() ? '#10B981' : '#374151', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
