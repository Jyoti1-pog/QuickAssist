import React, { useState, useEffect, useRef } from 'react';
import { Search, Mic, Moon, Sun, Bookmark, Send, Loader, BookmarkCheck, X, Menu } from 'lucide-react';

function QuickAssist() {
  const [darkMode, setDarkMode] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const domains = [
    { id: 'fintech', name: 'FinTech', color: 'from-blue-500 to-blue-600', icon: '💰', keywords: ['budget', 'finance', 'money', 'investment', 'savings', 'loan', 'credit', 'banking'] },
    { id: 'edtech', name: 'EdTech', color: 'from-green-500 to-green-600', icon: '📚', keywords: ['learn', 'study', 'education', 'course', 'tutorial', 'programming', 'coding', 'python'] },
    { id: 'health', name: 'Health', color: 'from-red-500 to-red-600', icon: '❤️', keywords: ['fitness', 'exercise', 'diet', 'nutrition', 'workout', 'mental', 'wellness', 'health'] },
    { id: 'career', name: 'Career', color: 'from-purple-500 to-purple-600', icon: '💼', keywords: ['job', 'interview', 'resume', 'career', 'internship', 'skills', 'professional'] }
  ];

  const suggestedQueries = {
    fintech: ['Best budget strategy for students', 'How to start investing with $100', 'Credit score improvement tips'],
    edtech: ['Python tutorials for beginners', 'Best online courses for web development', 'Study techniques for exam prep'],
    health: ['Daily fitness tips for busy professionals', '30-day workout plan', 'Healthy meal prep ideas'],
    career: ['How to prepare for tech internships', 'Resume writing best practices', 'Interview tips for software engineers']
  };

  const curatedResources = {
    fintech: [
      { title: 'Mint - Budget Tracker', url: 'https://www.mint.com', icon: '📊' },
      { title: 'Investopedia Learning', url: 'https://www.investopedia.com', icon: '📈' },
      { title: 'NerdWallet Guides', url: 'https://www.nerdwallet.com', icon: '💡' }
    ],
    edtech: [
      { title: 'freeCodeCamp', url: 'https://www.freecodecamp.org', icon: '💻' },
      { title: 'Coursera', url: 'https://www.coursera.org', icon: '🎓' },
      { title: 'Khan Academy', url: 'https://www.khanacademy.org', icon: '📖' }
    ],
    health: [
      { title: 'MyFitnessPal', url: 'https://www.myfitnesspal.com', icon: '🏃' },
      { title: 'Headspace', url: 'https://www.headspace.com', icon: '🧘' },
      { title: 'Healthline', url: 'https://www.healthline.com', icon: '🏥' }
    ],
    career: [
      { title: 'LinkedIn Learning', url: 'https://www.linkedin.com/learning', icon: '🔗' },
      { title: 'Glassdoor Interview Prep', url: 'https://www.glassdoor.com', icon: '🎯' },
      { title: 'Indeed Career Guide', url: 'https://www.indeed.com/career-advice', icon: '📝' }
    ]
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    const stored = localStorage.getItem('quickassist_bookmarks');
    if (stored) {
      try {
        setBookmarks(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing bookmarks:', e);
      }
    }
    
    const darkModeStored = localStorage.getItem('quickassist_darkmode');
    if (darkModeStored) {
      try {
        setDarkMode(JSON.parse(darkModeStored));
      } catch (e) {
        console.error('Error parsing dark mode:', e);
      }
    }
  }, []);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsListening(false);
      };
      
      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const detectDomain = (text) => {
    const lowerText = text.toLowerCase();
    for (const domain of domains) {
      if (domain.keywords.some(keyword => lowerText.includes(keyword))) {
        return domain.id;
      }
    }
    return 'general';
  };

  const generateAIResponse = async (userQuery, domain) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const responses = {
      fintech: `Here's a smart financial strategy:\n\n1. Track Every Expense: Use budgeting apps to monitor where your money goes\n2. 50-30-20 Rule: 50% needs, 30% wants, 20% savings\n3. Emergency Fund: Build 3-6 months of expenses\n4. Automate Savings: Set up automatic transfers to savings accounts\n5. Start Small with Investing: Consider index funds or ETFs for long-term growth\n\nRemember: Financial wellness is a journey, not a destination!`,
      edtech: `Let's get you started with learning:\n\n1. Start with Fundamentals: Build a strong foundation in basics\n2. Practice Daily: Consistency beats intensity - 30 mins daily beats 3 hours weekly\n3. Build Projects: Apply knowledge through hands-on projects\n4. Join Communities: Connect with learners on Discord, Reddit, or forums\n5. Use Multiple Resources: Combine video tutorials, documentation, and interactive coding\n\nPro tip: Learn by teaching others - it solidifies your understanding!`,
      health: `Here's your personalized health guidance:\n\n1. Morning Routine: Start with 10 mins stretching and hydration\n2. Balanced Nutrition: Focus on whole foods, lean proteins, and vegetables\n3. Regular Exercise: 150 mins moderate activity per week\n4. Quality Sleep: Aim for 7-9 hours with consistent schedule\n5. Mental Wellness: Practice mindfulness, meditation, or journaling\n\nRemember: Small consistent changes lead to big results!`,
      career: `Career success strategy:\n\n1. Skill Development: Focus on in-demand technical and soft skills\n2. Network Actively: Attend meetups, conferences, and online communities\n3. Build Portfolio: Showcase projects on GitHub, personal website, or blog\n4. Practice Interviews: Mock interviews and coding challenges regularly\n5. Stay Updated: Follow industry trends and emerging technologies\n\nKey insight: Your network is your net worth - invest in relationships!`,
      general: `I'm here to help! Based on your query, I can provide guidance on:\n\n• FinTech: Budget management, investments, financial planning\n• EdTech: Learning resources, study strategies, skill development\n• Health: Fitness tips, nutrition guidance, wellness practices\n• Career: Job search, interview prep, professional growth\n\nPlease select a domain or rephrase your question for more specific guidance!`
    };
    
    return responses[domain] || responses.general;
  };

  const handleSubmit = async () => {
    if (!query.trim() || isLoading) return;

    const detectedDomain = selectedDomain || detectDomain(query);
    const userMessage = { type: 'user', content: query, timestamp: Date.now() };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    const currentQuery = query;
    setQuery('');
    setSuggestions([]);

    try {
      const aiResponse = await generateAIResponse(currentQuery, detectedDomain);
      const aiMessage = {
        type: 'ai',
        content: aiResponse,
        domain: detectedDomain,
        resources: detectedDomain !== 'general' ? curatedResources[detectedDomain] : [],
        timestamp: Date.now(),
        query: userMessage.content
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'ai',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    
    if (value.length > 2) {
      const detected = detectDomain(value);
      if (detected !== 'general' && suggestedQueries[detected]) {
        setSuggestions(suggestedQueries[detected].filter(q => 
          q.toLowerCase().includes(value.toLowerCase())
        ).slice(0, 3));
      }
    } else {
      setSuggestions([]);
    }
  };

  const toggleBookmark = (message) => {
    const exists = bookmarks.find(b => b.timestamp === message.timestamp);
    let newBookmarks;
    
    if (exists) {
      newBookmarks = bookmarks.filter(b => b.timestamp !== message.timestamp);
    } else {
      newBookmarks = [...bookmarks, message];
    }
    
    setBookmarks(newBookmarks);
    localStorage.setItem('quickassist_bookmarks', JSON.stringify(newBookmarks));
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('quickassist_darkmode', JSON.stringify(newMode));
  };

  const startVoiceInput = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error('Voice recognition error:', e);
        setIsListening(false);
      }
    }
  };

  const isBookmarked = (message) => {
    return bookmarks.some(b => b.timestamp === message.timestamp);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 backdrop-blur-lg ${darkMode ? 'bg-gray-800/90' : 'bg-white/90'} shadow-lg`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                QA
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  QuickAssist
                </h1>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Unified Instant Guidance Platform
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowBookmarks(!showBookmarks)}
                className={`p-2 rounded-lg transition-all relative ${darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-700'}`}
              >
                <Bookmark className="w-5 h-5" />
                {bookmarks.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {bookmarks.length}
                  </span>
                )}
              </button>
              
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-gray-700 text-yellow-400' : 'hover:bg-gray-100 text-gray-700'}`}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {messages.length === 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <div className="animate-fade-in">
            <h2 className={`text-5xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Get Instant Guidance
            </h2>
            <p className={`text-xl mb-8 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              AI-powered assistance across FinTech, EdTech, Health & Career domains
            </p>
          </div>

          {/* Domain Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {domains.map((domain, idx) => (
              <button
                key={domain.id}
                onClick={() => setSelectedDomain(selectedDomain === domain.id ? null : domain.id)}
                className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl ${
                  selectedDomain === domain.id
                    ? `bg-gradient-to-br ${domain.color} text-white scale-105 shadow-2xl`
                    : darkMode
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : 'bg-white text-gray-700 hover:shadow-xl'
                }`}
              >
                <div className="text-4xl mb-3">{domain.icon}</div>
                <h3 className="text-xl font-bold mb-2">{domain.name}</h3>
                <p className={`text-sm ${selectedDomain === domain.id ? 'text-white/90' : darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {domain.keywords.slice(0, 3).join(', ')}
                </p>
                {selectedDomain === domain.id && (
                  <div className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                    <span className="text-green-500">✓</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Interface */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        {messages.map((message, idx) => (
          <div
            key={idx}
            className={`mb-6 animate-slide-in ${message.type === 'user' ? 'flex justify-end' : 'flex justify-start'}`}
          >
            {message.type === 'user' ? (
              <div className={`max-w-[80%] rounded-2xl px-6 py-4 ${darkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'}`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            ) : (
              <div className="max-w-[90%] space-y-4">
                <div className={`rounded-2xl px-6 py-4 ${darkMode ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-800'} shadow-lg`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {message.domain && message.domain !== 'general' && (
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${domains.find(d => d.id === message.domain)?.color} text-white`}>
                          {domains.find(d => d.id === message.domain)?.name}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => toggleBookmark(message)}
                      className={`transition-colors ${isBookmarked(message) ? 'text-yellow-500' : darkMode ? 'text-gray-400 hover:text-yellow-400' : 'text-gray-400 hover:text-yellow-500'}`}
                    >
                      {isBookmarked(message) ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                </div>

                {/* Curated Resources */}
                {message.resources && message.resources.length > 0 && (
                  <div>
                    <h4 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      📎 Curated Resources
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {message.resources.map((resource, ridx) => (
                        <a
                          key={ridx}
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group rounded-xl p-4 transition-all duration-300 hover:scale-105 ${
                            darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:shadow-lg'
                          }`}
                        >
                          <div className="text-2xl mb-2">{resource.icon}</div>
                          <h5 className={`text-sm font-semibold ${darkMode ? 'text-gray-200 group-hover:text-blue-400' : 'text-gray-800 group-hover:text-blue-600'}`}>
                            {resource.title}
                          </h5>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start mb-6">
            <div className={`rounded-2xl px-6 py-4 ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
              <div className="flex items-center space-x-2">
                <Loader className="w-5 h-5 animate-spin text-blue-500" />
                <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <div className={`fixed bottom-0 left-0 right-0 ${darkMode ? 'bg-gray-800/95' : 'bg-white/95'} backdrop-blur-lg border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} shadow-2xl`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Auto-suggestions */}
          {suggestions.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(suggestion);
                    setSuggestions([]);
                  }}
                  className={`px-3 py-1 rounded-full text-sm transition-all ${
                    darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center space-x-3">
            <div className={`flex-1 relative rounded-2xl ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <input
                type="text"
                value={query}
                onChange={handleInputChange}
                onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Ask anything..."
                className={`w-full px-6 py-4 pr-24 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500'
                }`}
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-2">
                {recognitionRef.current && (
                  <button
                    onClick={startVoiceInput}
                    className={`p-2 rounded-lg transition-all ${
                      isListening ? 'bg-red-500 text-white animate-pulse' : darkMode ? 'hover:bg-gray-600 text-gray-300' : 'hover:bg-gray-200 text-gray-600'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={handleSubmit}
                  disabled={!query.trim() || isLoading}
                  className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {selectedDomain && (
            <div className="mt-3 flex items-center justify-between">
              <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Selected: <span className="font-semibold">{domains.find(d => d.id === selectedDomain)?.name}</span>
              </span>
              <button
                onClick={() => setSelectedDomain(null)}
                className={`text-sm ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800'}`}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bookmarks Sidebar */}
      {showBookmarks && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowBookmarks(false)}>
          <div
            className={`w-full max-w-md h-full sm:h-auto sm:max-h-[80vh] ${darkMode ? 'bg-gray-800' : 'bg-white'} sm:rounded-2xl shadow-2xl overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex items-center justify-between`}>
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Bookmarks ({bookmarks.length})
              </h3>
              <button onClick={() => setShowBookmarks(false)} className={darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800'}>
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="overflow-y-auto max-h-[60vh] p-6 space-y-4">
              {bookmarks.length === 0 ? (
                <p className={`text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  No bookmarks yet. Save interesting answers!
                </p>
              ) : (
                bookmarks.map((bookmark, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className={`text-xs font-semibold px-2 py-1 rounded bg-gradient-to-r ${domains.find(d => d.id === bookmark.domain)?.color} text-white`}>
                        {domains.find(d => d.id === bookmark.domain)?.name}
                      </span>
                      <button
                        onClick={() => toggleBookmark(bookmark)}
                        className="text-yellow-500 hover:text-yellow-600"
                      >
                        <BookmarkCheck className="w-4 h-4" />
                      </button>
                    </div>
                    <p className={`text-sm font-semibold mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                      {bookmark.query}
                    </p>
                    <p className={`text-xs line-clamp-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {bookmark.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuickAssist;

