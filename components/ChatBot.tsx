import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, X, MessageSquare, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types';
import { geminiService } from '../services/geminiService';

interface ChatBotProps {
  initialContextSet: boolean;
}

export const ChatBot: React.FC<ChatBotProps> = ({ initialContextSet }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  // Initial greeting
  useEffect(() => {
    if (isOpen && messages.length === 0) {
        setMessages([{
            id: 'init',
            role: 'model',
            text: initialContextSet 
                ? "I've analyzed the document. How can I help you refine this agenda or answer questions about the content?" 
                : "Hi! Upload a document to get started, or ask me general questions about meeting planning.",
            timestamp: Date.now()
        }]);
    }
  }, [isOpen, initialContextSet]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const responseText = await geminiService.sendMessage(inputValue);

    const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
    };

    setMessages(prev => [...prev, modelMsg]);
    setIsTyping(false);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg shadow-indigo-500/30 flex items-center justify-center transition-transform hover:scale-105 z-50"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}

      {/* Chat Interface Panel */}
      <div className={`
        fixed bottom-6 right-6 w-96 h-[600px] max-h-[80vh] 
        bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50
        transition-all duration-300 origin-bottom-right
        ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}
      `}>
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 bg-zinc-900 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <h3 className="font-semibold text-zinc-100">Meeting Assistant</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                <X className="w-5 h-5" />
            </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/30">
            {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                        ${msg.role === 'model' ? 'bg-indigo-600/20 text-indigo-400' : 'bg-zinc-700 text-zinc-300'}
                    `}>
                        {msg.role === 'model' ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>
                    <div className={`
                        p-3 rounded-2xl text-sm max-w-[80%]
                        ${msg.role === 'model' 
                            ? 'bg-zinc-800 text-zinc-200 rounded-tl-none' 
                            : 'bg-indigo-600 text-white rounded-tr-none'}
                    `}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {isTyping && (
                 <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-zinc-800 p-3 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce delay-100"></div>
                        <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce delay-200"></div>
                    </div>
                 </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask about the agenda..."
                    className="flex-1 bg-zinc-800 border-transparent focus:border-indigo-500 focus:ring-0 rounded-xl px-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all"
                />
                <button 
                    onClick={handleSend}
                    disabled={!inputValue.trim() || isTyping}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-xl transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
        </div>
      </div>
    </>
  );
};