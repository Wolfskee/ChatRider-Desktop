import { Button, Textarea } from '@heroui/react';
import { Paperclip, Mic, Send } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { KeyboardEvent } from 'react';

interface ComposerProps {
  draft: string;
  setDraft: (value: string) => void;
  onSend: () => void;
}

export default function Composer({ draft, setDraft, onSend }: ComposerProps) {
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // auto adjust textarea height
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = 200; // max height limit
      textarea.style.height = Math.min(scrollHeight, maxHeight) + 'px';
    }
  };

  // when content changes, adjust height
  useEffect(() => {
    adjustTextareaHeight();
  }, [draft]);

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleVoiceClick = () => {
    // voice input function
    console.log('Voice input clicked');
  };

  const handleAttachClick = () => {
    // attachment function
    console.log('Attach clicked');
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div
        className={`relative flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200 ${
          isFocused
            ? 'border-primary-500 bg-white shadow-lg'
            : 'border-default-200 bg-default-50 hover:border-default-300'
        }`}
      >
        {/* attachment button */}
        <Button
          isIconOnly
          variant="light"
          size="sm"
          onPress={handleAttachClick}
          className="text-default-500 hover:text-default-700"
          aria-label="Attach file"
        >
          <Paperclip size={18} />
        </Button>

        {/* input box */}
        <Textarea
          ref={textareaRef}
          value={draft}
          onValueChange={setDraft}
          onKeyPress={handleKeyPress}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Send a message"
          variant="flat"
          className="flex-1 min-h-[24px] max-h-[200px]"
          classNames={{
            input: "text-sm resize-none",
            inputWrapper: "bg-transparent shadow-none border-none p-0"
          }}
          aria-label="Message input"
          minRows={1}
          maxRows={8}
        />

        {/* right button group */}
        <div className="flex items-center gap-2">
          {/* voice button */}
          <Button
            isIconOnly
            variant="light"
            size="sm"
            onPress={handleVoiceClick}
            className="text-default-500 hover:text-default-700"
            aria-label="Voice input"
          >
            <Mic size={18} />
          </Button>

          {/* send button */}
          <Button
            isIconOnly
            color="primary"
            size="sm"
            onPress={onSend}
            isDisabled={!draft.trim()}
            className="rounded-xl"
            aria-label="Send message"
          >
            <Send size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}

