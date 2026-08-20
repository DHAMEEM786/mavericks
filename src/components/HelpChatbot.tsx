import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Package, 
  Wrench, 
  Mic, 
  ShoppingBag, 
  TrendingUp, 
  ArrowRight,
  UserCheck,
  RefreshCw,
  Eye,
  Search,
  MessageSquare
} from 'lucide-react';
import { AudioSpeakButton } from './AudioSpeakButton';

export type PreviewType = 
  | 'add_product' 
  | 'add_service' 
  | 'ai_wizard' 
  | 'track_orders' 
  | 'view_earnings' 
  | 'edit_profile' 
  | 'switch_role'
  | 'senior_mode'
  | 'customer_search';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  previewType?: PreviewType;
}

export const HelpChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const { user, role, switchRole } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialMessages: ChatMessage[] = [
    {
      id: 'msg_welcome',
      sender: 'bot',
      text: `Hello ${user?.name?.split(' ')[0] || 'Member'}! 👋 I am your SilverHands AI Assistant. Ask me any question or click a topic below for an instant step-by-step interactive preview!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ];

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const parseIntent = (query: string): { text: string; previewType?: PreviewType } => {
    const lower = query.toLowerCase();

    // 1. Edit Profile
    if (lower.includes('profile') || lower.includes('bio') || lower.includes('about') || lower.includes('edit name') || lower.includes('experience')) {
      return {
        text: `To edit your profile details (name, bio, location, years of experience, or availability), go to 'My Profile'. Here is an interactive preview:`,
        previewType: 'edit_profile'
      };
    }

    // 2. Add Product
    if (lower.includes('product') || lower.includes('item') || lower.includes('pickle') || lower.includes('snack') || lower.includes('sell') || lower.includes('add product')) {
      return {
        text: "Here is a step-by-step interactive preview on how to add a product to your SilverHands store:",
        previewType: 'add_product'
      };
    }

    // 3. Add Service
    if (lower.includes('service') || lower.includes('tutor') || lower.includes('teach') || lower.includes('class') || lower.includes('tailor') || lower.includes('stitch')) {
      return {
        text: "Here is an interactive preview on how to create and list a new service (such as tutoring, mentoring, or tailoring):",
        previewType: 'add_service'
      };
    }

    // 4. Voice AI Wizard
    if (lower.includes('voice') || lower.includes('wizard') || lower.includes('extract') || lower.includes('speak') || lower.includes('skill')) {
      return {
        text: "Our AI Voice Wizard extracts your lifelong experience automatically. Here is how it works:",
        previewType: 'ai_wizard'
      };
    }

    // 5. Track Orders
    if (lower.includes('order') || lower.includes('track') || lower.includes('buyer') || lower.includes('booking') || lower.includes('accept')) {
      return {
        text: "Here is a preview of how you can view incoming customer bookings and track order fulfillment:",
        previewType: 'track_orders'
      };
    }

    // 6. View Earnings
    if (lower.includes('earning') || lower.includes('money') || lower.includes('income') || lower.includes('bank') || lower.includes('payout')) {
      return {
        text: "Here is a preview of your earnings dashboard and bank transfer payout status:",
        previewType: 'view_earnings'
      };
    }

    // 7. Switch Role
    if (lower.includes('role') || lower.includes('mode') || lower.includes('customer mode') || lower.includes('provider mode') || lower.includes('switch')) {
      return {
        text: "SilverHands allows you to switch seamlessly between 'Provider Mode' (Earn) and 'Customer Mode' (Find). Here is how:",
        previewType: 'switch_role'
      };
    }

    // 8. Senior Mode / Accessibility
    if (lower.includes('senior') || lower.includes('font') || lower.includes('text size') || lower.includes('easy mode') || lower.includes('read')) {
      return {
        text: "Senior Mode simplifies the user interface with larger fonts, simplified controls, and high contrast buttons:",
        previewType: 'senior_mode'
      };
    }

    // 9. Customer Search / Browse
    if (lower.includes('find') || lower.includes('search') || lower.includes('hire') || lower.includes('buy') || lower.includes('looking')) {
      return {
        text: "Here is how customer search & AI provider matching works on SilverHands:",
        previewType: 'customer_search'
      };
    }

    // 10. Intelligent Fallback Answer
    return {
      text: `I understand you are asking about "${query}". You can easily manage your SilverHands account, products, services, profile, and orders using the options below:`,
      previewType: role === 'provider' ? 'add_product' : 'customer_search'
    };
  };

  const handleSend = (userText?: string) => {
    const textToSend = userText || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!userText) setInput('');

    setTimeout(() => {
      const parsed = parseIntent(textToSend);
      const botMsg: ChatMessage = {
        id: 'bot_' + Date.now(),
        sender: 'bot',
        text: parsed.text,
        previewType: parsed.previewType,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    }, 400);
  };

  return (
    <>
      {/* Floating Action Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-full px-4 py-3 shadow-2xl flex items-center gap-2.5 transition-all transform hover:scale-105 border-2 border-white/20 group"
        >
          <div className="relative">
            <Bot className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full"></span>
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-extrabold leading-none">SilverHands AI</p>
            <p className="text-[10px] text-blue-200 font-semibold mt-0.5">Real Assistant & Help</p>
          </div>
        </button>
      )}

      {/* Floating Chat Window */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[440px] max-h-[620px] h-[85vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-slide-up">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-800 p-4 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
                <Bot className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                  SilverHands Real AI Assistant
                  <span className="px-1.5 py-0.5 rounded-full bg-green-400 text-slate-900 text-[9px] font-black uppercase">
                    Live
                  </span>
                </h3>
                <p className="text-[11px] text-blue-100">Smart NLP answers & interactive workflow previews</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Suggestion Chips */}
          <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => handleSend("how to edit my profile")}
              className="px-3 py-1.5 rounded-full bg-white hover:bg-blue-50 text-blue-700 text-xs font-bold border border-slate-200 shadow-2xs whitespace-nowrap flex items-center gap-1"
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Edit Profile</span>
            </button>
            <button
              onClick={() => handleSend("how to add a product")}
              className="px-3 py-1.5 rounded-full bg-white hover:bg-blue-50 text-blue-700 text-xs font-bold border border-slate-200 shadow-2xs whitespace-nowrap flex items-center gap-1"
            >
              <Package className="w-3.5 h-3.5 text-blue-600" />
              <span>Add Product</span>
            </button>
            <button
              onClick={() => handleSend("how to add a service")}
              className="px-3 py-1.5 rounded-full bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-bold border border-slate-200 shadow-2xs whitespace-nowrap flex items-center gap-1"
            >
              <Wrench className="w-3.5 h-3.5 text-indigo-600" />
              <span>Add Service</span>
            </button>
            <button
              onClick={() => handleSend("switch role")}
              className="px-3 py-1.5 rounded-full bg-white hover:bg-purple-50 text-purple-700 text-xs font-bold border border-slate-200 shadow-2xs whitespace-nowrap flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5 text-purple-600" />
              <span>Switch Mode</span>
            </button>
          </div>

          {/* Message Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#F8FAFC]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-md font-semibold'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex-1">{msg.text}</p>
                    {msg.sender === 'bot' && (
                      <AudioSpeakButton text={msg.text} size="sm" />
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>

                {/* 1. EDIT PROFILE PREVIEW */}
                {msg.previewType === 'edit_profile' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-blue-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700">
                        <UserCheck className="w-4 h-4 text-blue-600" />
                        <span>👤 Edit Profile Interactive Preview</span>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-md">Live Preview</span>
                    </div>

                    <div className="space-y-2 text-[11px] text-slate-700">
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-xl border border-blue-100">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">1</span>
                        <p>Click your avatar icon in top header or open <strong>My Profile</strong>.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-xl border border-blue-100">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">2</span>
                        <p>Click the <strong>Edit Profile</strong> button at the top right of your card.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-xl border border-blue-100">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">3</span>
                        <p>Update bio, story, experience years, & availability, then click <strong>Save Changes</strong>.</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate(role === 'provider' ? '/provider/profile' : '/customer/profile');
                      }}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Take me to My Profile Page</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 2. ADD PRODUCT PREVIEW */}
                {msg.previewType === 'add_product' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-blue-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700">
                        <Package className="w-4 h-4 text-blue-600" />
                        <span>📦 Add Product Interactive Preview</span>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-md">Live Preview</span>
                    </div>

                    <div className="space-y-2 text-[11px] text-slate-700">
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-xl border border-blue-100">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">1</span>
                        <p>Go to <strong>My Products</strong> page from sidebar or dashboard.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-xl border border-blue-100">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">2</span>
                        <p>Click the <strong>+ Add Product</strong> button.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-xl border border-blue-100">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">3</span>
                        <p>Enter Product Name & Price, then click <strong>✨ Generate Description with AI</strong>.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded-xl border border-blue-100">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">4</span>
                        <p>Click <strong>Publish Product</strong> to list it live on SilverHands marketplace!</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/provider/products');
                      }}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Take me to Add Product Page</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 3. ADD SERVICE PREVIEW */}
                {msg.previewType === 'add_service' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-indigo-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-700">
                        <Wrench className="w-4 h-4 text-indigo-600" />
                        <span>🛠️ Add Service Interactive Preview</span>
                      </div>
                      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded-md">Live Preview</span>
                    </div>

                    <div className="space-y-2 text-[11px] text-slate-700">
                      <div className="flex items-start gap-2 bg-indigo-50/70 p-2 rounded-xl border border-indigo-100">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">1</span>
                        <p>Go to <strong>My Offered Services</strong> page.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-indigo-50/70 p-2 rounded-xl border border-indigo-100">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">2</span>
                        <p>Enter Service Title (e.g. <em>1-on-1 Tamil Mentoring</em> or <em>Custom Tailoring</em>).</p>
                      </div>
                      <div className="flex items-start gap-2 bg-indigo-50/70 p-2 rounded-xl border border-indigo-100">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0">3</span>
                        <p>Set rate per hour/session, work mode (Online/Home-visit), and click <strong>Publish Service</strong>.</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/provider/services');
                      }}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Take me to Add Service Page</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 4. AI WIZARD PREVIEW */}
                {msg.previewType === 'ai_wizard' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-amber-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800">
                        <Mic className="w-4 h-4 text-amber-500" />
                        <span>🎤 AI Voice Skill Wizard Preview</span>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-md">AI Engine</span>
                    </div>

                    <p className="text-[11px] text-slate-700">
                      Speak or type in English, தமிழ், or हिन्दी. Our AI automatically extracts experience years, confidence ratings, and income categories!
                    </p>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/provider/ai-wizard');
                      }}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Launch AI Skill Wizard</span>
                    </button>
                  </div>
                )}

                {/* 5. SWITCH ROLE PREVIEW */}
                {msg.previewType === 'switch_role' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-purple-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-purple-800">
                        <RefreshCw className="w-4 h-4 text-purple-600" />
                        <span>🔄 Switch Mode Interactive Preview</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-700">
                      Click the mode pill in the top header bar to toggle between <strong>Provider Mode (Earn)</strong> and <strong>Customer Mode (Find)</strong>.
                    </p>

                    <button
                      onClick={async () => {
                        const nextRole = role === 'provider' ? 'customer' : 'provider';
                        await switchRole(nextRole);
                        setIsOpen(false);
                        navigate(nextRole === 'provider' ? '/provider/dashboard' : '/customer/dashboard');
                      }}
                      className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Switch to {role === 'provider' ? 'Customer Mode' : 'Provider Mode'} Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 6. TRACK ORDERS PREVIEW */}
                {msg.previewType === 'track_orders' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-green-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-green-800">
                        <ShoppingBag className="w-4 h-4 text-green-600" />
                        <span>🛒 Orders & Bookings Preview</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] space-y-1">
                      <p className="font-bold text-slate-900">Manage Orders & Bookings</p>
                      <p className="text-slate-600">Track status, accept incoming requests, and mark fulfilled orders as completed.</p>
                    </div>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate(role === 'provider' ? '/provider/orders' : '/customer/orders');
                      }}
                      className="w-full py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Go to Orders Page</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 7. VIEW EARNINGS PREVIEW */}
                {msg.previewType === 'view_earnings' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-blue-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                        <span>💰 Earnings & Bank Payout Preview</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-[11px] space-y-1">
                      <p className="font-bold text-blue-900">Direct Bank Payouts</p>
                      <p className="text-slate-700">Track total earnings from completed orders in real time.</p>
                    </div>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/provider/earnings');
                      }}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>View Earnings Page</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 8. CUSTOMER SEARCH PREVIEW */}
                {msg.previewType === 'customer_search' && (
                  <div className="mt-2 w-full max-w-[96%] bg-white rounded-2xl p-4 border-2 border-blue-200 shadow-lg space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800">
                        <Search className="w-4 h-4 text-blue-600" />
                        <span>🔍 Customer Search & Browse Preview</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-700">
                      Type what you need in plain Tamil/English (e.g. <em>"Tamil tutor near Salem"</em> or <em>"Homemade pickles"</em>) and our AI will match verified local providers!
                    </p>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/customer/search');
                      }}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Go to Search & Browse</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything (e.g. 'how to edit profile', 'add product')..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl shadow-md transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
};
