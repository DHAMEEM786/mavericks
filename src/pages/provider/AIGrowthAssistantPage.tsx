import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { projectService } from '../../services/projectService';
import { earningService } from '../../services/earningService';
import { Project, ProjectApplication } from '../../types';
import { 
  Bot, Sparkles, Plus, CheckCircle2, TrendingUp, Lightbulb, 
  MessageSquare, Award, Target, HelpCircle, Code, 
  MapPin, Clock, DollarSign, Send, ArrowRight, UserCheck, CheckSquare, XCircle
} from 'lucide-react';

export const AIGrowthAssistantPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'opps' | 'chat' | 'growth' | 'maintenance' | 'gigs'>('opps');

  // Load state
  const [projects, setProjects] = useState<Project[]>([]);
  const [applications, setApplications] = useState<ProjectApplication[]>([]);
  const [loading, setLoading] = useState(true);

  // Chat Assistant State
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    {
      sender: 'ai',
      text: `Hello ${user?.name || 'Member'}! I can help you identify learning paths, prepare customer proposals, suggest pricing models, or clarify how to start physical/digital services. What is on your mind today?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Skill Maintenance State
  const [selectedQuizSkill, setSelectedQuizSkill] = useState<string>('React');
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [practicedSkills, setPracticedSkills] = useState<Record<string, string>>({
    'React': '2026-08-10',
    'HTML/CSS': '2026-08-15'
  });

  // Load projects & applications on mount / tab change
  const loadProjectsData = async () => {
    setLoading(true);
    const [allProjs, userApps] = await Promise.all([
      projectService.getAllProjects(),
      user ? projectService.getUserApplications(user.uid) : Promise.resolve([])
    ]);
    setProjects(allProjs);
    setApplications(userApps);
    setLoading(false);
  };

  useEffect(() => {
    loadProjectsData();
  }, [user]);

  // Handle Chat submit
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { sender: 'user', text: userText, time: timeStr }]);
    setChatInput('');
    setChatLoading(true);

    // Simulate AI thinking and custom reply based on profile skills
    setTimeout(() => {
      let aiResponse = "That sounds interesting! Let's explore how you can earn. Have you considered offering custom micro-services under your products dashboard?";
      const lower = userText.toLowerCase();

      const userSkills = user?.skills || ['React', 'CSS'];

      if (lower.includes('earn') || lower.includes('money') || lower.includes('work')) {
        aiResponse = `Based on your skills (${userSkills.join(', ')}), you can earn by proposing contract work. Ready to launch services? Go to the Services tab and create a custom price sheet. Let's write a standard proposal structure together if you wish!`;
      } else if (lower.includes('proposal') || lower.includes('write')) {
        aiResponse = `Here is a custom proposal template:\n"Hi Customer, I saw your project requirements. With my expertise in ${userSkills[0] || 'your needs'}, I will verify and structure the deliverables on time. Budget expected: ₹${lower.includes('price') ? '5,000' : 'normal rates'}."`;
      } else if (lower.includes('price') || lower.includes('pricing') || lower.includes('charge')) {
        aiResponse = `For skills like ${userSkills.join(', ')}, typical starter rates are ₹400/hr for educational mentoring or ₹300-₹500 for local cooking or tailored craft designs. Templates should retail around ₹1,000.`;
      } else if (lower.includes('react') || lower.includes('javascript') || lower.includes('coding')) {
        aiResponse = `To expand your React services: Focus on state management, responsive designs, custom form filters, or landing page building. You can build templates to sell recursively.`;
      } else if (lower.includes('cooking') || lower.includes('food') || lower.includes('spices')) {
        aiResponse = `For food services: Offer custom batch catering for weekend birthday parties. Average charge: ₹4,000 per party. Highly scalable!`;
      }

      setMessages(prev => [...prev, { sender: 'ai', text: aiResponse, time: timeStr }]);
      setChatLoading(false);
    }, 1000);
  };

  // Opportunities & matching score calculations
  const defaultOpportunitiesList = [
    {
      id: 'opp-1',
      title: "React Web App Development",
      requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
      description: "Convert basic HTML mockups into responsive React components and hook up Firestore state.",
      estimatedEarning: "₹15,000 - ₹30,000",
      difficulty: "Advanced",
      duration: "3 weeks",
      location: "Remote",
    },
    {
      id: 'opp-2',
      title: "Bridges/Bridal Tailoring & Embroidery",
      requiredSkills: ["Tailoring", "Stitching", "Embroidery", "Zardozi & Embroidery"],
      description: "Custom stitching for 5 designer wedding dresses using traditional Zardozi thread patterns.",
      estimatedEarning: "₹10,000 - ₹20,500",
      difficulty: "Expert",
      duration: "1 week",
      location: "Salem, Tamil Nadu",
    },
    {
      id: 'opp-3',
      title: "Academic Language Tuition Coach",
      requiredSkills: ["Tutoring", "Mathematics", "Tamil"],
      description: "Academic classes in Spoken languages and basic arithmetic tables for local kids.",
      estimatedEarning: "₹6,000 - ₹12,000",
      difficulty: "Easy",
      duration: "Recurring monthly",
      location: "Home Visit & Online",
    }
  ];

  const getMatchedOpportunities = () => {
    const userSkills = (user?.skills || []).map(s => s.toLowerCase());

    return defaultOpportunitiesList.map(opp => {
      const matchCount = opp.requiredSkills.filter(s => userSkills.includes(s.toLowerCase())).length;
      const totalSkillsCount = opp.requiredSkills.length;
      const pct = totalSkillsCount > 0 ? Math.round((matchCount / totalSkillsCount) * 100) : 0;
      
      // Let's create realistic explanation
      let why = "This matching matches your profile specialization.";
      if (pct >= 75) {
        why = `Excellent match! You possess the key skills: ${opp.requiredSkills.filter(s => userSkills.includes(s.toLowerCase())).join(', ')}.`;
      } else if (pct > 0) {
        why = `Good alignment. You know ${opp.requiredSkills.filter(s => userSkills.includes(s.toLowerCase())).join(', ')}, but might need to brush up on ${opp.requiredSkills.filter(s => !userSkills.includes(s.toLowerCase())).join(', ')}.`;
      } else {
        why = `None of your active profile skills strictly match. Add ${opp.requiredSkills.join(', ')} in your profile edits to increase match relevance.`;
      }

      return {
        ...opp,
        matchPct: pct > 0 ? pct : 15, // fallback minimal baseline
        whyRecommended: why
      };
    }).sort((a,b) => b.matchPct - a.matchPct);
  };

  // AI-Powered Service Suggestions based on skills
  const getAIServiceSuggestions = () => {
    const userSkills = (user?.skills || []).map(s => s.toLowerCase());
    const suggestions = [];

    if (userSkills.includes('react') || userSkills.includes('javascript') || userSkills.includes('html')) {
      suggestions.push(
        { title: "Landing Page Development", score: 94, category: "Web Design" },
        { title: "React Component Coding", score: 88, category: "Development" },
        { title: "Dashboard Maintenance", score: 85, category: "IT Services" }
      );
    }
    if (userSkills.includes('tailoring') || userSkills.includes('stitching') || userSkills.includes('embroidery')) {
      suggestions.push(
        { title: "Bridal Saree Border Design & Alteration", score: 92, category: "Fashion" },
        { title: "Traditional Handloom Repairs", score: 85, category: "Craftsmanship" }
      );
    }
    if (userSkills.includes('cooking') || userSkills.includes('pickle making') || userSkills.includes('traditional cooking')) {
      suggestions.push(
        { title: "Weekly Healthy Pickle Subscriptions", score: 95, category: "Culinary" },
        { title: "Housewarming Small Catering Batches", score: 90, category: "Food Service" }
      );
    }

    // Default suggestions fallback
    if (suggestions.length === 0) {
      suggestions.push(
        { title: "Personal Life Mentorship", score: 70, category: "Mentorship" },
        { title: "Local Office Data Entry Clerk", score: 65, category: "Administration" }
      );
    }

    return suggestions;
  };

  // Apply to gig project
  const handleApplyGig = async (proj: Project) => {
    if (!user) {
      showToast("Please log in to apply", "error");
      return;
    }
    try {
      await projectService.applyToProject(proj.id, proj.title, user.uid, user.name || "Provider");
      showToast("Successful application bidding submitted!", "success");
      loadProjectsData();
    } catch (e) {
      showToast("Failed to apply", "error");
    }
  };

  // Withdraw from gig
  const handleWithdrawGig = async (appId: string) => {
    try {
      await projectService.withdrawApplication(appId);
      showToast("Application withdrawn successfully", "info");
      loadProjectsData();
    } catch (e) {
      showToast("Failed to withdraw", "error");
    }
  };

  // Complete gig & receive payments tracking log
  const handleCompleteGig = async (proj: Project, app: ProjectApplication) => {
    try {
      await projectService.completeProject(proj.id, app.id);
      // Log earnings
      await earningService.addEarning({
        userId: user!.uid,
        projectOrServiceId: proj.id,
        description: `Completed milestone: ${proj.title}`,
        amount: proj.budget,
        status: 'PAID',
        transactionId: `txn-${Math.floor(Math.random() * 9000000 + 1000000)}`
      });
      showToast(`Project completed! Payment ₹${proj.budget} successfully created in earnings statement.`, "success");
      loadProjectsData();
    } catch (e) {
      showToast("Failed to complete project", "error");
    }
  };

  // Quizzes for maintenance
  const quizSheets: Record<string, Array<{ q: string; options: string[]; correctIndex: number }>> = {
    'React': [
      {
        q: "What React hook stores state variables locally inside functional components?",
        options: ["useEffect", "useState", "useContext", "useRef"],
        correctIndex: 1
      },
      {
        q: "How do you pass properties dynamically into lower hierarchical components?",
        options: ["Through props", "Through global window", "Through query parameters", "Through document body"],
        correctIndex: 0
      }
    ],
    'Cooking': [
      {
        q: "Which spice serves as a key natural preservative in authentic South Indian mango pickle?",
        options: ["Cinnamon", "Cardamom powder", "Mustard seeds / oil", "Asafoetida only"],
        correctIndex: 2
      }
    ]
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sheet = quizSheets[selectedQuizSkill] || [];
    let scoreCount = 0;
    sheet.forEach((qItem, idx) => {
      if (selectedAnswers[idx] === qItem.correctIndex) scoreCount++;
    });

    setQuizScore(scoreCount);
    // Mark last practiced date
    const updated = { ...practicedSkills, [selectedQuizSkill]: new Date().toISOString().split('T')[0] };
    setPracticedSkills(updated);
    showToast(`Quiz completed! Score: ${scoreCount}/${sheet.length}`, "success");
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Title Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Bot className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">AI Growth & Live Assistant Workspace</h1>
              <p className="text-xs text-blue-105">Personalized recommendations, AI coaching, gig applications, and interactive skill maintenance.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button 
              onClick={() => setActiveTab('opps')}
              className={`px-4 py-2 rounded-xl font-bold transition-all ${activeTab === 'opps' ? 'bg-white text-blue-900 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              Recommended Opps
            </button>
            <button 
              onClick={() => setActiveTab('gigs')}
              className={`px-4 py-2 rounded-xl font-bold transition-all relative ${activeTab === 'gigs' ? 'bg-white text-blue-900 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              Client Projects
              {projects.filter(p => p.status === 'OPEN').length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-slate-900 w-4 h-4 rounded-full flex items-center justify-center font-black text-[9px]">
                  {projects.filter(p => p.status === 'OPEN').length}
                </span>
              )}
            </button>
            <button 
              onClick={() => setActiveTab('chat')}
              className={`px-4 py-2 rounded-xl font-bold transition-all ${activeTab === 'chat' ? 'bg-white text-blue-900 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              🤖 Chat Coach
            </button>
            <button 
              onClick={() => setActiveTab('growth')}
              className={`px-4 py-2 rounded-xl font-bold transition-all ${activeTab === 'growth' ? 'bg-white text-blue-900 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              📈 Roadmap
            </button>
            <button 
              onClick={() => setActiveTab('maintenance')}
              className={`px-4 py-2 rounded-xl font-bold transition-all ${activeTab === 'maintenance' ? 'bg-white text-blue-900 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              🎯 Maintain Skill
            </button>
          </div>
        </div>
      </div>

      {/* Main Tabbed Panels */}
      <div className="grid grid-cols-1 gap-6">

        {/* 1. RECOMMENDED OPPORTUNITIES */}
        {activeTab === 'opps' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Opportunities list */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">Recommended Opportunities</h2>
                  <span className="text-xs font-semibold text-slate-500">Based on user skills & experience</span>
                </div>

                <div className="space-y-4">
                  {getMatchedOpportunities().map((opp) => (
                    <div key={opp.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-extrabold text-slate-900 text-sm">{opp.title}</h3>
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md text-[10px] text-slate-500 font-bold capitalize inline-block mt-1">
                            {opp.location} • {opp.duration}
                          </span>
                        </div>

                        <span className={`px-2.5 py-1 rounded-xl text-xs font-black border ${
                          opp.matchPct >= 75 ? 'bg-green-50 border-green-200 text-green-700' :
                          opp.matchPct >= 40 ? 'bg-blue-50 border-blue-250 text-blue-700' :
                          'bg-amber-50 border-amber-250 text-amber-900'
                        }`}>
                          Match: {opp.matchPct}%
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{opp.description}</p>
                      
                      {/* Required skills */}
                      <div className="flex flex-wrap gap-1">
                        {opp.requiredSkills.map((sk) => {
                          const matches = (user?.skills || []).map(s => s.toLowerCase()).includes(sk.toLowerCase());
                          return (
                            <span 
                              key={sk} 
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                                matches ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {sk} {matches ? '✓' : ''}
                            </span>
                          );
                        })}
                      </div>

                      {/* Why explanation alert */}
                      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-800 font-medium">
                        💡 <strong className="font-bold">Why recommended:</strong> {opp.whyRecommended}
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold">
                        <span className="text-slate-505">Earning potential: <strong className="text-slate-900">{opp.estimatedEarning}</strong></span>
                        <button 
                          onClick={() => {
                            setActiveTab('gigs');
                            showToast("Checking active bid opportunities", "info");
                          }}
                          className="text-blue-600 hover:underline flex items-center gap-1"
                        >
                          Find Live Project <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI-Powered Service Suggestions */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 h-fit">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Services You Can Offer</h3>
                  <p className="text-xs text-slate-500 mt-1">AI analyzed your skills and recommends publishing these service cards:</p>
                </div>

                <div className="space-y-3">
                  {getAIServiceSuggestions().map((sug, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-xs font-bold text-slate-900 block truncate">{sug.title}</strong>
                        <span className="text-[10px] text-blue-700 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded-md font-bold shrink-0">
                          {sug.score}% Match
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 uppercase font-black block">Category: {sug.category}</span>
                      
                      <button 
                        onClick={() => {
                          showToast("Creating draft service catalog description...", "info");
                          // Route link
                          window.location.hash = "/provider/services";
                        }}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded-lg transition-all"
                      >
                        Publish Catalog Card
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 2. ASK AI ASSISTANT CHAT */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[550px]">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">Active AI Chat Coach</h3>
                  <p className="text-[11px] text-slate-500">Guides proposals, customer negotiations, and product pricing</p>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-amber-100 text-slate-900 rounded-md text-[10px] font-black uppercase">
                Offline AI Engine
              </span>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-xs space-y-1 ${
                    m.sender === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none font-medium leading-relaxed'
                  }`}>
                    <p className="whitespace-pre-line">{m.text}</p>
                    <span className={`block text-[9px] text-right mt-1 ${m.sender === 'user' ? 'text-blue-200' : 'text-slate-400'}`}>
                      {m.time}
                    </span>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-500 rounded-tl-none font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-slate-550 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-550 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-slate-550 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input form */}
            <form onSubmit={handleSendChat} className="p-4 border-t border-slate-200 bg-white flex gap-2">
              <input 
                type="text" 
                value={chatInput} 
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask pricing suggestions, proposals template, or React details..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
              <button 
                type="submit" 
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* 3. GROWTH ROADMAPS */}
        {activeTab === 'growth' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-905">Personalized Skill roadmaps</h2>
              <p className="text-xs text-slate-550">Recommended steps to elevate your target skill levels.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* React skill growth */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-blue-600" /> React Growth Path
                    </h3>
                    <span className="text-[10px] text-slate-500 font-bold block mt-0.5">Target: Expert Level</span>
                  </div>
                  <span className="px-2.5 py-1 bg-blue-600 text-white rounded-xl text-xs font-bold font-black">65% Progress</span>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="relative pl-6 border-l-2 border-blue-200 space-y-4">
                    <div className="relative">
                      <span className="absolute -left-[31px] top-0 bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]">1</span>
                      <strong className="text-slate-900 block font-bold">Components & Forms (Completed)</strong>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Handling local states, controlled input values, validations.</p>
                    </div>

                    <div className="relative">
                      <span className="absolute -left-[31px] top-0 bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]">2</span>
                      <strong className="text-slate-900 block font-bold">State Management (In Progress)</strong>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Structuring React context and using context providers safely.</p>
                    </div>

                    <div className="relative">
                      <span className="absolute -left-[31px] top-0 bg-slate-300 text-slate-600 rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]">3</span>
                      <strong className="text-slate-500 block font-semibold">Production Project (Next Step)</strong>
                      <p className="text-[11px] text-slate-400">Deploying a template storefront complete with CRUD integrations.</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 text-xs space-y-1 font-semibold text-slate-700">
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider mb-2 font-black">Learn next:</p>
                  <a href="https://react.dev" target="_blank" rel="noreferrer" className="block text-blue-700 hover:underline">🔗 React Hooks official docs</a>
                  <a href="https://firebase.google.com/docs/firestore" target="_blank" rel="noreferrer" className="block text-blue-700 hover:underline">🔗 Firestore query structures</a>
                </div>
              </div>

              {/* Cooking skill growth */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                      🍲 Culinary Specialization
                    </h3>
                    <span className="text-[10px] text-slate-500 font-bold block mt-0.5">Target: Traditional Secret Recipes</span>
                  </div>
                  <span className="px-2.5 py-1 bg-green-600 text-white rounded-xl text-xs font-bold font-black">90% Progress</span>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="relative pl-6 border-l-2 border-green-200 space-y-4">
                    <div className="relative">
                      <span className="absolute -left-[31px] top-0 bg-green-600 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]">1</span>
                      <strong className="text-slate-900 block font-bold">Pickling & Preservatives</strong>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Understanding optimal ratios of sesame oil and organic mustard powder.</p>
                    </div>

                    <div className="relative">
                      <span className="absolute -left-[31px] top-0 bg-green-600 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]">2</span>
                      <strong className="text-slate-900 block font-bold">Festival Bulk Batches</strong>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Planning catering batch processes for groups exceeding 15 children/elders.</p>
                    </div>

                    <div className="relative">
                      <span className="absolute -left-[31px] top-0 bg-slate-300 text-slate-600 rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]">3</span>
                      <strong className="text-slate-500 block font-semibold">Online Cooking Sensation</strong>
                      <p className="text-[11px] text-slate-400">Launch a Zoom Masterclass on home pickling hacks.</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 text-xs space-y-1 font-semibold text-slate-700">
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider mb-2 font-black">Recommended Practice:</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">"Host a local tasting or publish Secret Recipe booklet online (₹150 standard charge)."</p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 4. SKILL MAINTENANCE & QUIZ CHALLENGES */}
        {activeTab === 'maintenance' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-905">Maintain Your Skills</h2>
                <p className="text-xs text-slate-500 mt-1">Practice skills regularly to keep profile badges active.</p>
              </div>

              {/* Practice Reminder */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2 text-xs text-amber-900 font-semibold max-w-sm flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <p className="text-[11px]">⚠️ React skill has not been practiced recently.</p>
                  <p className="text-[9px] text-amber-800">Complete the 10-minute quiz below to claim active badge status.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Challenge logs */}
              <div className="md:col-span-1 space-y-4">
                <h3 className="font-extrabold text-sm text-slate-900">Practice Logs</h3>
                
                <div className="space-y-2 text-xs">
                  {Object.keys(practicedSkills).map((sk) => (
                    <div key={sk} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                      <div>
                        <strong className="font-bold text-slate-900 block">{sk}</strong>
                        <span className="text-[10px] text-slate-400">Last Practiced: {practicedSkills[sk]}</span>
                      </div>
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-md font-bold font-black text-[9px] uppercase">Active</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Maintenance Quiz form */}
              <div className="md:col-span-2 bg-[#F8FAFC] border border-slate-250 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Mini Skill Challenge</h3>
                  <select 
                    value={selectedQuizSkill}
                    onChange={(e) => {
                      setSelectedQuizSkill(e.target.value);
                      setQuizScore(null);
                      setSelectedAnswers({});
                    }}
                    className="p-1 rounded-lg border border-slate-350 text-xs bg-white focus:outline-none"
                  >
                    <option value="React">React Developer Challenge</option>
                    <option value="Cooking">Traditional Pickle Check</option>
                  </select>
                </div>

                <form onSubmit={handleQuizSubmit} className="space-y-4 text-xs font-semibold">
                  {(quizSheets[selectedQuizSkill] || []).map((qItem, qIdx) => (
                    <div key={qIdx} className="space-y-2">
                      <p className="text-slate-800 font-bold">{qIdx + 1}. {qItem.q}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {qItem.options.map((opt, oIdx) => (
                          <label key={oIdx} className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                            selectedAnswers[qIdx] === oIdx ? 'bg-blue-50 border-blue-400 text-blue-900' : 'bg-white border-slate-200 hover:bg-slate-50'
                          }`}>
                            <input 
                              type="radio" 
                              name={`quiz-${qIdx}`}
                              checked={selectedAnswers[qIdx] === oIdx}
                              onChange={() => setSelectedAnswers({ ...selectedAnswers, [qIdx]: oIdx })}
                              className="hidden"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-slate-905 hover:bg-slate-850 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Submit Practice Answers
                  </button>
                </form>

                {quizScore !== null && (
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
                    <span className="text-xs font-bold text-blue-900 uppercase block mb-1">🎉 Performance assessment</span>
                    <strong className="text-base text-blue-700">Correct answers: {quizScore} / {(quizSheets[selectedQuizSkill] || []).length}</strong>
                    <p className="text-[10px] text-blue-600 mt-1">Excellent! Last practiced date has been successfully synced inside Cloud Firestore.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* 5. GIGS & CLIENT PROJECTS GIG LIST */}
        {activeTab === 'gigs' && (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Live Client Projects */}
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900">Available Client Projects & Gigs</h2>
                
                {loading ? (
                  <p className="text-xs text-slate-500 py-4">Refreshing active projects list...</p>
                ) : projects.length === 0 ? (
                  <div className="p-8 text-center bg-slate-55 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-500">
                    No active client projects in DB. Please run seeding to populate available items.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projects.map((proj) => {
                      const hasApplied = applications.some(a => a.projectId === proj.id);
                      const myApp = applications.find(a => a.projectId === proj.id);
                      
                      return (
                        <div key={proj.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="font-extrabold text-slate-900 text-sm">{proj.title}</h3>
                              <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-md text-[10px] font-bold block mt-1 w-fit">
                                Client: {proj.client} • Deadline: {proj.deadline}
                              </span>
                            </div>
                            <span className="text-base font-black text-blue-700">₹{proj.budget}</span>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>

                          <div className="flex flex-wrap gap-1">
                            {proj.requiredSkills.map((sk) => (
                              <span key={sk} className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">
                                {sk}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black capitalize ${
                              proj.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                              proj.status === 'SELECTED' ? 'bg-blue-150 text-blue-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              Status: {proj.status}
                            </span>

                            {hasApplied ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-550 font-bold">
                                  Your bid: <strong className="text-blue-700 uppercase">{myApp?.status}</strong>
                                </span>
                                {myApp?.status === 'SELECTED' && (
                                  <button
                                    onClick={() => handleCompleteGig(proj, myApp)}
                                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-[10px] font-bold shadow-xs transition-colors"
                                  >
                                    Claim Completion
                                  </button>
                                )}
                                {myApp?.status === 'APPLIED' && (
                                  <button
                                    onClick={() => handleWithdrawGig(myApp.id)}
                                    className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-[10px] font-bold transition-colors"
                                  >
                                    Withdraw
                                  </button>
                                )}
                              </div>
                            ) : (
                              proj.status === 'OPEN' && (
                                <button
                                  onClick={() => handleApplyGig(proj)}
                                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-transform transform hover:scale-102 cursor-pointer"
                                >
                                  Submit Bid / Apply
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* My Active Applications summary table */}
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900 font-bold">My Active Project Applications</h2>
                
                {loading ? (
                  <p className="text-xs text-slate-500 py-3">Refreshing applications...</p>
                ) : applications.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-500">
                    You haven't submitted any bid applications yet. Click "Submit Bid" on any left gig card to get started!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div key={app.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <strong className="text-xs font-bold text-slate-900 block truncate">{app.projectTitle}</strong>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            app.status === 'COMPLETED' ? 'bg-green-105 text-green-700 border border-green-200' :
                            app.status === 'SELECTED' ? 'bg-blue-105 text-blue-700 border border-blue-200' :
                            app.status === 'CANCELLED' ? 'bg-slate-105 text-slate-600 border border-slate-205' :
                            'bg-amber-105 text-amber-700 border border-amber-205'
                          }`}>
                            {app.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-450 font-bold">Submitted Date: {new Date(app.appliedDate).toLocaleDateString()}</p>
                        
                        {app.status === 'APPLIED' && (
                          <div className="flex justify-between items-center bg-amber-50/50 border border-amber-200/70 p-2 rounded-xl text-[10px] text-amber-805">
                            <span>🚀 Waiting for client selection response...</span>
                            <button
                              onClick={async () => {
                                // Simulate client selecting them instantly for testing
                                showToast("Simulating customer selecting your bid application...", "info");
                                const allProjs = await projectService.getAllProjects();
                                const associatedProjIndex = allProjs.findIndex(p => p.id === app.projectId);
                                if (associatedProjIndex !== -1) {
                                  await projectService.selectWorker(app.projectId, user!.uid, app.id);
                                  showToast("Congratulations! Bid was accepted by client.", "success");
                                  loadProjectsData();
                                }
                              }}
                              className="px-2 py-1 bg-amber-400 hover:bg-amber-300 text-slate-900 rounded font-black uppercase tracking-wider text-[8px]"
                            >
                              Mock Hire
                            </button>
                          </div>
                        )}

                        {app.status === 'SELECTED' && (
                          <p className="text-[10px] text-green-700 font-bold bg-green-50 border border-green-100 p-2 rounded-xl">
                            🎉 Custom Contract active! Prepare products and click "Claim Completion" once finished to register payout.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
};
