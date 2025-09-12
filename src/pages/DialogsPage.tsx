import ShowUp from '@/components/animation/ShowUp';
import Header from '@/features/dialogs/Header';
import CardGrid from '@/features/dialogs/CardGrid';
import ChatView from '@/features/dialogs/ChatView';
import Composer from '@/features/dialogs/Composer';
import type { Message } from '@/types/dialogsTypes';
import { useState } from 'react';

export default function DialogsPage() {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  
  // 进入聊天态的条件：只有messages非空时才进入聊天模式
  const isChatMode = messages.length > 0;

  const handleSendMessage = () => {
    if (draft.trim()) {
      const newMessage: Message = {
        id: Date.now(),
        type: 'user',
        content: draft.trim(),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newMessage]);
      setDraft('');
      
      // 这里可以添加发送到后端的逻辑
      // 模拟AI回复
      setTimeout(() => {
        const aiMessage: Message = {
          id: Date.now() + 1,
          type: 'assistant',
          content: '这是一个模拟的AI回复。实际应用中这里会调用AI服务。',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
      }, 1000);
    }
  };

  return (
    <ShowUp>
      <div className="w-full h-full flex flex-col">
        {/* 行1: Header */}
        <Header />
        
        {/* 行2: 版本行 */}
        <div className="text-center mt-2">
          <p className="text-sm text-default-500">Ver 4.0 Mar 14</p>
        </div>
        
        {/* 行3: 主区 - 根据状态切换 */}
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          {isChatMode ? (
            <ChatView messages={messages} />
          ) : (
            <CardGrid />
          )}
        </div>
        
        {/* 行4: 底部输入栏 */}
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