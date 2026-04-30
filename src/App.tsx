import React, { useState, useEffect } from 'react';
import { LayoutDashboard, GraduationCap, BarChart2, FileText, LogIn, LogOut } from 'lucide-react';
import { Flashcard, ReviewData, ProgressStats } from './types';
import { calculateSm2 } from './lib/sm2';
import { Dashboard } from './components/Dashboard';
import { UploadView } from './components/UploadView';
import { FlashcardViewer } from './components/FlashcardViewer';
import { Analytics } from './components/Analytics';
import { PracticeExamSetup } from './components/PracticeExam';
import { CourseBankView } from './components/CourseBankView';
import { auth, signIn, logOut, ensureUserProfile, fetchFlashcards, saveFlashcard, deleteFlashcardDB, fetchReviews, saveReview, deleteReviewDB, fetchStats, saveStats, db } from './services/db';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useLanguage } from './i18n';

export default function App() {
  const { t, language, setLanguage } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [cards, setCards] = useState<Flashcard[]>([]);
  const [reviewData, setReviewData] = useState<Record<string, ReviewData>>({});
  const [stats, setStats] = useState<ProgressStats>({
    cardsAttempted: 0,
    correctBySubject: {},
    totalBySubject: {},
    correctByType: { mcq: 0, theory: 0, calculation: 0 },
    totalByType: { mcq: 0, theory: 0, calculation: 0 }
  });
  
  const [activeView, setActiveView] = useState<'dashboard' | 'upload' | 'study' | 'analytics' | 'practice' | 'courseBank'>('dashboard');
  const [activeCourse, setActiveCourse] = useState<string | null>(null);

  // Study session state
  const [studyContext, setStudyContext] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthChecking(false);
      if (u) {
        await ensureUserProfile(u);
        const [loadedCards, loadedReviews, loadedStats] = await Promise.all([
          fetchFlashcards(u.uid),
          fetchReviews(u.uid),
          fetchStats(u.uid)
        ]);
        setCards(loadedCards);
        setReviewData(loadedReviews);
        if (loadedStats) setStats(loadedStats);
      } else {
        // Reset state on logout
        setCards([]);
        setReviewData({});
        setStats({
          cardsAttempted: 0,
          correctBySubject: {},
          totalBySubject: {},
          correctByType: { mcq: 0, theory: 0, calculation: 0 },
          totalByType: { mcq: 0, theory: 0, calculation: 0 }
        });
        setActiveView('dashboard');
      }
    });
    return () => unsubscribe();
  }, []);

  const saveCards = async (newCards: Flashcard[], newOnes: Flashcard[] = []) => {
    setCards(newCards);
    if (!user) return;
    for (const c of newOnes) {
      await saveFlashcard(user.uid, c);
    }
  };

  const handleStartStudy = (subject?: string, dueOnly: boolean = false) => {
    let toStudy = [...cards];
    if (subject) {
      toStudy = toStudy.filter(c => c.subject === subject);
    }
    if (dueOnly) {
      const now = Date.now();
      toStudy = toStudy.filter(c => !reviewData[c.id] || reviewData[c.id].nextReviewDate <= now);
    }
    
    if (toStudy.length === 0) return;
    
    // Sort by due date (most overdue first), then randomize
    toStudy.sort((a, b) => {
      const aDue = reviewData[a.id]?.nextReviewDate || 0;
      const bDue = reviewData[b.id]?.nextReviewDate || 0;
      return aDue - bDue;
    });
    
    setStudyContext(toStudy);
    setCurrentIndex(0);
    setActiveView('study');
  };

  const handleStartExam = (examCards: Flashcard[]) => {
    setStudyContext(examCards);
    setCurrentIndex(0);
    setActiveView('study');
  };

  const handleNextCard = () => {
    if (currentIndex < studyContext.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setActiveView('dashboard');
    }
  };

  const handlePrevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleDifficultyRating = async (quality: number) => {
    const card = studyContext[currentIndex];
    const prevReview = reviewData[card.id];
    
    // Calculate SM-2
    const nextReview = calculateSm2(quality, prevReview);
    const newHistoryEntry = { date: Date.now(), quality };
    
    const newRecord: ReviewData = {
      cardId: card.id,
      ...nextReview,
      history: prevReview ? [...prevReview.history, newHistoryEntry] : [newHistoryEntry]
    };
    
    const newReviewData = { ...reviewData, [card.id]: newRecord };
    setReviewData(newReviewData);
    if (user) {
      saveReview(user.uid, newRecord);
    }

    // Update Stats
    const isCorrect = quality >= 3;
    const newStats = { ...stats };
    
    newStats.cardsAttempted += 1;
    newStats.totalBySubject[card.subject] = (newStats.totalBySubject[card.subject] || 0) + 1;
    if (isCorrect) {
      newStats.correctBySubject[card.subject] = (newStats.correctBySubject[card.subject] || 0) + 1;
    }
    
    newStats.totalByType[card.type] = (newStats.totalByType[card.type] || 0) + 1;
    if (isCorrect) {
      newStats.correctByType[card.type] = (newStats.correctByType[card.type] || 0) + 1;
    }

    setStats(newStats);
    if (user) {
      saveStats(user.uid, newStats);
    }
  };

  const handleViewCourse = (subject: string) => {
    setActiveCourse(subject);
    setActiveView('courseBank');
  };

  const handleDeleteCard = async (cardId: string) => {
    const newCards = cards.filter(c => c.id !== cardId);
    setCards(newCards);
    if (user) {
      deleteFlashcardDB(user.uid, cardId);
    }
    
    const newReviewData = { ...reviewData };
    if (newReviewData[cardId]) {
      delete newReviewData[cardId];
      setReviewData(newReviewData);
      if (user) {
        deleteReviewDB(user.uid, cardId);
      }
    }
  };

  const handleClearSubject = async (subject: string) => {
    const cardsToDelete = cards.filter(c => c.subject === subject);
    const newCards = cards.filter(c => c.subject !== subject);
    setCards(newCards);
    
    if (user) {
      for (const card of cardsToDelete) {
        deleteFlashcardDB(user.uid, card.id);
        if (reviewData[card.id]) {
           deleteReviewDB(user.uid, card.id);
        }
      }
    }
    
    const newReviewData = { ...reviewData };
    cardsToDelete.forEach(c => {
      if (newReviewData[c.id]) delete newReviewData[c.id];
    });
    setReviewData(newReviewData);

    setActiveView('dashboard');
    setActiveCourse(null);
  };

  if (authChecking) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F5F5F0]">{t('loading')}</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F5F0] text-[#1A1A1A] font-sans p-4">
        <div className="max-w-md w-full bg-white p-12 shadow-sm border border-[#D9D9D2] text-center">
          <h1 className="text-3xl font-bold mb-4 tracking-tight text-[#0D2B45]">{t('login.title')}</h1>
          <p className="text-sm text-[#8C8C85] mb-8 leading-relaxed">
            {t('login.subtitle')}
          </p>
          <button 
            onClick={signIn}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#0D2B45] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#1A1A1A] transition-colors"
          >
            <LogIn className="w-4 h-4" /> {t('login.button')}
          </button>
        </div>
        <div className="mt-8 flex items-center gap-4">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-transparent text-[10px] uppercase font-bold text-[#8C8C85] outline-none cursor-pointer hover:text-[#1A1A1A] transition-colors"
          >
            <option value="en">EN</option>
            <option value="it">IT</option>
            <option value="zh">ZH</option>
          </select>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F0] text-[#1A1A1A] font-sans">
      {/* Top Header */}
      <header className="bg-[#F9F9F7] border-b border-[#D9D9D2] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-10 h-20 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setActiveView('dashboard')}
          >
            <span className="font-bold text-2xl tracking-tight text-[#0D2B45]">{t('login.title')}</span>
          </div>

          <nav className="flex items-center gap-4">
            <button 
              onClick={() => setActiveView('dashboard')}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${activeView === 'dashboard' ? 'bg-[#0D2B45] text-white' : 'text-[#8C8C85] hover:text-[#1A1A1A]'}`}
            >
              {t('nav.dashboard')}
            </button>
            <button 
              onClick={() => setActiveView('practice')}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 transition-colors ${activeView === 'practice' ? 'bg-[#0D2B45] text-white' : 'text-[#8C8C85] hover:text-[#1A1A1A]'}`}
            >
              {t('nav.simulate')}
            </button>
            <button 
              onClick={() => setActiveView('analytics')}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 transition-colors ${activeView === 'analytics' ? 'bg-[#0D2B45] text-white' : 'text-[#8C8C85] hover:text-[#1A1A1A]'}`}
            >
              <BarChart2 className="w-4 h-4 inline-block mr-1 opacity-70" /> {t('nav.analytics')}
            </button>
            <div className="flex items-center gap-4 border-l border-[#D9D9D2] pl-4 ml-2">
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-transparent text-[10px] uppercase font-bold text-[#8C8C85] outline-none cursor-pointer hover:text-[#1A1A1A] transition-colors"
              >
                <option value="en">EN</option>
                <option value="it">IT</option>
                <option value="zh">ZH</option>
              </select>
              <button 
                onClick={logOut}
                className="flex items-center gap-2 text-[#8C8C85] hover:text-[#1A1A1A] transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto pb-24">
        {activeView === 'dashboard' && (
          <Dashboard 
            cards={cards} 
            reviewData={reviewData}
            onStartStudy={handleStartStudy}
            onNavigateToUpload={() => setActiveView('upload')}
            onViewCourse={handleViewCourse}
          />
        )}
        
        {activeView === 'upload' && (
          <UploadView 
            onSuccess={(newCards) => {
              const mapped = newCards.map(c => ({
                ...c,
                id: c.id || crypto.randomUUID(),
                createdAt: Date.now()
              }));
              saveCards([...cards, ...mapped], mapped);
              setActiveView('dashboard');
            }} 
          />
        )}

        {activeView === 'analytics' && <Analytics stats={stats} cards={cards} />}
        
        {activeView === 'practice' && <PracticeExamSetup cards={cards} onStartExam={handleStartExam} />}

        {activeView === 'courseBank' && activeCourse && (
          <CourseBankView 
            subject={activeCourse} 
            cards={cards.filter(c => c.subject === activeCourse)} 
            onBack={() => setActiveView('dashboard')}
            onDeleteCard={handleDeleteCard}
            onClearSubject={handleClearSubject}
          />
        )}

        {activeView === 'study' && studyContext.length > 0 && (
           <div className="pt-12 flex flex-col items-center">
             <div className="mb-8 font-bold uppercase tracking-widest text-[#8C8C85] text-[10px]">
               {t('question.of', currentIndex + 1, studyContext.length)}
             </div>
             <FlashcardViewer 
               card={studyContext[currentIndex]} 
               onNext={handleNextCard}
               onPrev={handlePrevCard}
               onDifficultyRating={handleDifficultyRating}
             />
           </div>
        )}
      </main>
    </div>
  );
}
