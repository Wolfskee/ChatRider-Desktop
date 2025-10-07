import ShowUp from '@/components/animation/ShowUp';
import Header from '@/features/dialogs/Header';
import CardGrid from '@/features/dialogs/CardGrid';
import ChatView from '@/features/dialogs/ChatView';
import Composer from '@/features/dialogs/Composer';
import ChatErrorBoundary from '@/components/ChatErrorBoundary';
import { useChatStore } from '@/store/useChatStore';
import { useEffect } from 'react';

export default function DialogsPage() {
  const messages = useChatStore((state) => state.messages);
  const draft = useChatStore((state) => state.draft);
  const setDraft = useChatStore((state) => state.setDraft);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const isLoading = useChatStore((state) => state.isLoading);
  const isChatMode = useChatStore((state) => state.isChatMode);

  useEffect(() => {
    console.log('DialogsPage render - isChatMode:', isChatMode, 'messages length:', messages.length);
  }, [messages])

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