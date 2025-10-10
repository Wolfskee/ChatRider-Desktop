import { useState, useEffect } from 'react';
import { Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Divider } from '@heroui/react';
import { MessageCircleMore, Plus, Trash2, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { chatHistoryService, type ChatSession } from '@/services/chatHistoryService';

interface ChatHistoryMenuProps {
  isCollapsed: boolean;
  onNewChat: () => void;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession?: (sessionId: string) => void;
}

export default function ChatHistoryMenu({ isCollapsed, onNewChat, onSelectSession, onDeleteSession }: ChatHistoryMenuProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Load sessions from backend
  const loadSessions = async () => {
    setLoading(true);
    try {
      // First try to get session list from backend
      const backendSessions = await chatHistoryService.getBackendSessions();
      console.log('Backend sessions:', backendSessions);
      
      if (backendSessions.length > 0) {
        // Convert backend session format to frontend format
        const frontendSessions = backendSessions.map(session => 
          chatHistoryService.convertBackendSessionToFrontend(session)
        );
        console.log('Frontend sessions from backend:', frontendSessions);
        setSessions(frontendSessions);
      } else {
        // If backend has no sessions, load from local storage
        const localSessions = chatHistoryService.getAllSessions();
        console.log('Local sessions:', localSessions);
        setSessions(localSessions);
      }
    } catch (error) {
      console.error('Error loading sessions from backend:', error);
      // If backend call fails, load from local storage
      const localSessions = chatHistoryService.getAllSessions();
      console.log('Local sessions (fallback):', localSessions);
      setSessions(localSessions);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
    
    // Listen for storage changes (when sessions are updated in other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'chatSessions') {
        loadSessions();
      }
    };
    
    // Listen for custom refresh event
    const handleRefreshSessions = () => {
      console.log('Received refreshSessions event');
      loadSessions();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('refreshSessions', handleRefreshSessions);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('refreshSessions', handleRefreshSessions);
    };
  }, []);

  const handleNewChat = () => {
    onNewChat();
    setIsOpen(false);
    navigate('/dialogs');
  };

  const handleSessionSelect = (sessionId: string) => {
    onSelectSession(sessionId);
    setIsOpen(false);
    navigate('/dialogs');
  };


  if (isCollapsed) {
    return (
      <Button
        variant='light'
        color='primary'
        isIconOnly
        onPress={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-3 py-2 transition-colors hover:bg-default-100 justify-center"
        aria-label="Chat History"
      >
        <MessageCircleMore size={20} className="text-default-600 flex-shrink-0" />
      </Button>
    );
  }

  return (
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen} placement="right-start">
      <DropdownTrigger>
        <Button
          variant='light'
          color='primary'
          onPress={() => setIsOpen(!isOpen)}
          className="w-full flex items-center gap-3 px-3 py-2 transition-colors hover:bg-default-100 justify-start"
          aria-label="Chat History"
        >
          <MessageCircleMore size={20} className="text-default-600 flex-shrink-0" />
          <span className="text-default-700 flex-1 text-left">Dialogs</span>
          <ChevronDown
            size={16}
            className={`text-default-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </Button>
      </DropdownTrigger>
      
      <DropdownMenu 
        aria-label="Chat History Menu"
        className="max-w-xs"
        itemClasses={{
          base: "gap-3",
        }}
      >
        <DropdownItem
          key="new-chat"
          onPress={handleNewChat}
          startContent={<Plus size={16} />}
          className="text-primary-600"
        >
          New Chat
        </DropdownItem>
        
        {loading ? (
          <DropdownItem key="loading" isDisabled>
            <span className="text-default-400 text-sm">Loading sessions...</span>
          </DropdownItem>
        ) : sessions.length > 0 ? (
          <>
            <Divider />
            {sessions.slice(0, 10).map((session) => (
              <DropdownItem
                key={session.id}
                onPress={() => handleSessionSelect(session.id)}
                className="flex items-center justify-between group"
                textValue={session.title}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{session.title}</p>
                  <p className="text-xs text-default-500">
                    {session.messages.length} messages
                  </p>
                </div>
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  color="danger"
                  onPress={() => {
                    if (window.confirm(`Are you sure you want to delete "${session.title}"?`)) {
                      if (onDeleteSession) {
                        onDeleteSession(session.id);
                      } else {
                        // Fallback to local deletion
                        chatHistoryService.deleteSession(session.id);
                        setSessions(prev => prev.filter(s => s.id !== session.id));
                      }
                    }
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label={`Delete ${session.title}`}
                >
                  <Trash2 size={14} />
                </Button>
              </DropdownItem>
            ))}
          </>
        ) : (
          <DropdownItem key="no-history" isDisabled>
            <span className="text-default-400 text-sm">No chat history</span>
          </DropdownItem>
        )}
      </DropdownMenu>
    </Dropdown>
  );
}
