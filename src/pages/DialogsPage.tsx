import ShowUp from '@/components/animation/ShowUp';
import Header from '@/features/dialogs/Header';
import CardGrid from '@/features/dialogs/CardGrid';
import ChatView from '@/features/dialogs/ChatView';
import Composer from '@/features/dialogs/Composer';
import ChatErrorBoundary from '@/components/ChatErrorBoundary';
import { useChat } from '@/contexts/ChatContext';

export default function DialogsPage() {
  const { messages, draft, setDraft, sendMessage, isChatMode, isLoading } = useChat();
  
  console.log('DialogsPage render - isChatMode:', isChatMode, 'messages length:', messages.length);

  const handleSendMessage = () => {
    if (draft.trim()) {
      sendMessage(draft);
    }
  };

  return (
    <ShowUp>
      <div className="w-full h-full flex flex-col">
        {/* row 1: Header */}
        <Header />
        
        {/* row 2: version row */}
        <div className="text-center mt-2">
          <p className="text-sm text-default-500">Ver 4.0 Mar 14</p>
        </div>
        
        {/* row 3: main area - switch according to the state */}
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          {isChatMode ? (
            <ChatErrorBoundary>
              <ChatView messages={messages} isLoading={isLoading} />
            </ChatErrorBoundary>
          ) : (
            <CardGrid />
          )}
        </div>
        
        {/* row 4: bottom input bar */}
        <div className="flex justify-center pb-8">
          <Composer 
            draft={draft}
            setDraft={setDraft}
            onSend={handleSendMessage}
          />
        </div>
      </div>
    </ShowUp>
  );
}