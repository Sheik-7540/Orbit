import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
  currentUserId: string;
  onSendMessage: (text: string) => void;
  typingUsers?: string[]; // display who else is typing inside room
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  currentUserId,
  onSendMessage,
  typingUsers = []
}) => {
  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
      {/* Chat header */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="font-bold text-sm text-zinc-100">Live Workspace Channel</h3>
        </div>
        <span className="text-[10px] text-indigo-400 font-semibold px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded">
          Real-time Socket.IO
        </span>
      </div>

      {/* Messages area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => {
          const isMe = msg.senderId === currentUserId;
          return (
            <div key={msg.id || index} className={`flex gap-3 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
              <img
                src={msg.senderPhoto}
                alt={msg.senderName}
                className="h-8 w-8 rounded-full shrink-0 border border-zinc-800"
              />
              <div>
                <div className={`flex items-baseline gap-2 mb-1 ${isMe ? 'justify-end' : ''}`}>
                  <span className="text-xs font-semibold text-zinc-200">{msg.senderName}</span>
                  <span className="text-[9px] text-zinc-500">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    isMe
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={chatBottomRef} />
      </div>

      {/* Typing indicator */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-1.5 text-[11px] text-zinc-500 flex items-center gap-1.5 italic bg-zinc-900/10">
          <div className="flex gap-0.5 items-center h-2">
            <span className="h-1 w-1 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="h-1 w-1 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="h-1 w-1 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span>{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...</span>
        </div>
      )}

      {/* Message input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-zinc-800 bg-zinc-900/20 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Send an instant message to your team..."
          className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 text-xs text-zinc-200 rounded-lg px-3.5 py-2.5 outline-none transition-all placeholder:text-zinc-600"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-lg transition-colors flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
