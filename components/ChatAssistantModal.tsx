import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import CloseIcon from './icons/CloseIcon';
import ChatAssistantIcon from './icons/ChatAssistantIcon';
import SendIcon from './icons/SendIcon';

interface ChatAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isSending: boolean;
}

const ChatAssistantModal: React.FC<ChatAssistantModalProps> = ({ isOpen, onClose, messages, onSendMessage, isSending }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
        setTimeout(scrollToBottom, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isSending) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-slate-50 rounded-lg shadow-2xl w-full max-w-2xl h-[85vh] flex flex-col">
        <header className="p-4 border-b flex justify-between items-center bg-white rounded-t-lg">
          <div className="flex items-center space-x-3">
            <ChatAssistantIcon className="w-7 h-7 text-blue-600" />
            <h2 className="text-xl font-bold text-slate-800">Assistente de Saúde IA</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800" aria-label="Fechar chat">
            <CloseIcon className="w-6 h-6" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-end gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'model' && <span className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-blue-500 text-white"><ChatAssistantIcon className="w-5 h-5"/></span>}
              <div
                className={`max-w-md lg:max-w-lg p-3 rounded-lg whitespace-pre-wrap ${
                  msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-slate-700 rounded-bl-none'
                } ${
                  msg.role === 'error' ? 'bg-red-100 text-red-800 border border-red-200' : 'shadow-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {isSending && (
             <div className="flex items-end gap-3 justify-start">
               <span className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-blue-500 text-white"><ChatAssistantIcon className="w-5 h-5"/></span>
               <div className="max-w-md lg:max-w-lg p-3 rounded-lg bg-white text-slate-700 rounded-bl-none shadow-sm flex items-center space-x-2">
                 <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                 <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                 <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </main>
        
        <footer className="p-4 bg-white border-t rounded-b-lg">
            <form onSubmit={handleSend} className="flex items-center space-x-3">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Pergunte algo sobre sua saúde..."
                    className="flex-1 block w-full px-4 py-2 bg-slate-100 border border-slate-300 rounded-full shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    disabled={isSending}
                    aria-label="Sua mensagem para o assistente de IA"
                />
                <button
                    type="submit"
                    disabled={!input.trim() || isSending}
                    className="inline-flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                    aria-label="Enviar mensagem"
                >
                    <SendIcon className="w-5 h-5" />
                </button>
            </form>
        </footer>
      </div>
    </div>
  );
};

export default ChatAssistantModal;
