import { Card, CardBody } from '@heroui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { Message } from '@/types/dialogsTypes';

interface ChatViewProps {
  messages: Message[];
}

export default function ChatView({ messages }: ChatViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // auto scroll to the bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-4xl mx-auto"
    >
      <div className="space-y-4">
        {/* empty state hint */}
        {messages.length === 0 && (
          <Card className="border border-default-200 rounded-2xl">
            <CardBody className="text-center py-8">
              <p className="text-default-500 text-sm">
                Now start the conversation. Your questions will be displayed here, and replace the three columns of the main page.
              </p>
            </CardBody>
          </Card>
        )}

        {/* message list */}
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              transition={{ duration: 0.2 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
               <div
                 className={`max-w-[80%] ${
                   message.type === 'user'
                     ? 'bg-primary-500 text-white rounded-2xl rounded-br-md px-4 py-3'
                     : 'bg-white border border-default-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm'
                 }`}
               >
                 <p className="text-sm leading-relaxed whitespace-pre-wrap">
                   {message.content}
                 </p>
                 <p className={`text-xs mt-1 ${
                   message.type === 'user' ? 'text-primary-100' : 'text-default-500'
                 }`}>
                   {message.timestamp.toLocaleTimeString()}
                 </p>
               </div>
            </motion.div>
          ))}
        </AnimatePresence>


        {/* scroll anchor */}
        <div ref={messagesEndRef} />
      </div>
    </motion.div>
  );
}
