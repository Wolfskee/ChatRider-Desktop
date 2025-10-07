import { create } from 'zustand';
import type { Message } from '@/types/dialogsTypes';
import { chatHistoryService, type ChatSession } from '@/services/chatHistoryService';

interface ChatStore {
    currentSession: ChatSession | null;
    messages: Message[];
    draft: string;
    isLoading: boolean;
    isChatMode: boolean;

    // Actions
    setDraft: (draft: string) => void;
    createNewSession: () => void;
    loadSession: (sessionId: string) => Promise<void>;
    saveCurrentSession: () => void;
    deleteSession: (sessionId: string) => Promise<void>;
    sendMessage: (content: string) => Promise<void>;
    refreshSessions: () => void;
    clearSession: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
    currentSession: null,
    messages: [],
    draft: '',
    isLoading: false,
    isChatMode: false, // ✅ Initialize as boolean

    setDraft: (draft: string) => set({ draft }),

    createNewSession: () => {
        const newSession = chatHistoryService.createSession();
        set({
            currentSession: newSession,
            messages: [],
            draft: '',
            isChatMode: false // ✅ Reset to false
        });
    },

    loadSession: async (sessionId: string) => {
        console.log('=== LOAD SESSION START ===', sessionId);
        try {
            const session = chatHistoryService.getSessionById(sessionId);
            if (!session) {
                console.error('Session not found:', sessionId);
                return;
            }

            // Set session immediately, clear messages
            set({ 
                currentSession: session, 
                messages: [], 
                isLoading: true,
                isChatMode: false // ✅ Reset first
            });

            try {
                const sessionIdNum = parseInt(sessionId);
                console.log('Fetching messages for session:', sessionIdNum);
                const backendMessages = await chatHistoryService.getSessionMessages(sessionIdNum);
                console.log('Backend messages received:', backendMessages.length);

                const frontendMessages = backendMessages.map(msg =>
                    chatHistoryService.convertBackendMessageToFrontend(msg)
                );
                console.log('Frontend messages converted:', frontendMessages.length);

                // Update with loaded messages
                set({
                    messages: frontendMessages,
                    draft: '',
                    isLoading: false,
                    isChatMode: frontendMessages.length > 0 // ✅ Set based on messages
                });

                // Update local storage
                chatHistoryService.updateSession(sessionId, frontendMessages);

                console.log('=== LOAD SESSION SUCCESS ===', {
                    messageCount: frontendMessages.length,
                    isChatMode: frontendMessages.length > 0
                });
            } catch (error) {
                console.error('Error loading session messages from backend:', error);
                // Use local storage messages as fallback
                set({
                    messages: session.messages,
                    draft: '',
                    isLoading: false,
                    isChatMode: session.messages.length > 0 // ✅ Set based on fallback messages
                });
                console.log('=== LOAD SESSION FALLBACK ===', {
                    messageCount: session.messages.length,
                    isChatMode: session.messages.length > 0
                });
            }
        } catch (error) {
            console.error('Error loading session:', error);
            set({ isLoading: false });
        }
    },

    saveCurrentSession: () => {
        const { currentSession, messages } = get();
        if (currentSession) {
            chatHistoryService.updateSession(currentSession.id, messages);
        }
    },

    deleteSession: async (sessionId: string) => {
        const { currentSession, createNewSession, refreshSessions } = get();

        try {
            const sessionIdNum = parseInt(sessionId);
            await chatHistoryService.deleteBackendSession(sessionIdNum);

            chatHistoryService.deleteSession(sessionId);

            if (currentSession?.id === sessionId) {
                createNewSession();
            }

            refreshSessions();

            console.log('Session deleted successfully:', sessionId);
        } catch (error) {
            console.error('Error deleting session:', error);
            chatHistoryService.deleteSession(sessionId);

            if (currentSession?.id === sessionId) {
                createNewSession();
            }

            refreshSessions();
        }
    },

