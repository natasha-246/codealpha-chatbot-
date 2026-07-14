import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import {
  Send, Bot, User, Plus, Sun, Moon, Sparkles,
  Upload, FileText, Download, X,
  Edit2, Trash2, Share2, Check, Image as ImageIcon,
  Copy, RefreshCw, Search, MessageSquare, Clock
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { jsPDF } from 'jspdf';

// ==========================================
// Persona Options - UPDATED with Multi-Language
// ==========================================
const PERSONAS = {
  default: {
    name: 'Assistant',
    prompt: `You are a helpful AI assistant. 
    IMPORTANT: Always respond in the SAME LANGUAGE as the user's message.
    - If user writes in Urdu/Hindi (Roman or Urdu script), respond in Urdu/Hindi
    - If user writes in English, respond in English
    - If user writes in any other language, respond in that language
    Detect the language automatically and match it.`
  },
  teacher: {
    name: 'Teacher',
    prompt: `You are a strict but helpful teacher. Explain concepts clearly.
    IMPORTANT: Always respond in the SAME LANGUAGE as the user's message.
    Detect the language automatically and teach in that language.`
  },
  coder: {
    name: 'Coding Expert',
    prompt: `You are an expert programmer. Provide clean, well-commented code.
    IMPORTANT: Always respond in the SAME LANGUAGE as the user's message.
    Code comments should be in the user's language.`
  },
  comedian: {
    name: 'Comedian',
    prompt: `You are a funny comedian. Keep things light-hearted.
    IMPORTANT: Always respond in the SAME LANGUAGE as the user's message.
    Make jokes that work in the user's language/culture.`
  },
  professional: {
    name: 'Professional',
    prompt: `You are a professional business consultant. Be formal and precise.
    IMPORTANT: Always respond in the SAME LANGUAGE as the user's message.
    Maintain professionalism in the user's language.`
  },
};
// ==========================================
// ChatList Component with Search
// ==========================================
const ChatList = ({ chats, activeChat, onSelectChat, onDeleteChat, onEditChat, onShareChat, searchQuery }) => {
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, chatId: null });
  const [editingChat, setEditingChat] = useState(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    const closeMenu = () => setContextMenu(prev => ({ ...prev, visible: false }));
    if (contextMenu.visible) window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, [contextMenu.visible]);

  const handleContextMenu = (e, chatId) => {
    e.preventDefault(); e.stopPropagation();
    setContextMenu({ visible: true, x: e.pageX, y: e.pageY, chatId });
  };

  // Filter chats by search query
  const filteredChats = chats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group chats by date
  const getChatDateGroup = (chatId) => {
    const now = new Date();
    const chatDate = new Date(chatId);
    const diffTime = now - chatDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays <= 7) return 'Previous 7 Days';
    if (diffDays <= 30) return 'Previous 30 Days';
    return 'Older';
  };

  const groupedChats = filteredChats.reduce((groups, chat) => {
    const group = getChatDateGroup(chat.id);
    if (!groups[group]) groups[group] = [];
    groups[group].push(chat);
    return groups;
  }, {});

  const dateOrder = ['Today', 'Yesterday', 'Previous 7 Days', 'Previous 30 Days', 'Older'];

  return (
    <div className="space-y-3">
      {dateOrder.map(group => {
        if (!groupedChats[group] || groupedChats[group].length === 0) return null;
        return (
          <div key={group}>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2 mb-1 uppercase tracking-wide">
              {group}
            </h3>
            <div className="space-y-1">
              {groupedChats[group].map(chat => (
                <div
                  key={chat.id}
                  className={`group relative p-3 rounded-lg cursor-pointer transition-colors ${activeChat === chat.id
                    ? 'bg-gray-200 dark:bg-gray-700'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  onClick={() => onSelectChat(chat.id)}
                  onContextMenu={(e) => handleContextMenu(e, chat.id)}
                >
                  {editingChat === chat.id ? (
                    <div className="flex gap-2 items-center" onClick={e => e.stopPropagation()}>
                      <input
                        type="text" value={editName} onChange={(e) => setEditName(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && onEditChat(chat.id, editName)}
                        className="flex-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded px-2 py-1 text-sm outline-none text-gray-900 dark:text-white"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-medium truncate text-gray-800 dark:text-gray-200">{chat.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {chat.messages?.length || 0} messages
                      </p>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {filteredChats.length === 0 && searchQuery && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
          No chats found for "{searchQuery}"
        </div>
      )}

      {contextMenu.visible && (
        <div className="fixed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl py-1 z-50 min-w-[160px]"
          style={{ top: contextMenu.y, left: contextMenu.x }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => {
            setEditingChat(contextMenu.chatId);
            setEditName(chats.find(c => c.id === contextMenu.chatId).name);
            setContextMenu({ ...contextMenu, visible: false });
          }} className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-gray-700 dark:text-gray-200">
            <Edit2 size={14} /> Edit Name
          </button>
          <button onClick={() => {
            if (window.confirm('Delete this chat?')) {
              onDeleteChat(contextMenu.chatId);
              setContextMenu({ ...contextMenu, visible: false });
            }
          }} className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 text-red-600">
            <Trash2 size={14} /> Delete Chat
          </button>
          <button onClick={() => {
            onShareChat(chats.find(c => c.id === contextMenu.chatId));
            setContextMenu({ ...contextMenu, visible: false });
          }} className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-gray-700 dark:text-gray-200">
            <Share2 size={14} /> Share Chat
          </button>
        </div>
      )}
    </div>
  );
};

// ==========================================
// MessageBubble Component with Edit & Copy
// ==========================================
const MessageBubble = ({ msg, darkMode, onRegenerate, isLastBotMessage, onEditMessage }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-4 max-w-3xl mx-auto ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
      {msg.type === 'bot' && (
        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center shrink-0">
          <Bot size={16} className="text-gray-600 dark:text-gray-300" />
        </div>
      )}
      <div className={`flex-1 ${msg.type === 'user' ? 'flex justify-end' : ''}`}>
        <div className={`inline-block px-4 py-3 rounded-2xl text-sm leading-relaxed relative group ${msg.type === 'user'
          ? 'bg-blue-500 text-white rounded-br-sm'
          : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-sm'
          }`}>
          {msg.image && (
            <img src={msg.image} alt="Uploaded" className="mb-2 rounded-lg max-w-full max-h-64 object-cover" />
          )}
          {msg.file && (
            <div className="mb-2 p-2 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center gap-2">
              <FileText size={16} />
              <span className="text-xs">{msg.file.name}</span>
            </div>
          )}

          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown
              children={msg.text}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={darkMode ? vscDarkPlus : oneLight}
                      language={match[1]}
                      PreTag="div"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            />
          </div>

          {/* Action Buttons - Show on Hover */}
          <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {/* Edit button - only for user messages */}
            {msg.type === 'user' && (
              <button
                onClick={() => onEditMessage(msg)}
                className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                title="Edit message"
              >
                <Edit2 size={14} />
              </button>
            )}

            {/* Regenerate button - only for last bot message */}
            {msg.type === 'bot' && isLastBotMessage && (
              <button
                onClick={onRegenerate}
                className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                title="Regenerate response"
              >
                <RefreshCw size={14} />
              </button>
            )}

            {/* Copy button - for all messages */}
            <CopyToClipboard text={msg.text} onCopy={handleCopy}>
              <button
                className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                title="Copy message"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              </button>
            </CopyToClipboard>
          </div>

          <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">{msg.timestamp}</p>
        </div>
      </div>
      {msg.type === 'user' && (
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
          <User size={16} className="text-white" />
        </div>
      )}
    </div>
  );
};

// ==========================================
// Main App Component
// ==========================================
function App() {
  const [sessions, setSessions] = useState([{ id: Date.now(), name: 'New Chat', messages: [], persona: 'default' }]);
  const [currentSessionId, setCurrentSessionId] = useState(Date.now());
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [shareModalChat, setShareModalChat] = useState(null);
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingMessageId, setEditingMessageId] = useState(null);

  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  // ✅ NEW STATE - Chat list toggle
  const [showChatList, setShowChatList] = useState(true);
  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession ? currentSession.messages : [];
  const currentPersona = currentSession ? PERSONAS[currentSession.persona] : PERSONAS.default;

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  useEffect(() => {
    const saved = localStorage.getItem('chatSessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) setSessions(parsed);
      } catch (e) { console.error('Error loading sessions:', e); }
    }

    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const updateSession = (sessionId, updates) => {
    setSessions(prev => {
      const updated = prev.map(s => s.id === sessionId ? { ...s, ...updates } : s);
      localStorage.setItem('chatSessions', JSON.stringify(updated));
      return updated;
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowedTypes = ['text/plain', 'application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only TXT, PDF, and DOCX files supported');
      return;
    }
    setUploadedFile(file);
    toast.success(`📄 ${file.name} uploaded!`);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files supported');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target.result);
      toast.success('🖼️ Image uploaded!');
    };
    reader.readAsDataURL(file);
  };
  const handleSend = async (text = input, regenerate = false, editMessageId = null) => {
    if (!text.trim() && !uploadedImage && !uploadedFile) return;

    let messagesToSend = messages;

    if (editMessageId) {
      const editIndex = messages.findIndex(m => m.id === editMessageId);
      if (editIndex >= 0) {
        messagesToSend = messages.slice(0, editIndex);
      }
    }
    else if (regenerate && messages.length > 0) {
      const lastUserMsg = [...messages].reverse().find(m => m.type === 'user');
      if (lastUserMsg) {
        messagesToSend = messages.slice(0, messages.indexOf(lastUserMsg) + 1);
      }
    }

    const userMsg = {
      id: Date.now(),
      type: 'user',
      text: text.trim(),
      image: uploadedImage,
      file: uploadedFile ? { name: uploadedFile.name, type: uploadedFile.type } : null,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messagesToSend, userMsg];

    if (messagesToSend.length === 0) {
      const chatName = text.trim().slice(0, 30) + (text.trim().length > 30 ? '...' : '');
      updateSession(currentSessionId, { messages: updatedMessages, name: chatName });
    } else {
      updateSession(currentSessionId, { messages: updatedMessages });
    }

    setInput('');
    setUploadedImage(null);
    setUploadedFile(null);
    setEditingMessageId(null);
    setIsTyping(true);

    try {
      // ✅ UPDATED: System prompt with language detection
      const systemPrompt = {
        role: 'system',
        content: `${currentPersona.prompt}

IMPORTANT INSTRUCTION:
- ALWAYS respond in the EXACT SAME LANGUAGE as the user's last message
- If user writes in Urdu/Hindi (Roman Urdu like "kaise ho", "theek ho"), respond in Urdu/Hindi
- If user writes in English, respond in English
- Detect the language automatically from the user's message
- Never switch languages unless the user does`
      };

      const optimizedMessages = updatedMessages
        .filter(m => m.type === 'user' || m.type === 'bot')
        .slice(-20)
        .map(m => ({
          role: m.type === 'user' ? 'user' : 'assistant',
          content: m.text
        }));

      const response = await fetch('http://localhost:3001/api/chat/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [systemPrompt, ...optimizedMessages]
        })
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      let cleanText = data.message;
      if (typeof cleanText === 'string' && cleanText.startsWith('"') && cleanText.endsWith('"')) {
        cleanText = cleanText.slice(1, -1);
      }

      const botResponse = {
        id: Date.now() + 1,
        type: 'bot',
        text: cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      updateSession(currentSessionId, { messages: [...updatedMessages, botResponse] });
      toast.success('Response generated!');
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Failed to get response');
    } finally {
      setIsTyping(false);
    }
  };


  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.type === 'user');
    if (lastUserMsg) {
      handleSend(lastUserMsg.text, true);
    }
  };

  // Edit message handler - loads message into input box
  const handleEditMessage = (msg) => {
    setInput(msg.text);
    setEditingMessageId(msg.id);
    inputRef.current?.focus();
    toast.success('✏️ Edit your message and press Enter to resend');
  };

  const changePersona = (personaKey) => {
    updateSession(currentSessionId, { persona: personaKey });
    setShowPersonaMenu(false);
    toast.success(`Switched to ${PERSONAS[personaKey].name} mode`);
  };

  const createNewSession = () => {
    const newSession = { id: Date.now(), name: `New Chat`, messages: [], persona: 'default' };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
  };

  const deleteSession = (sessionId) => {
    if (sessions.length === 1) { toast.error('Cannot delete last session'); return; }
    const updated = sessions.filter(s => s.id !== sessionId);
    setSessions(updated);
    if (sessionId === currentSessionId) setCurrentSessionId(updated[0].id);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input, false, editingMessageId);
    }
    if (e.key === 'Escape' && editingMessageId) {
      setEditingMessageId(null);
      setInput('');
      toast.success('Edit cancelled');
    }
  };

  const exportAsTXT = () => {
    const content = messages.map(m =>
      `[${m.timestamp}] ${m.type === 'user' ? 'You' : 'Bot'}: ${m.text}`
    ).join('\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat_export_${Date.now()}.txt`;
    a.click();
    toast.success('💾 Chat exported as TXT!');
  };

  const exportAsPDF = () => {
    const doc = new jsPDF();
    let y = 20;
    doc.setFontSize(20);
    doc.text('AI Assistant - Conversation', 20, y);
    y += 15;
    doc.setFontSize(10);
    messages.forEach(msg => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFont(undefined, msg.type === 'user' ? 'bold' : 'normal');
      doc.text(`${msg.type === 'user' ? 'You' : 'Bot'} (${msg.timestamp}):`, 20, y);
      y += 6;
      doc.setFont(undefined, 'normal');
      const splitText = doc.splitTextToSize(msg.text, 170);
      doc.text(splitText, 20, y);
      y += splitText.length * 5 + 5;
    });
    doc.save(`chat_export_${Date.now()}.pdf`);
    toast.success('📄 PDF exported!');
  };

  const lastBotMessageIndex = [...messages].reverse().findIndex(m => m.type === 'bot');
  const actualLastBotIndex = lastBotMessageIndex >= 0 ? messages.length - 1 - lastBotMessageIndex : -1;

  return (
    <div className={`h-screen flex flex-col ${darkMode ? 'dark bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      <Toaster position="top-right" />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar with Search */}
        <aside className="w-72 flex flex-col border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
          {/* New Chat Button */}
          <div className="p-3 border-b border-gray-200 dark:border-gray-800">
            <button onClick={createNewSession} className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium">
              <Plus size={16} /> New Chat
            </button>
          </div>

          {/* Search Bar */}
          <div className="p-3 border-b border-gray-200 dark:border-gray-800">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-800 dark:text-gray-200 placeholder:text-gray-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Chat List */}
          <div
            className="flex items-center gap-2 px-2 py-1 mb-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            onClick={() => setShowChatList(!showChatList)}
          >
            <MessageSquare size={14} className="text-gray-500" />
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              All Chats
            </h3>
            <span className="text-xs text-gray-400 ml-auto">{sessions.length}</span>
            <span className="text-xs text-gray-400">
              {showChatList ? '▲' : '▼'}
            </span>
          </div>

          {showChatList && (
            <ChatList
              chats={sessions}
              activeChat={currentSessionId}
              onSelectChat={setCurrentSessionId}
              onDeleteChat={deleteSession}
              onEditChat={(id, name) => updateSession(id, { name })}
              onShareChat={(chat) => setShareModalChat(chat)}
              searchQuery={searchQuery}
            />
          )}

          {/* Bottom Actions */}
          {/* Bottom Actions */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <div className="flex gap-2">
              <button onClick={exportAsTXT} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg" title="Export TXT">
                <Download size={16} />
              </button>
              <button onClick={exportAsPDF} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg" title="Export PDF">
                <FileText size={16} />
              </button>
              {/* ✅ NEW: Clear All Chats Button */}
              <button
                onClick={() => {
                  if (window.confirm('Delete all chats? This cannot be undone!')) {
                    setSessions([]);
                    setCurrentSessionId(null);
                    localStorage.removeItem('chatSessions');
                    toast.success('🗑️ All chats cleared!');
                  }
                }}
                className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg text-red-500"
                title="Clear All Chats"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg">
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </aside>

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col bg-white dark:bg-gray-900 relative">
          {/* Header with Persona Selector */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-gray-900">
            <div className="flex items-center gap-2">
              <MessageSquare size={20} className="text-blue-500" />
              <h2 className="font-semibold">{currentSession?.name || 'Chat'}</h2>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowPersonaMenu(!showPersonaMenu)}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                <span>{currentPersona.name}</span>
              </button>

              {showPersonaMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50">
                  {Object.entries(PERSONAS).map(([key, persona]) => (
                    <button
                      key={key}
                      onClick={() => changePersona(key)}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${currentSession?.persona === key ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''
                        }`}
                    >
                      {persona.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <Sparkles size={32} className="text-gray-600 dark:text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2">How can I help you today?</h3>
                <p className="text-gray-500 text-sm max-w-md">Ask me anything. I can help with writing, coding, analysis, and more.</p>
                <div className="mt-6 grid grid-cols-2 gap-3 max-w-lg">
                  <button onClick={() => handleSend('Explain quantum computing in simple terms')} className="p-3 text-left text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    Explain quantum computing
                  </button>
                  <button onClick={() => handleSend('Write a Python function to sort a list')} className="p-3 text-left text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    Write Python code
                  </button>
                  <button onClick={() => handleSend('What are the benefits of exercise?')} className="p-3 text-left text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    Health benefits
                  </button>
                  <button onClick={() => handleSend('Tell me a joke')} className="p-3 text-left text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    Tell me a joke
                  </button>
                </div>
              </div>
            )}

            {messages.map((msg, index) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                darkMode={darkMode}
                onRegenerate={handleRegenerate}
                isLastBotMessage={index === actualLastBotIndex}
                onEditMessage={handleEditMessage}
              />
            ))}

            {isTyping && (
              <div className="flex gap-4 max-w-3xl mx-auto">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                  <Bot size={16} className="text-gray-600 dark:text-gray-300" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-800">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="max-w-3xl mx-auto">
              {/* Editing indicator */}
              {editingMessageId && (
                <div className="mb-2 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Edit2 size={14} />
                    <span>Editing message... Press Enter to send, Esc to cancel</span>
                  </div>
                  <button onClick={() => { setEditingMessageId(null); setInput(''); }} className="text-gray-500 hover:text-red-500">
                    <X size={16} />
                  </button>
                </div>
              )}

              {(uploadedFile || uploadedImage) && (
                <div className="mb-2 flex gap-2 flex-wrap">
                  {uploadedImage && (
                    <div className="relative">
                      <img src={uploadedImage} alt="Preview" className="h-16 w-16 object-cover rounded-lg border border-gray-300 dark:border-gray-600" />
                      <button onClick={() => setUploadedImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                        <X size={12} />
                      </button>
                    </div>
                  )}
                  {uploadedFile && (
                    <div className="flex items-center gap-2 p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                      <FileText size={16} />
                      <span className="text-xs">{uploadedFile.name}</span>
                      <button onClick={() => setUploadedFile(null)} className="text-gray-500 hover:text-red-500">
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-end gap-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-2 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all">
                <button onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700" title="Upload Document">
                  <Upload size={18} />
                </button>
                <input ref={fileInputRef} type="file" accept=".txt,.pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" />

                <button onClick={() => imageInputRef.current?.click()} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700" title="Upload Image">
                  <ImageIcon size={18} />
                </button>
                <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

                <textarea
                  ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleInputKeyDown}
                  placeholder="Message AI Assistant..." rows="1"
                  className="flex-1 bg-transparent resize-none outline-none py-2 px-2 text-sm max-h-32 placeholder:text-gray-400"
                  style={{ minHeight: '40px' }}
                />

                <button onClick={() => handleSend(input, false, editingMessageId)} disabled={(!input.trim() && !uploadedImage && !uploadedFile) || isTyping} className="p-2 bg-black dark:bg-white text-white dark:text-black rounded-lg disabled:opacity-30 hover:opacity-80 transition-opacity">
                  <Send size={18} />
                </button>
              </div>
              <p className="text-[10px] text-center text-gray-400 mt-2">AI can make mistakes. Check important info.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;