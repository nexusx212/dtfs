import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Conversation, ChatMessage, FileAttachment } from '../types.ts';
import { IconSearch, IconPaperclip, IconSend, IconCheckDone, IconMic, IconVideo, IconFilePdf, IconFileDescription, IconX, IconPhoneOff, IconVideoOff, IconMicOff } from '../constants.tsx';
import { generateChatReply } from '../services/geminiService.ts';
import { useAuth } from '../hooks/useAuth.ts';
import { CONVERSATIONS, CHAT_MESSAGES } from '../constants.tsx';

const FileMessage: React.FC<{file: FileAttachment}> = ({ file }) => {
    const getFileIcon = () => {
        switch(file.type) {
            case 'pdf': return <IconFilePdf className="w-6 h-6 text-red-500" />;
            default: return <IconFileDescription className="w-6 h-6 text-gray-500" />;
        }
    }
    return (
        <div className="flex items-center gap-3 p-3 bg-gray-200/50 rounded-lg">
            <div className="flex-shrink-0">{getFileIcon()}</div>
            <div>
                <p className="font-semibold text-sm text-gray-800 break-all">{file.name}</p>
                <p className="text-xs text-gray-500">{file.size}</p>
            </div>
        </div>
    )
};

const VoiceMessage: React.FC<{duration: string}> = ({ duration }) => (
    <div className="flex items-center gap-2">
         <button className="p-2 bg-white rounded-full text-primary-600">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
        </button>
        <div className="flex items-center gap-0.5 w-32 h-6">
            {[...Array(25)].map((_, i) => (
                <div key={i} className="w-0.5 bg-white/80 rounded-full" style={{height: `${Math.random() * 80 + 20}%`}}></div>
            ))}
        </div>
        <span className="text-xs font-mono">{duration}</span>
    </div>
);

const VideoCallModal: React.FC<{ contactName: string, onClose: () => void }> = ({ contactName, onClose }) => {
    const {t} = useTranslation();
    return (
        <div className="fixed inset-0 bg-gray-900/90 z-50 flex flex-col items-center justify-center animate-fade-in">
            <div className="absolute top-5 right-5 text-white">
                <p className="font-semibold">{contactName}</p>
                <p className="text-sm text-gray-300">{t('chat.videoCallInProgress')}</p>
            </div>
            
            <div className="relative w-full h-full flex items-center justify-center">
                {/* Contact's video */}
                <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                    <div className="w-40 h-40 bg-secondary-400 rounded-full text-white flex items-center justify-center text-6xl font-bold">
                        {contactName[0]}
                    </div>
                </div>
                 {/* User's video */}
                <div className="absolute bottom-6 right-6 w-40 h-28 bg-primary-500 rounded-lg shadow-lg border-2 border-white"></div>
            </div>

            <div className="absolute bottom-10 flex items-center gap-6">
                 <button className="p-4 bg-white/20 rounded-full text-white hover:bg-white/30"><IconMic className="w-6 h-6"/></button>
                 <button className="p-4 bg-white/20 rounded-full text-white hover:bg-white/30"><IconVideo className="w-6 h-6"/></button>
                 <button onClick={onClose} className="p-5 bg-red-500 rounded-full text-white hover:bg-red-600 shadow-lg"><IconPhoneOff className="w-8 h-8"/></button>
                 <button className="p-4 bg-white/20 rounded-full text-white hover:bg-white/30"><IconMicOff className="w-6 h-6"/></button>
                 <button className="p-4 bg-white/20 rounded-full text-white hover:bg-white/30"><IconVideoOff className="w-6 h-6"/></button>
            </div>
        </div>
    )
};


