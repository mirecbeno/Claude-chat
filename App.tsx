import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { ChatSession, Message } from './types';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const activeChat = chats.find(c => c.id === activeChatId) || null;

  const handleApiKeyChange = (key: string) => {
    setApiKey(key);
    geminiService.initialize(key);
  };

  const createNewChat = useCallback(() => {
    const newChat: ChatSession = {
      id: uuidv4(),
      title: 'Nový chat',
      messages: [],
      updatedAt: Date.now(),
      model: 'gemini-3-flash-preview', // Default model
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    return newChat.id;
  }, []);

  const handleModelChange = (modelId: string) => {
      if (activeChatId) {
          setChats(prev => prev.map(chat => 
              chat.id === activeChatId ? { ...chat, model: modelId } : chat
          ));
      }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !apiKey) {
        if (!apiKey) alert("Prosím, zadajte najskôr API kľúč v menu.");
        return;
    }

    let currentChatId = activeChatId;
    if (!currentChatId) {
      currentChatId = createNewChat();
    }

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    // Update UI immediately with user message
    setChats(prev => prev.map(chat => {
      if (chat.id === currentChatId) {
        return {
          ...chat,
          messages: [...chat.messages, userMessage],
          updatedAt: Date.now()
        };
      }
      return chat;
    }));

    setInput('');
    setIsLoading(true);

    try {
      // Create a placeholder message for AI
      const aiMessageId = Date.now();
      const initialAiMessage: Message = {
        role: 'model',
        content: '',
        timestamp: aiMessageId,
      };

      setChats(prev => prev.map(chat => {
        if (chat.id === currentChatId) {
          return {
            ...chat,
            messages: [...chat.messages, initialAiMessage]
          };
        }
        return chat;
      }));

      // Get current chat history (excluding the AI placeholder we just added)
      const currentChat = chats.find(c => c.id === currentChatId);
      const history = currentChat ? [...currentChat.messages, userMessage] : [userMessage];
      // Use the chat's selected model or fallback
      const modelToUse = currentChat?.model || 'gemini-3-flash-preview';

      // Stream response
      let fullResponse = "";
      const stream = geminiService.streamResponse(history, input, modelToUse);

      for await (const chunk of stream) {
        fullResponse += chunk;
        
        setChats(prev => prev.map(chat => {
          if (chat.id === currentChatId) {
            const msgs = [...chat.messages];
            // Update the last message (which is our AI placeholder)
            const lastMsgIndex = msgs.length - 1;
            if (msgs[lastMsgIndex].role === 'model') {
                msgs[lastMsgIndex] = {
                    ...msgs[lastMsgIndex],
                    content: fullResponse
                };
            }
            return { ...chat, messages: msgs };
          }
          return chat;
        }));
      }

      // Generate title if it's the first exchange
      if (history.length <= 1) {
          geminiService.generateTitle(input).then(title => {
              setChats(prev => prev.map(chat => 
                  chat.id === currentChatId ? { ...chat, title } : chat
              ));
          });
      }

    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
          role: 'model',
          content: 'Ospravedlňujeme sa, ale nastala chyba pri komunikácii s API. Skontrolujte prosím váš API kľúč.',
          timestamp: Date.now()
      };
      
      setChats(prev => prev.map(chat => {
          if (chat.id === currentChatId) {
              return { ...chat, messages: [...chat.messages, errorMessage] };
          }
          return chat;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-claude-bg text-stone-900 font-sans antialiased overflow-hidden">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        apiKey={apiKey}
        onApiKeyChange={handleApiKeyChange}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={setActiveChatId}
        onNewChat={createNewChat}
      />
      <ChatArea
        session={activeChat}
        input={input}
        isLoading={isLoading}
        onInputChange={setInput}
        onSend={handleSendMessage}
        onSidebarOpen={() => setIsSidebarOpen(true)}
        onModelChange={handleModelChange}
      />
    </div>
  );
};

export default App;
