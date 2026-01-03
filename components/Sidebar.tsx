import React, { useState } from 'react';
import { Plus, MessageSquare, Key, Menu, X, ChevronRight } from 'lucide-react';
import { ChatSession } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  chats: ChatSession[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  apiKey,
  onApiKeyChange,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat
}) => {
  const [showKeyInput, setShowKeyInput] = useState(false);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-30 w-[280px] bg-claude-sidebar border-r border-claude-border
          transform transition-transform duration-300 ease-in-out flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static
        `}
      >
        <div className="p-4 flex flex-col h-full">
          {/* Logo / Header area */}
          <div className="flex items-center justify-between mb-6 px-2">
            <h1 className="font-serif text-xl font-bold text-claude-text tracking-tight">
              Gemini Chat
            </h1>
            <button onClick={onClose} className="lg:hidden p-1 hover:bg-black/5 rounded">
              <X size={20} />
            </button>
          </div>

          {/* New Chat Button */}
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-center gap-2 bg-claude-accent hover:bg-[#c66a4b] text-white py-3 px-4 rounded-lg font-medium transition-colors mb-6 shadow-sm"
          >
            <Plus size={18} />
            <span>Nový chat</span>
          </button>

          {/* Chat History List */}
          <div className="flex-1 overflow-y-auto -mx-2 px-2 space-y-1">
            <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2 px-3">
              História
            </div>
            {chats.length === 0 ? (
              <p className="text-sm text-stone-400 px-3 italic">Žiadne predchádzajúce chaty</p>
            ) : (
              chats.sort((a, b) => b.updatedAt - a.updatedAt).map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => {
                    onSelectChat(chat.id);
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={`
                    w-full text-left p-3 rounded-lg text-sm transition-colors flex items-center gap-3 group
                    ${activeChatId === chat.id 
                      ? 'bg-white shadow-sm ring-1 ring-stone-200 text-stone-800' 
                      : 'text-stone-600 hover:bg-black/5'
                    }
                  `}
                >
                  <MessageSquare size={16} className={activeChatId === chat.id ? 'text-claude-accent' : 'text-stone-400'} />
                  <span className="truncate flex-1">{chat.title}</span>
                  {activeChatId === chat.id && <ChevronRight size={14} className="text-stone-400" />}
                </button>
              ))
            )}
          </div>

          {/* User / Settings Area */}
          <div className="mt-auto pt-4 border-t border-claude-border">
            <div className="bg-white rounded-lg border border-claude-border overflow-hidden">
                <button 
                    onClick={() => setShowKeyInput(!showKeyInput)}
                    className="w-full flex items-center justify-between p-3 hover:bg-stone-50 transition-colors"
                >
                    <div className="flex items-center gap-2 text-stone-700">
                        <Key size={16} />
                        <span className="text-sm font-medium">API Kľúč</span>
                    </div>
                    <span className="text-xs text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">
                        {apiKey ? 'Nastavený' : 'Chýba'}
                    </span>
                </button>
                
                {showKeyInput && (
                    <div className="p-3 bg-stone-50 border-t border-claude-border">
                        <p className="text-xs text-stone-500 mb-2">
                            Vložte svoj Google Gemini API kľúč. Kľúč sa neukladá na server.
                        </p>
                        <input
                            type="password"
                            value={apiKey}
                            onChange={(e) => onApiKeyChange(e.target.value)}
                            placeholder="AIzaSy..."
                            className="w-full bg-white border border-stone-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-claude-accent"
                        />
                    </div>
                )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
