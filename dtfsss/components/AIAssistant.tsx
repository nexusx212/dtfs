
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { IconAIAssistant, IconSend, IconX, IconLink } from '../constants.tsx';
import { streamChat } from '../services/geminiService.ts';

interface Message {
  role: 'user' | 'model';
  text: string;
  sources?: { web: { uri: string; title: string } }[];
}

const AIAssistant: React.FC = () => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const QUICK_ACTIONS = t('aiAssistant.quickActions', { returnObjects: true }) as string[];

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = useCallback(async (messageText: string) => {
        if (!messageText.trim()) return;

        const userMessage: Message = { role: 'user', text: messageText };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const history = messages.map(msg => ({
            role: msg.role,
            parts: [{ text: msg.text }]
        }));

        try {
            const stream = streamChat(history, messageText);
            let fullResponse = '';
            const sourceMap = new Map<string, any>();
            
            setMessages(prev => [...prev, { role: 'model', text: '', sources: [] }]);

            for await (const chunk of stream) {
                fullResponse += chunk.text;
                
                if (chunk.groundingChunks.length > 0) {
                     chunk.groundingChunks.forEach((source: any) => {
                        if (source.web?.uri) {
                            sourceMap.set(source.web.uri, {web: source.web});
                        }
                    });
                }

                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage) {
                        lastMessage.text = fullResponse;
                        lastMessage.sources = Array.from(sourceMap.values());
                    }
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Error streaming chat:", error);
            setMessages(prev => [...prev, { role: 'model', text: t('aiAssistant.errorMessage') }]);
        } finally {
            setIsLoading(false);
        }
    }, [messages, t]);

    const handleQuickAction = (action: string) => {
        handleSendMessage(action);
    };
    
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(input);
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-8 right-4 sm:right-8 bg-gradient-to-br from-secondary-500 to-primary-600 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg hover:scale-105 transition-transform z-50"
                aria-label={t('aiAssistant.title')}
            >
                {isOpen ? <IconX className="w-8 h-8"/> : <IconAIAssistant className="w-8 h-8" />}
            </button>

            {isOpen && (
                <div className="fixed bottom-28 right-4 sm:right-8 w-full max-w-sm sm:w-96 h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-40 animate-fade-in-up border border-gray-200">
                    <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                             <div className="bg-gradient-to-br from-secondary-500 to-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center">
                                <IconAIAssistant className="w-6 h-6"/>
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">{t('aiAssistant.title')}</h3>
                                <p className="text-sm text-gray-500">{t('aiAssistant.subtitle')}</p>
                            </div>
                        </div>
                    </div>

                    <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4">
                        {messages.length === 0 ? (
                            <div className="text-center text-gray-500 py-8">
                                <h4 className="font-semibold text-gray-700 mb-2">{t('aiAssistant.quickActionsTitle')}</h4>
                                <div className="flex flex-wrap gap-2 justify-center">
                                    {QUICK_ACTIONS.map((action, i) => (
                                        <button key={i} onClick={() => handleQuickAction(action)} className="bg-gray-100 text-gray-700 text-sm px-3 py-1.5 rounded-lg hover:bg-gray-200 transition">
                                            {action}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((msg, index) => (
                                <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                    <div className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-xs lg:max-w-sm px-4 py-2 rounded-2xl ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                                            <p className="text-sm break-words">{msg.text || (
                                                <div className="space-y-2 py-1">
                                                    <div className="h-2 bg-gray-300 rounded-full w-24 animate-pulse"></div>
                                                    <div className="h-2 bg-gray-300 rounded-full w-16 animate-pulse [animation-delay:0.2s]"></div>
                                                </div>
                                            )}</p>
                                        </div>
                                    </div>
                                    {msg.sources && msg.sources.length > 0 && (
                                        <div className="mt-2 text-xs w-full max-w-xs lg:max-w-sm">
                                            <div className="text-gray-500 flex items-center gap-1.5 mb-1">
                                                <IconLink className="w-3.5 h-3.5" />
                                                <span className="font-semibold">{t('aiAssistant.sources')}:</span>
                                            </div>
                                            <div className="space-y-1 pl-2">
                                                {msg.sources.map((source, i) => (
                                                    <a href={source.web.uri} target="_blank" rel="noopener noreferrer" key={i} className="block text-primary-600 truncate hover:underline" title={source.web.title}>
                                                       {i+1}. {source.web.title || source.web.uri}
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="p-4 border-t border-gray-200">
                        <form onSubmit={handleFormSubmit} className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={t('aiAssistant.placeholder')}
                                className="w-full bg-gray-100 border-transparent rounded-lg py-3 pl-4 pr-12 focus:ring-primary-500 focus:border-primary-500"
                                disabled={isLoading}
                            />
                            <button type="submit" disabled={isLoading || !input.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-primary-600 text-white disabled:bg-primary-300 disabled:cursor-not-allowed hover:bg-primary-700 transition">
                                <IconSend className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default AIAssistant;
