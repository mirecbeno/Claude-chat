import React, { useRef, useEffect } from 'react';
import { Send, User, Bot, ChevronDown, Sparkles } from 'lucide-react';
import { Message, ChatSession } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatAreaProps {
  session: ChatSession | null;
  input: string;
  isLoading: boolean;
  onInputChange: (val: string) => void;
  onSend: () => void;
  onSidebarOpen: () => void;
  onModelChange: (model: string) => void;
}

const AVAILABLE_MODELS = [
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash' },
  { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
];

// Extracted Component: ModelSelector
interface ModelSelectorProps {
  model: string;
  onModelChange: (model: string) => void;
  className?: string;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({ model, onModelChange, className = "" }) => (
  <div className={`relative inline-block ${className}`}>
    <select
      value={model}
      onChange={(e) => onModelChange(e.target.value)}
      className="appearance-none bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-medium py-1.5 pl-3 pr-8 rounded-md cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-claude-accent/20"
    >
      {AVAILABLE_MODELS.map(m => (
        <option key={m.id} value={m.id}>{m.name}</option>
      ))}
    </select>
    <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none" />
  </div>
);

// Extracted Component: InputBox
interface InputBoxProps {
  input: string;
  onInputChange: (val: string) => void;
  onSend: () => void;
  isLoading: boolean;
  centered?: boolean;
}

const InputBox: React.FC<InputBoxProps> = ({ input, onInputChange, onSend, isLoading, centered = false }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const maxHeight = centered ? 300 : 200;
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`;
    }
  }, [input, centered]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className={`
      relative bg-white rounded-xl border border-stone-200 ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-claude-accent/20 transition-all shadow-sm
      ${centered ? 'max-w-2xl mx-auto w-full' : 'max-w-3xl mx-auto'}
    `}>
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Napíšte správu..."
        disabled={isLoading}
        className={`
          w-full bg-transparent border-0 focus:ring-0 resize-none py-4 pl-4 pr-12 text-stone-800 placeholder:text-stone-400
          ${centered ? 'min-h-[120px] text-lg' : 'max-h-48'}
        `}
        rows={1}
      />
      <button
        onClick={onSend}
        disabled={!input.trim() || isLoading}
        className={`
          absolute right-3 bottom-3 p-2 rounded-lg transition-all duration-200
          ${input.trim() && !isLoading
            ? 'bg-claude-accent text-white hover:bg-[#c66a4b]' 
            : 'bg-stone-100 text-stone-300 cursor-not-allowed'
          }
        `}
      >
        {isLoading ? <div className="animate-spin w-5 h-5 border-2 border-white/50 border-t-white rounded-full"/> : <Send size={18} />}
      </button>
    </div>
  );
};

export const ChatArea: React.FC<ChatAreaProps> = ({
  session,
  input,
  isLoading,
  onInputChange,
  onSend,
  onSidebarOpen,
  onModelChange
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [session?.messages]);

  // --- RENDER NO SESSION ---
  if (!session) {
    return (
        <div className="flex-1 flex flex-col h-full bg-claude-bg relative">
            <button 
                onClick={onSidebarOpen}
                className="lg:hidden absolute top-4 left-4 p-2 text-stone-600 hover:bg-stone-200 rounded-md"
            >
                <div className="w-6 h-0.5 bg-current mb-1"></div>
                <div className="w-6 h-0.5 bg-current mb-1"></div>
                <div className="w-6 h-0.5 bg-current"></div>
            </button>
            <div className="flex-1 flex flex-col items-center justify-center text-stone-400 p-8 text-center">
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-4">
                    <Bot size={32} className="text-stone-300" />
                </div>
                <p className="font-serif text-lg text-stone-500">Vyberte chat alebo vytvorte nový pre začiatok.</p>
            </div>
        </div>
    );
  }

  // --- RENDER NEW CHAT (CENTERED INPUT) ---
  if (session.messages.length === 0) {
    return (
      <main className="flex-1 flex flex-col h-full bg-claude-bg relative overflow-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden h-14 border-b border-claude-border flex items-center px-4 bg-claude-bg absolute top-0 w-full z-10">
          <button onClick={onSidebarOpen} className="p-2 -ml-2 mr-2 text-stone-600">
             <div className="w-5 h-0.5 bg-current mb-1"></div>
             <div className="w-5 h-0.5 bg-current mb-1"></div>
             <div className="w-5 h-0.5 bg-current"></div>
          </button>
          <span className="font-semibold text-stone-700">Nový chat</span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-3xl mx-auto w-full">
            <div className="mb-8 flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-white border border-stone-200 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                    <Sparkles size={32} className="text-claude-accent" />
                </div>
                <h2 className="font-serif text-3xl text-stone-800 mb-2 font-medium">Ako vám môžem pomôcť?</h2>
            </div>
            
            <div className="w-full max-w-2xl space-y-4">
                <div className="flex justify-center">
                    <ModelSelector 
                      model={session.model || 'gemini-3-flash-preview'} 
                      onModelChange={onModelChange} 
                    />
                </div>
                <InputBox 
                  input={input} 
                  onInputChange={onInputChange} 
                  onSend={onSend} 
                  isLoading={isLoading} 
                  centered={true} 
                />
                <div className="text-center">
                   <p className="text-xs text-stone-400">
                      Gemini môže robiť chyby. Zvážte overenie dôležitých informácií.
                   </p>
                </div>
            </div>
        </div>
      </main>
    );
  }

  // --- RENDER ACTIVE CHAT (BOTTOM INPUT) ---
  return (
    <main className="flex-1 flex flex-col h-full bg-claude-bg relative overflow-hidden">
      {/* Header */}
      <div className="h-14 border-b border-claude-border flex items-center justify-between px-4 bg-claude-bg z-10 sticky top-0">
        <div className="flex items-center overflow-hidden">
            <button onClick={onSidebarOpen} className="lg:hidden p-2 -ml-2 mr-2 text-stone-600">
                <div className="w-5 h-0.5 bg-current mb-1"></div>
                <div className="w-5 h-0.5 bg-current mb-1"></div>
                <div className="w-5 h-0.5 bg-current"></div>
            </button>
            <span className="font-semibold text-stone-700 truncate mr-3">{session.title}</span>
        </div>
        <ModelSelector 
            model={session.model || 'gemini-3-flash-preview'} 
            onModelChange={onModelChange} 
        />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
        <div className="max-w-3xl mx-auto space-y-8 pb-4">
          {session.messages.map((msg, index) => (
            <div 
                key={index} 
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
                {msg.role === 'model' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-claude-accent text-white flex items-center justify-center mt-1">
                        <Bot size={18} />
                    </div>
                )}

                <div className={`
                    max-w-[85%] md:max-w-[80%] rounded-2xl p-4
                    ${msg.role === 'user' 
                        ? 'bg-[#EAE7DF] text-stone-800 rounded-tr-sm' 
                        : 'bg-transparent text-stone-800 px-0 md:px-2'
                    }
                `}>
                    {msg.role === 'user' ? (
                        <div className="whitespace-pre-wrap font-sans text-[15px] leading-relaxed">
                            {msg.content}
                        </div>
                    ) : (
                        <div className="font-serif text-[16px] leading-7">
                             <MarkdownRenderer content={msg.content} />
                        </div>
                    )}
                </div>

                {msg.role === 'user' && (
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-stone-300 text-stone-600 flex items-center justify-center mt-1">
                        <User size={18} />
                    </div>
                )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 md:p-6 bg-claude-bg">
        <InputBox 
          input={input} 
          onInputChange={onInputChange} 
          onSend={onSend} 
          isLoading={isLoading} 
          centered={false} 
        />
        <div className="text-center mt-2">
            <p className="text-xs text-stone-400">
                Gemini môže robiť chyby. Zvážte overenie dôležitých informácií.
            </p>
        </div>
      </div>
    </main>
  );
};
