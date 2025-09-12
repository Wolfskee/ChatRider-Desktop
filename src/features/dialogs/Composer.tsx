import { Button, Input } from '@heroui/react';
import { Paperclip, Mic, Send } from 'lucide-react';
import { useState, useRef, type KeyboardEvent } from 'react';

interface ComposerProps {
  draft: string;
  setDraft: (value: string) => void;
  onSend: () => void;
}

export default function Composer({ draft, setDraft, onSend }: ComposerProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
        <Input
          ref={inputRef}
          value={draft}
          onValueChange={setDraft}
          onKeyPress={handleKeyPress}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Send a message"
          variant="flat"
          className="flex-1"
          classNames={{
            input: "text-sm",
            inputWrapper: "bg-transparent shadow-none border-none"
          }}
          aria-label="Message input"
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

