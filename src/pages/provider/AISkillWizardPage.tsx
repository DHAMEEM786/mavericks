import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSeniorMode } from '../../contexts/SeniorModeContext';
import { aiService, AIExtractedSkills } from '../../services/aiService';
import { skillService } from '../../services/skillService';
import { profileService } from '../../services/profileService';
import { Mic, Sparkles, CheckCircle2, Star, ArrowRight, Bot, Volume2, FileText, ChevronRight, ChevronLeft, RefreshCw } from 'lucide-react';

export const AISkillWizardPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { language, setLanguage } = useLanguage();
  const { isSeniorMode } = useSeniorMode();
  const navigate = useNavigate();

  // Wizard Modes: 'voice' | 'text'
  const [activeMode, setActiveMode] = useState<'voice' | 'text'>('voice');
  const [loading, setLoading] = useState(false);
  const [extractedResult, setExtractedResult] = useState<AIExtractedSkills | null>(null);

  // TEXT MODE STATE
  const [promptInput, setPromptInput] = useState(
    'I have 25 years of experience making traditional Tamil snacks and pickles and I also teach cooking.'
  );

  // VOICE MODE STEP BY STEP STATE
  const [currentStep, setCurrentStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoListen, setAutoListen] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [voiceForm, setVoiceForm] = useState({
    specialization: '',
    bioAndExperience: '',
    languages: 'Tamil, English',
    hasPartners: false,
    partnerDetails: ''
  });

  const steps = [
    {
      id: 'specialization',
      title: 'Core Specialization',
      question: {
        en: 'What is your main skill or specialization? For example: home cooking, tailoring, or caregiving.',
        ta: 'உங்களது முக்கியத் தொழில் அல்லது நிபுணத்துவம் என்ன? உதாராணத்திற்கு: சமையல், தையல், அல்லது முதியோர் பராமரிப்பு.',
        hi: 'आपका मुख्य कौशल या विशेषता क्या है? उदाहरण के लिए: घर का खाना बनाना, सिलाई, या देखभाल।'
      },
      placeholder: 'e.g. Traditional Home Cooking & Pickle Making'
    },
    {
      id: 'bioAndExperience',
      title: 'Experience & Story',
      question: {
        en: 'How many years of experience do you have, and what is your story or background?',
        ta: 'உங்களுக்கு எத்தனை வருட அனுபவம் உள்ளது, மற்றும் உங்களது பின்னணி கதை என்ன?',
        hi: 'आपको कितने वर्षों का अनुभव है, और आपकी कहानी या पृष्ठभूमि क्या है?'
      },
      placeholder: 'e.g. I have 25 years of experience cooking for community festivals.'
    },
    {
      id: 'languages',
      title: 'Languages Spoken',
      question: {
        en: 'What languages do you speak? Please name them, like Tamil and English.',
        ta: 'நீங்கள் என்னென்ன மொழிகள் பேசுவீர்கள்? உதாரணமாக: தமிழ் மற்றும் ஆங்கிலம்.',
        hi: 'आप कौन सी भाषाएं बोलते हैं? कृपया उनके नाम बताएं, जैसे तमिल और अंग्रेजी।'
      },
      placeholder: 'e.g. Tamil, English'
    },
    {
      id: 'partners',
      title: 'Partners & Group Details',
      question: {
        en: 'Do you work alone or with partners or family members? If so, tell me their names and roles.',
        ta: 'நீங்கள் தனியாக வேலை செய்கிறீர்களா அல்லது கூட்டாளிகள்/குடும்ப உறுப்பினர்களுடனா? இருந்தால் அவர்களின் விவரங்களை விவரிக்கவும்.',
        hi: 'क्या आप अकेले काम करते हैं या भागीदारों/परिवार के सदस्यों के साथ? उनका विवरण दें।'
      },
      placeholder: 'e.g. Yes, my daughter Lakshmi helps me pack and deliver foods.'
    }
  ];

  // TEXT-TO-SPEECH (TTS)
  const speakQuestion = (stepIdx: number) => {
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-speech is not supported on this browser', 'info');
      return;
    }
    window.speechSynthesis.cancel();
    
    const qText = steps[stepIdx].question[language as 'en' | 'ta' | 'hi'] || steps[stepIdx].question.en;
    const utterance = new SpeechSynthesisUtterance(qText);
    
    if (language === 'ta') {
      utterance.lang = 'ta-IN';
    } else if (language === 'hi') {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-US';
    }

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith(utterance.lang));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      if (autoListen) {
        startSpeechToText();
      }
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  // SPEECH-TO-TEXT (STT)
  const startSpeechToText = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMsg('Speech Recognition not supported in this browser. Try Chrome.');
      return;
    }

    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsListening(true);
    setErrorMsg('');

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      if (language === 'ta') {
        recognition.lang = 'ta-IN';
      } else if (language === 'hi') {
        recognition.lang = 'hi-IN';
      } else {
        recognition.lang = 'en-US';
      }

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleUpdateField(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech error:', event.error);
        if (event.error !== 'no-speech') {
          setErrorMsg(`Voice input error: ${event.error}. Please type manually if needed.`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Failed to initiate microphone.');
      setIsListening(false);
    }
  };

  const handleUpdateField = (val: string) => {
    const fieldName = steps[currentStep].id;
    setVoiceForm(prev => ({
      ...prev,
      [fieldName]: val
    }));
  };

  // Trigger TTS on Step Change
  useEffect(() => {
    if (activeMode === 'voice' && !extractedResult) {
      speakQuestion(currentStep);
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentStep, activeMode, extractedResult]);

  // COMBINE AND EXTRACT SKILLS FROM VOICE FORM
  const handleCompileVoiceForm = async () => {
    setLoading(true);
    try {
      // 1. Determine experience years
      const expStr = voiceForm.bioAndExperience;
      const numMatch = expStr.match(/(\d+)/);
      const years = numMatch ? Number(numMatch[1]) : 5;

      // 2. Parse language comma list
      const langs = voiceForm.languages
        .split(',')
        .map(l => l.trim())
        .filter(l => l.length > 0);

      // 3. Determine family partners
      const partnersText = voiceForm.partnerDetails.toLowerCase();
      const hasPartners = partnersText.includes('yes') || partnersText.length > 8;

      // 4. Save structured details in Firestore
      if (user?.uid) {
        await profileService.saveProviderProfile(user.uid, {
          specialization: voiceForm.specialization,
          experienceYears: years,
          languagesSpoken: langs,
          hasPartners,
          partnerDetails: voiceForm.partnerDetails,
          bio: `${voiceForm.specialization} specialist with ${years} years experience.`,
          about: voiceForm.bioAndExperience
        });
        showToast('Onboarding profile details saved to database!', 'success');
      }

      // 5. Build prompt text for AI Skill Analyzer
      const combinedNarrative = `I specialize in ${voiceForm.specialization}. My background is ${voiceForm.bioAndExperience}. Languages spoken: ${voiceForm.languages}. Team and partner details: ${voiceForm.partnerDetails}`;
      
      const skills = await aiService.extractSkills(combinedNarrative);
      setExtractedResult(skills);
      showToast('AI analyzed your conversational answers and structured your skills!', 'success');
    } catch (e) {
      showToast('Failed to compile profile data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // EXTRACT FROM TEXT MODE Direct Prompt
  const handleExtractSkillsText = async () => {
    if (!promptInput.trim()) return;
    setLoading(true);
    try {
      const res = await aiService.extractSkills(promptInput);
      
      // Auto extract some metadata roughly
      if (user?.uid) {
        await profileService.saveProviderProfile(user.uid, {
          specialization: promptInput.includes('cook') ? 'Home Cooking' : promptInput.includes('tailor') ? 'Tailoring' : 'General Skill-Share',
          experienceYears: 10,
          languagesSpoken: ['Tamil', 'English'],
          hasPartners: false,
          partnerDetails: '',
          bio: 'AI on boarded profile.',
          about: promptInput
        });
      }
      
      setExtractedResult(res);
      showToast('AI analyzed experience text and listed skills!', 'success');
    } catch (err: any) {
      showToast('Error extracting skills', 'error');
    } finally {
      setLoading(false);
    }
  };

  // CONFIRM SKILLS & REDIRECT
  const handleConfirmSkills = async () => {
    if (!extractedResult || !user?.uid) {
      showToast('Please log in first', 'error');
      return;
    }
    const providerId = user.uid;
    setLoading(true);
    try {
      const formattedSkills = extractedResult.skills.map(s => ({
        providerId,
        skillName: s.name,
        skillLevel: s.level,
        experienceYears: s.experience,
        aiConfidence: s.aiConfidence,
        category: s.category,
      }));

      await skillService.saveBatchSkills(providerId, formattedSkills);
      showToast('Skills confirmed and published to Firestore!', 'success');
      navigate('/provider/business');
    } catch (err: any) {
      showToast('Error saving skills', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`max-w-4xl mx-auto pb-16 ${isSeniorMode ? 'space-y-10' : 'space-y-8'}`}>
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex items-center justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>AI Voice-Guided Guide Assistant</span>
          </div>
          <h1 className={`${isSeniorMode ? 'text-3xl sm:text-5xl font-black' : 'text-2xl sm:text-4xl font-extrabold'} tracking-tight`}>
            Conversational Onboarding
          </h1>
          <p className={`text-blue-105 leading-relaxed ${isSeniorMode ? 'text-base font-semibold' : 'text-xs sm:text-sm'}`}>
            Let's build your SilverHands profile today. Choose interactive Voice Guidance to answer simple verbal questions, or type your background in free-text.
          </p>
        </div>
        <div className="hidden md:block">
          <Bot className="w-20 h-20 text-blue-200 animate-bounce" />
        </div>
      </div>

      {/* Mode Switches */}
      {!extractedResult && (
        <div className="flex gap-4 p-1.5 bg-slate-100 rounded-2xl max-w-xs mx-auto">
          <button
            onClick={() => setActiveMode('voice')}
            className={`flex-1 py-2 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeMode === 'voice' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Voice Guide</span>
          </button>
          <button
            onClick={() => setActiveMode('text')}
            className={`flex-1 py-2 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeMode === 'text' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Classic Text</span>
          </button>
        </div>
      )}

      {/* 1. Conversational Voice Wizard */}
      {activeMode === 'voice' && !extractedResult && (
        <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden ${
          isSeniorMode ? 'p-8 sm:p-10 space-y-8' : 'p-6 sm:p-8 space-y-6'
        }`}>
          
          {/* Stepper Header */}
          <div className="flex items-center justify-between border-b border-slate-105 pb-4">
            <span className={`font-extrabold text-blue-600 uppercase tracking-widest ${isSeniorMode ? 'text-sm' : 'text-xs'}`}>
              Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}
            </span>
            <div className="flex gap-1">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 w-6 rounded-full transition-all duration-300 ${
                    i === currentStep ? 'bg-blue-600' : i < currentStep ? 'bg-blue-300' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Inline Language Selector for Seniors/Homemakers */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
            <div className="text-left font-semibold">
              <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wider">Choose Assistant Language</span>
              <h4 className="text-xs font-extrabold text-slate-800 mt-1">உதவி பக்கத்தின் மொழி தேர்வு / सहायक भाषा चुनें</h4>
            </div>
            <div className="flex bg-slate-200/60 p-1 rounded-xl text-xs font-bold gap-1 shrink-0">
              <button 
                type="button" 
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-lg transition-all ${language === 'en' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-650 hover:bg-slate-300/30'}`}
              >
                English
              </button>
              <button 
                type="button" 
                onClick={() => setLanguage('ta')}
                className={`px-3 py-1 rounded-lg transition-all ${language === 'ta' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-650 hover:bg-slate-300/30'}`}
              >
                தமிழ் (Tamil)
              </button>
              <button 
                type="button" 
                onClick={() => setLanguage('hi')}
                className={`px-3 py-1 rounded-lg transition-all ${language === 'hi' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-650 hover:bg-slate-300/30'}`}
              >
                हिंदी (Hindi)
              </button>
            </div>
          </div>

          {/* Voice Assistant Avatar */}
          <div className="flex flex-col items-center py-6 space-y-3">
            <div className="relative">
              <div
                className={`absolute inset-0 bg-blue-500 rounded-full blur-md opacity-25 scale-150 transition-transform ${
                  isSpeaking ? 'animate-ping' : isListening ? 'animate-pulse scale-175' : 'hidden'
                }`}
              />
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center border-4 relative transition-all shadow-md ${
                  isListening
                    ? 'bg-red-50 border-red-500 text-red-500 animate-pulse'
                    : isSpeaking
                    ? 'bg-blue-50 border-blue-500 text-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <Mic className={`w-8 h-8 ${isListening ? 'scale-110' : ''}`} />
              </div>
            </div>
            
            <span className={`font-semibold ${isSeniorMode ? 'text-sm text-slate-700' : 'text-xs text-slate-500'}`}>
              {isSpeaking
                ? 'Speaking question...'
                : isListening
                ? 'Listening... please answer aloud now!'
                : 'Click speaker or microphone to converse'}
            </span>
          </div>

          {/* Question Text Box */}
          <div className="bg-blue-50 rounded-2xl p-5 border border-blue-101 relative space-y-4">
            {language === 'ta' && (
              <span className="text-[10px] font-black text-rose-600 block bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">
                Elders Tip: கேள்வியை நான் வாசிக்க 'Repeat Question' பட்டனை அழுத்தவும்.
              </span>
            )}
            {language === 'hi' && (
              <span className="text-[10px] font-black text-rose-600 block bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">
                Elders Tip: प्रश्न सुनने के लिए 'Repeat Question' बटन दबाएं।
              </span>
            )}
            <div className="flex items-start gap-3">
              <Bot className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
              <p className={`font-extrabold text-slate-800 leading-relaxed ${isSeniorMode ? 'text-base sm:text-lg' : 'text-sm'}`}>
                {steps[currentStep].question[language as 'en' | 'ta' | 'hi'] || steps[currentStep].question.en}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2 border-t border-blue-100/50">
              <button
                onClick={() => speakQuestion(currentStep)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Repeat Question</span>
              </button>
              
              <button
                onClick={startSpeechToText}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Microphone Input</span>
              </button>

              <label className="flex items-center gap-1.5 text-[10px] text-slate-500 ml-auto cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={autoListen}
                  onChange={(e) => setAutoListen(e.target.checked)}
                  className="rounded text-blue-600 border-slate-300"
                />
                <span>Auto-listen after speaking</span>
              </label>
            </div>
          </div>

          {/* Answer Input Review */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">Verbal Answer Review / Manual Edit</label>
              {errorMsg && <span className="text-[10px] text-rose-600 font-bold">{errorMsg}</span>}
            </div>
            <textarea
              rows={3}
              value={
                currentStep === 0 ? voiceForm.specialization :
                currentStep === 1 ? voiceForm.bioAndExperience :
                currentStep === 2 ? voiceForm.languages :
                voiceForm.partnerDetails
              }
              onChange={(e) => handleUpdateField(e.target.value)}
              placeholder={steps[currentStep].placeholder}
              className={`w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none leading-relaxed font-semibold text-slate-800 ${
                isSeniorMode ? 'text-base' : 'text-sm'
              }`}
            />
            {currentStep === 3 && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="voiceHasPartner"
                  checked={voiceForm.hasPartners}
                  onChange={(e) => setVoiceForm(prev => ({ ...prev, hasPartners: e.target.checked }))}
                  className="rounded text-blue-600 border-slate-300"
                />
                <label htmlFor="voiceHasPartner" className="text-xs font-extrabold text-slate-700 cursor-pointer">
                  I work with partners / family (check this box to specify)
                </label>
              </div>
            )}
          </div>

          {/* Stepper Navigation */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-600 disabled:opacity-40 flex items-center gap-1.5 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                onClick={() => setCurrentStep(prev => prev + 1)}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleCompileVoiceForm}
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold text-xs flex items-center gap-2 shadow-md hover:opacity-95 transition-all"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                <span>Compile Profile & Extract Skills</span>
              </button>
            )}
          </div>

        </div>
      )}

      {/* 2. Text Mode Onboarding */}
      {activeMode === 'text' && !extractedResult && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Mic className="w-4 h-4 text-blue-600" />
              <span>Experience Narrative Prompt</span>
            </label>
            <span className="text-xs text-slate-500">Describe your entire background in details</span>
          </div>

          <textarea
            rows={5}
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Describe your story, skills, experiences, and any partners details here..."
            className={`w-full p-4 rounded-2xl border border-slate-350 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none leading-relaxed font-semibold ${
              isSeniorMode ? 'text-base' : 'text-sm'
            }`}
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setPromptInput('I have 25 years of Tamil home cooking experience. My partner is Lakshmi who does the packaging and delivery. We speak Tamil and English.')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Load Sample Snack Specialist Profile
            </button>

            <button
              onClick={handleExtractSkillsText}
              disabled={loading || !promptInput.trim()}
              className="px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-extrabold text-sm shadow-md flex items-center gap-2 transition-all"
            >
              {loading ? (
                <>
                  <Bot className="w-4 h-4 animate-spin" />
                  <span>Extracting Skills...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Extract My Skills with AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Extracted Structured Skills Profile Output */}
      {extractedResult && (
        <div className="bg-gradient-to-br from-blue-50/80 to-indigo-50/50 rounded-3xl p-6 sm:p-8 border-2 border-blue-200 shadow-xl space-y-6 animate-slide-up">
          <div className="flex items-center justify-between border-b border-blue-200/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Your AI-Structured Profile</h2>
                <p className="text-xs text-slate-600">Onboarding content parsed & profile populated successfully!</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-green-150 text-green-800 text-xs font-bold rounded-full">
              Success
            </span>
          </div>

          {/* Display collected info details */}
          <div className="bg-white rounded-2xl p-5 border border-blue-100 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Populated Profile Preview</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-semibold">
              <div>
                <span className="font-bold text-slate-400 block">Core Specialization</span>
                <span className="text-slate-800 text-sm">
                  {voiceForm.specialization || (promptInput.includes('cook') ? 'Home Cooking' : 'Custom Tailoring')}
                </span>
              </div>
              
              <div>
                <span className="font-bold text-slate-400 block">Languages Spoken</span>
                <span className="text-slate-800 text-sm">{voiceForm.languages}</span>
              </div>

              <div>
                <span className="font-bold text-slate-400 block">Has Partner / Group?</span>
                <span className="text-slate-800 text-sm">
                  {voiceForm.hasPartners || voiceForm.partnerDetails ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

            {(voiceForm.hasPartners || voiceForm.partnerDetails) && (
              <div className="pt-2 border-t border-slate-100 text-xs">
                <span className="font-bold text-slate-400 block bg-slate-50 p-1.5 rounded-md mb-1">Partner / Team Description</span>
                <p className="font-medium text-slate-700 leading-relaxed">{voiceForm.partnerDetails || 'Wife लक्ष्मी assists in logistics'}</p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Extracted Skill Items</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {extractedResult.skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-5 border border-blue-100 shadow-sm space-y-3 relative hover:border-blue-400 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                      {skill.category}
                    </span>
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                      ))}
                    </div>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">{skill.name}</h3>

                  <div className="flex items-center justify-between text-xs text-slate-650 pt-2 border-t border-slate-100">
                    <span className="font-bold text-slate-900">{skill.level}</span>
                    <span>{skill.experience} Years Exp</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-blue-200/50">
            <p className="text-xs text-slate-605 font-semibold">
              Confirm your newly structured profile & skills list to compile your business plan.
            </p>
            <button
              onClick={handleConfirmSkills}
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-3 transition-all"
            >
              <span>Confirm My Skills & Build Business</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
