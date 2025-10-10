import { Card, CardBody, CircularProgress } from '@heroui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { Message } from '@/types/dialogsTypes';

interface ChatViewProps {
  messages: Message[];
  isLoading?: boolean;
}

export default function ChatView({ messages, isLoading = false }: ChatViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Validate messages prop
  if (!Array.isArray(messages)) {
    console.error('ChatView: messages prop is not an array:', messages);
    return (
      <div className="w-full max-w-4xl mx-auto p-4">
        <div className="text-center text-danger-500">
          Message data format error
        </div>
      </div>
    );
  }

  // auto scroll to the bottom
  useEffect(() => {
    try {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
      console.error('ChatView: Error scrolling to bottom:', error);
    }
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
          {messages.map((message) => {
            // Validate message structure
            if (!message || typeof message !== 'object') {
              console.error('ChatView: Invalid message object:', message);
              return null;
            }

            const { id, type, content, timestamp } = message;
            
            // Validate required fields
            if (!id || !type || !content || !timestamp) {
              console.error('ChatView: Message missing required fields:', message);
              return null;
            }

            // Validate message type
            if (type !== 'user' && type !== 'assistant') {
              console.error('ChatView: Invalid message type:', type);
              return null;
            }

            try {
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, scale: 0.98, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] ${
                      type === 'user'
                        ? 'bg-primary-500 text-white rounded-2xl rounded-br-md px-4 py-3'
                        : 'bg-white border border-default-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {String(content)}
                    </p>
                    <p className={`text-xs mt-1 ${
                      type === 'user' ? 'text-primary-100' : 'text-default-500'
                    }`}>
                      {timestamp instanceof Date 
                        ? timestamp.toLocaleTimeString() 
                        : new Date(timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </motion.div>
              );
            } catch (error) {
              console.error('ChatView: Error rendering message:', error, message);
              return (
                <div key={id} className="flex justify-center">
                  <div className="bg-danger-50 border border-danger-200 rounded px-4 py-2 text-danger-600 text-sm">
                    Message rendering error
                  </div>
                </div>
              );
            }
          })}
        </AnimatePresence>

        {/* loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex justify-start"
          >
            <Card className="bg-white border border-default-200 rounded-2xl rounded-bl-md shadow-sm">
              <CardBody className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <CircularProgress 
                    size="sm" 
                    color="primary" 
                    aria-label="AI is thinking..."
                  />
                  <span className="text-sm text-default-500">
                    AI is thinking...
                  </span>
                </div>
              </CardBody>
            </Card>
          </motion.div>
        )}

        {/* scroll anchor */}
        <div ref={messagesEndRef} />
      </div>
    </motion.div>
  );
}