    sendMessage: async (content: string) => {
        if (!content || !content.trim()) return;

        const { currentSession, messages, refreshSessions } = get();

        // Immediately show user message (optimistic UI)
        const userMessage: Message = {
            id: Date.now(),
            type: 'user',
            content: content.trim(),
            timestamp: new Date()
        };

        const optimisticMessages = [...messages, userMessage];
        set({ 
            messages: optimisticMessages,
            draft: '',
            isLoading: true,
            isChatMode: true
        });

        try {
            const isNewSession = !currentSession || messages.length === 0;

            const isBackendAvailable = await chatHistoryService.testConnection();
            if (!isBackendAvailable) {
                console.error('Backend is not available');
                const errorMessage: Message = {
                    id: Date.now() + 1,
                    type: 'assistant',
                    content: 'Backend server is not available. Please check if the server is running on http://127.0.0.1:8000',
                    timestamp: new Date()
                };

                set({
                    messages: [...optimisticMessages, errorMessage],
                    isLoading: false
                });
                return;
            }

            let sessionId: number;
            let session = get().currentSession;

            if (!session) {
                try {
                    const backendSession = await chatHistoryService.createBackendSession();
                    sessionId = backendSession.id;

                    const frontendSession = chatHistoryService.convertBackendSessionToFrontend(backendSession);
                    set({ currentSession: frontendSession });

                    chatHistoryService.saveSessionToLocal(frontendSession);
                    refreshSessions();

                    session = frontendSession;
                } catch (error) {
                    console.error('ChatStore: Error creating new backend session:', error);
                    const errorMessage: Message = {
                        id: Date.now() + 1,
                        type: 'assistant',
                        content: 'Failed to create new session. Please try again.',
                        timestamp: new Date()
                    };

                    set({ 
                        messages: [...optimisticMessages, errorMessage],
                        isLoading: false
                    });
                    return;
                }
            } else {
                sessionId = parseInt(session.id);
            }

            try {
                const backendMessages = await chatHistoryService.sendMessageToSession(sessionId, content.trim());
                console.log('Backend returned messages:', backendMessages.length);

                const frontendMessages = backendMessages.map(msg =>
                    chatHistoryService.convertBackendMessageToFrontend(msg)
                );

                // Backend returns new messages (should be user + AI response)
                // We already have the user message, so extract only the AI response
                const aiResponse = frontendMessages.find(msg => msg.type === 'assistant');
                
                let finalMessages: Message[];
                if (aiResponse) {
                    // Add only the AI response to our optimistic messages
                    finalMessages = [...optimisticMessages, aiResponse];
                } else {
                    // Fallback: use all backend messages if structure is different
                    finalMessages = isNewSession ? frontendMessages : [...messages, ...frontendMessages];
                }

                set({ 
                    messages: finalMessages, 
                    isLoading: false,
                    isChatMode: finalMessages.length > 0
                });

                if (session) {
                    chatHistoryService.updateSession(session.id, finalMessages);
                }
            } catch (error) {
                console.error('ChatStore: Error sending message to backend:', error);

                const errorMessage: Message = {
                    id: Date.now() + 1,
                    type: 'assistant',
                    content: 'Sorry, there was an error connecting to the server. Please try again.',
                    timestamp: new Date()
                };

                set({ 
                    messages: [...optimisticMessages, errorMessage],
                    isLoading: false
                });

                if (session) {
                    chatHistoryService.updateSession(session.id, [...optimisticMessages, errorMessage]);
                }
            }
        } catch (error) {
            console.error('ChatStore: Error sending message:', error);
            set({ isLoading: false });
        }
    },

    refreshSessions: () => {
        console.log('Refreshing sessions...');
        window.dispatchEvent(new CustomEvent('refreshSessions'));
        console.log('refreshSessions event dispatched');
    },

    clearSession: () => {
        set({
            currentSession: null,
            messages: [],
            draft: '',
            isChatMode: false // ✅ Reset to false
        });
    },
}));