const Chat: React.FC = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [selectedConversationId, setSelectedConversationId] = useState<string>('1');
    const [allMessages, setAllMessages] = useState<{ [key: string]: ChatMessage[] }>(CHAT_MESSAGES);
    const [newMessage, setNewMessage] = useState('');
    const [isReplying, setIsReplying] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isVideoCallOpen, setVideoCallOpen] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const selectedConversation = CONVERSATIONS.find(c => c.id === selectedConversationId);
    const messages = allMessages[selectedConversationId] || [];

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const addMessageToConversation = useCallback((message: ChatMessage) => {
        setAllMessages(prev => {
            const currentMessages = prev[selectedConversationId] || [];
            return { ...prev, [selectedConversationId]: [...currentMessages, message] };
        });
    }, [selectedConversationId]);

    const handleSendMessage = useCallback(async () => {
        if (!newMessage.trim() || !selectedConversation) return;

        const userMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            sender: 'user',
            content: newMessage,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        addMessageToConversation(userMessage);
        setNewMessage('');
        
        const currentHistory = [...(allMessages[selectedConversationId] || []), userMessage];

        setIsReplying(true);
        const history = currentHistory.map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'model' as 'user' | 'model',
            parts: [{ text: msg.content || `[${msg.file ? 'file' : 'voice note'}]` }]
        }));

        try {
            const replyContent = await generateChatReply(selectedConversation, history);
            const contactMessage: ChatMessage = {
                id: `contact-${Date.now()}`,
                sender: 'contact',
                content: replyContent,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            addMessageToConversation(contactMessage);
        } catch (error) {
            console.error("Failed to get AI reply:", error);
            const errorMessage: ChatMessage = {
                id: `error-${Date.now()}`,
                sender: 'contact',
                content: t('chat.errorMessage'),
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            addMessageToConversation(errorMessage);
        } finally {
            setIsReplying(false);
        }
    }, [newMessage, selectedConversation, addMessageToConversation, allMessages, t]);

    const handleSendFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const fileMessage: ChatMessage = {
            id: `file-${Date.now()}`,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            file: {
                name: file.name,
                size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
                type: 'generic'
            }
        };
        addMessageToConversation(fileMessage);
    };
    
    const handleSendVoiceNote = () => {
        const voiceNoteMessage: ChatMessage = {
            id: `voice-${Date.now()}`,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            voiceNote: {
                duration: `0:${Math.floor(Math.random() * 50 + 10)}`
            }
        };
        addMessageToConversation(voiceNoteMessage);
    }
    
    return (
        <>
        {isVideoCallOpen && selectedConversation && <VideoCallModal contactName={selectedConversation.name} onClose={() => setVideoCallOpen(false)} />}
        <div className="flex h-[calc(100vh-80px)] bg-white rounded-lg shadow-sm">
            <div className="w-1/3 border-r border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">{t('chat.title')}</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {CONVERSATIONS.map(convo => (
                        <div key={convo.id} onClick={() => setSelectedConversationId(convo.id)} className={`flex items-start p-4 cursor-pointer border-l-4 transition-colors ${selectedConversationId === convo.id ? 'bg-primary-50 border-primary-500' : 'border-transparent hover:bg-gray-50'}`}>
                            <div className="relative">
                                <div className={`w-12 h-12 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-lg`}>
                                    {convo.avatar}
                                </div>
                                {convo.online && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 border-2 border-white"></span>}
                            </div>
                            <div className="ml-3 flex-1 overflow-hidden">
                                <div className="flex justify-between items-baseline">
                                    <p className="font-semibold text-gray-800 truncate">{convo.name}</p>
                                    <p className="text-xs text-gray-400 shrink-0">{convo.timestamp}</p>
                                </div>
                                <p className="text-sm text-gray-500 truncate">{t(`nav.${convo.role}`)} {convo.tradeId && `- ${convo.tradeId}`}</p>
                                <p className="text-sm text-gray-600 truncate">{convo.lastMessage}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="w-2/3 flex flex-col">
                {selectedConversation ? (
                    <>
                        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-gray-800">{selectedConversation.name}</h3>
                                <div className="flex items-center space-x-2 text-sm text-gray-500">
                                    {selectedConversation.online ? <><span className="h-2 w-2 rounded-full bg-green-500"></span><span>{t('chat.online')}</span></> : <span>{t('chat.offline')}</span>}
                                </div>
                            </div>
                            <div className="flex items-center space-x-4 text-gray-500">
                                <button onClick={() => setVideoCallOpen(true)} className="hover:text-primary-600"><IconVideo className="w-6 h-6"/></button>
                                <button className="hover:text-primary-600"><IconSearch className="w-6 h-6"/></button>
                            </div>
                        </div>

                        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
                            <p className="text-center text-xs text-gray-400 mb-4">1/20/2024</p>
                            <div className="space-y-4">
                                {messages.map((msg, index) => (
                                    <div key={msg.id} className={`flex items-end gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                                        {msg.sender === 'contact' && (
                                            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-sm shrink-0">
                                                {selectedConversation.avatar}
                                            </div>
                                        )}
                                        <div>
                                            <div className={`px-4 py-3 rounded-2xl max-w-md ${msg.sender === 'user' ? 'bg-primary-600 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none shadow-sm'}`}>
                                                {msg.content && <p>{msg.content}</p>}
                                                {msg.file && <FileMessage file={msg.file} />}
                                                {msg.voiceNote && <VoiceMessage duration={msg.voiceNote.duration} />}
                                            </div>
                                            <div className={`mt-1 text-xs text-gray-400 flex items-center gap-1 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                <span>{msg.timestamp}</span>
                                                {msg.sender === 'user' && (index === messages.length - 1 && !isReplying ? <IconCheckDone className="w-5 h-5 text-green-500" /> : <IconCheckDone className="w-5 h-5 text-blue-500" />)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {isReplying && (
                                    <div className="flex items-end gap-3">
                                         <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-sm shrink-0">
                                            {selectedConversation.avatar}
                                        </div>
                                        <div className="px-4 py-3 rounded-2xl max-w-md bg-white text-gray-800 rounded-bl-none shadow-sm">
                                            <div className="flex items-center justify-center space-x-1">
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-200 bg-white">
                            <div className="relative flex items-center">
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-500 hover:text-primary-600">
                                    <IconPaperclip className="w-6 h-6" />
                                </button>
                                <input type="file" ref={fileInputRef} onChange={handleSendFile} className="hidden" />
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                    disabled={isReplying || isRecording}
                                    placeholder={isRecording ? t('chat.recording') : t('chat.placeholder')}
                                    className="flex-1 bg-gray-100 border-transparent rounded-lg py-3 px-4 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-70"
                                />
                                {newMessage ? (
                                    <button onClick={() => handleSendMessage()} disabled={!newMessage.trim() || isReplying} className="p-2 rounded-full bg-primary-600 text-white hover:bg-primary-700 transition disabled:bg-primary-300 disabled:cursor-not-allowed mx-2">
                                        <IconSend className="w-5 h-5" />
                                    </button>
                                ): (
                                    <button onMouseDown={() => setIsRecording(true)} onMouseUp={() => { setIsRecording(false); handleSendVoiceNote(); }} disabled={isReplying} className={`p-2 rounded-full text-white transition mx-2 ${isRecording ? 'bg-red-500' : 'bg-primary-600 hover:bg-primary-700'}`}>
                                        <IconMic className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        <p>{t('chat.selectConversation')}</p>
                    </div>
                )}
            </div>
        </div>
        </>
    );
};

export default Chat;