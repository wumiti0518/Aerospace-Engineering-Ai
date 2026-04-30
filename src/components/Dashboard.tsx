import React, { useMemo } from 'react';
import { Flashcard, ReviewData } from '../types';
import { useLanguage } from '../i18n';

interface DashboardProps {
  cards: Flashcard[];
  reviewData: Record<string, ReviewData>;
  onStartStudy: (subject?: string, dueOnly?: boolean) => void;
  onNavigateToUpload: () => void;
  onViewCourse: (subject: string) => void;
}

export function Dashboard({ cards, reviewData, onStartStudy, onNavigateToUpload, onViewCourse }: DashboardProps) {
  const { t } = useLanguage();
  const now = Date.now();
  
  // Group by subjects and calculate due items
  const subjectsData = useMemo(() => {
    const map: Record<string, { total: number; due: number }> = {};
    cards.forEach(c => {
      if (!map[c.subject]) map[c.subject] = { total: 0, due: 0 };
      map[c.subject].total += 1;
      
      const review = reviewData[c.id];
      if (!review || review.nextReviewDate <= now) {
        map[c.subject].due += 1;
      }
    });
    return Object.entries(map).map(([name, data]) => ({ name, ...data })).sort((a, b) => b.total - a.total);
  }, [cards, reviewData, now]);

  const totalDue = subjectsData.reduce((acc, curr) => acc + curr.due, 0);

  return (
    <div className="w-full max-w-6xl mx-auto p-10 mt-4">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D9D9D2] pb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#0D2B45] tracking-tight">
            {t('dashboard.welcome')}
          </h1>
          <p className="text-[11px] uppercase tracking-widest text-[#8C8C85] mt-3">
            <span className="font-bold text-[#1A1A1A]">{totalDue}</span> {t('dashboard.subtitle')}
          </p>
        </div>
        
        <button 
          onClick={onNavigateToUpload}
          className="bg-[#0D2B45] hover:bg-[#1A1A1A] text-white px-8 py-3 text-xs font-bold uppercase tracking-widest transition-colors shrink-0"
        >
          {t('nav.upload')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="col-span-1 md:col-span-2 space-y-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[11px] uppercase tracking-widest text-[#8C8C85] font-bold">
              {t('dashboard.studySubject')}
            </h2>
          </div>

          {subjectsData.length === 0 ? (
             <div className="bg-[#F9F9F7] border border-[#D9D9D2] flex flex-col items-center justify-center p-16 text-[#8C8C85]">
               <p className="font-medium text-lg mb-2">{t('dashboard.noSubjects')}</p>
               <p className="text-[10px] uppercase tracking-widest font-bold">{t('dashboard.uploadPrompt')}</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               {subjectsData.map(sub => (
                 <div key={sub.name} className="bg-white border border-[#D9D9D2] hover:border-[#1A1A1A] p-8 shadow-sm transition-colors group flex flex-col justify-between h-56 relative">
                    <div className="absolute top-0 right-0 bg-[#0D2B45] text-white text-[9px] px-2 py-1 font-bold tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity">{t('common.select')}</div>
                    <div>
                      <h3 className="font-semibold text-xl text-[#0D2B45] mb-2 leading-tight">{sub.name}</h3>
                      <div className="flex justify-between items-center mt-4 border-t border-[#F0F0EB] pt-4">
                        <div>
                          <p className="text-[#8C8C85] text-[10px] font-bold tracking-widest uppercase mb-1">{t('dashboard.total')}</p>
                          <p className="text-sm font-bold text-[#1A1A1A]">{sub.total}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[#8C8C85] text-[10px] font-bold tracking-widest uppercase mb-1">{t('dashboard.due')}</p>
                          <p className={`text-sm font-bold ${sub.due > 0 ? 'text-red-700' : 'text-[#1A1A1A]'}`}>{sub.due}</p>
                        </div>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => onStartStudy(sub.name, true)}
                      disabled={sub.due === 0}
                      className="mt-4 flex items-center justify-between w-full py-2 border-b border-transparent hover:border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-widest font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {t('dashboard.reviewDue')} <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                    </button>
                    <button 
                      onClick={() => onViewCourse(sub.name)}
                      className="mt-2 flex items-center justify-between w-full py-2 border-b border-transparent hover:border-[#1A1A1A] text-[#8C8C85] hover:text-[#0D2B45] text-[10px] uppercase tracking-widest font-bold transition-all"
                    >
                      {t('dashboard.viewBank')} <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                    </button>
                    <button 
                      onClick={() => onStartStudy(sub.name, false)}
                      className="mt-2 flex items-center justify-between w-full py-2 border-b border-transparent hover:border-[#1A1A1A] text-[#8C8C85] hover:text-[#1A1A1A] text-[10px] uppercase tracking-widest font-bold transition-all"
                    >
                      Study All (Cram) <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                    </button>
                 </div>
               ))}
            </div>
          )}
        </div>

        <div className="col-span-1">
          <div className="bg-[#1A1A1A] border border-[#1A1A1A] p-10 text-[#F9F9F7] shadow-sm flex flex-col h-full justify-center">
             <div className="mb-10">
               <div className="text-[10px] uppercase font-bold text-[#F5F5F0]/50 tracking-widest mb-4">Spaced Repetition</div>
               <h3 className="text-2xl font-bold mb-4 text-white">{t('dashboard.dailyReview')}</h3>
               <p className="text-[#8C8C85] text-[11px] uppercase tracking-widest leading-relaxed">
                 {t('dashboard.knockOut', totalDue)}
               </p>
             </div>

             <button 
               onClick={() => onStartStudy(undefined, true)}
               disabled={totalDue === 0}
               className="w-full py-4 bg-[#F9F9F7] text-[#1A1A1A] text-[10px] font-bold uppercase tracking-widest hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
             >
               {totalDue > 0 ? t('dashboard.startGlobal') : 'All Caught Up!'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
