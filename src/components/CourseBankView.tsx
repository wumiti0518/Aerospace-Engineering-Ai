import React, { useState } from 'react';
import { Flashcard } from '../types';
import { ArrowLeft, Trash2, AlertTriangle, X, Search, Filter } from 'lucide-react';
import { MarkdownViewer } from './MarkdownViewer';

interface CourseBankViewProps {
  subject: string;
  cards: Flashcard[];
  onBack: () => void;
  onDeleteCard: (id: string) => void;
  onClearSubject: (subject: string) => void;
}

export function CourseBankView({ subject, cards, onBack, onDeleteCard, onClearSubject }: CourseBankViewProps) {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [confirmDeleteSubject, setConfirmDeleteSubject] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const getTypeName = (type: string) => {
    switch(type) {
      case 'mcq': return 'Multiple Choice';
      case 'theory': return 'Theory Concept';
      case 'calculation': return 'Calculation';
      default: return type;
    }
  };

  const filteredCards = cards.filter(card => {
    const matchesSearch = card.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          card.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (card.explanation_cn?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                          (card.explanation_en?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || card.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="w-full max-w-6xl mx-auto p-10 mt-4">
      {confirmDeleteSubject && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 max-w-md w-full shadow-2xl border border-[#D9D9D2]">
            <div className="flex items-center gap-3 text-red-700 mb-4">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-xl font-bold">Delete Entire Subject?</h3>
            </div>
            <p className="text-[#5C5C55] text-sm mb-8 leading-relaxed">
              Are you sure you want to delete all {cards.length} questions in <strong>{subject}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
              <button 
                onClick={() => setConfirmDeleteSubject(false)}
                className="px-6 py-2 border border-[#D9D9D2] text-[#1A1A1A] text-[10px] uppercase tracking-widest font-bold hover:bg-[#F0F0EB] transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => onClearSubject(subject)}
                className="px-6 py-2 bg-red-700 text-white text-[10px] uppercase tracking-widest font-bold hover:bg-red-800 transition-colors shadow-sm"
              >
                Yes, Delete All
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-10 flex items-center justify-between border-b border-[#D9D9D2] pb-6">
        <div className="flex items-center gap-6">
           <button onClick={onBack} className="text-[#8C8C85] hover:text-[#1A1A1A] transition-colors">
              <ArrowLeft className="w-6 h-6" />
           </button>
           <div>
             <h2 className="text-3xl font-bold text-[#0D2B45] tracking-tight">{subject}</h2>
             <p className="text-[11px] uppercase tracking-widest text-[#8C8C85] mt-2">Question Bank Preview ({cards.length} questions)</p>
           </div>
        </div>
        <button 
           onClick={() => setConfirmDeleteSubject(true)}
           className="flex items-center gap-2 px-4 py-2 bg-[#F5F5F0] text-red-700 hover:bg-red-50 hover:border-red-200 text-[10px] font-bold uppercase tracking-widest transition-colors border border-[#D9D9D2] shadow-sm"
        >
           <Trash2 className="w-4 h-4" /> Delete Entire Subject
        </button>
      </div>
      <div className="mb-8 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8C85]" />
          <input 
            type="text" 
            placeholder="Search questions, answers, or explanations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-[#D9D9D2] focus:border-[#0D2B45] focus:outline-none text-sm transition-colors bg-white hover:border-[#8C8C85]"
          />
        </div>
        <div className="relative w-full sm:w-64">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8C85]" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full pl-10 pr-8 py-3 border border-[#D9D9D2] focus:border-[#0D2B45] focus:outline-none text-sm appearance-none bg-white transition-colors hover:border-[#8C8C85]"
          >
            <option value="all">All Types</option>
            <option value="mcq">Multiple Choice</option>
            <option value="theory">Theory Concept</option>
            <option value="calculation">Calculation</option>
          </select>
        </div>
      </div>
      
      {cards.length === 0 ? (
         <div className="bg-[#F9F9F7] border border-[#D9D9D2] p-12 text-center text-[#8C8C85]">
            <p className="font-medium text-lg">No questions found for this subject.</p>
         </div>
      ) : filteredCards.length === 0 ? (
         <div className="bg-[#F9F9F7] border border-[#D9D9D2] p-12 text-center text-[#8C8C85]">
            <p className="font-medium text-lg mb-2">No matching questions found.</p>
            <p className="text-[10px] uppercase tracking-widest font-bold">Try adjusting your filters or search term.</p>
            <button 
              onClick={() => { setSearchTerm(''); setFilterType('all'); }}
              className="mt-6 px-6 py-2 border border-[#D9D9D2] text-[10px] uppercase tracking-widest font-bold text-[#1A1A1A] hover:bg-[#F0F0EB] transition-colors"
            >
              Clear Filters
            </button>
         </div>
      ) : (
         <div className="space-y-6">
           {filteredCards.map((card, index) => (
             <div key={card.id} className="bg-white border border-[#D9D9D2] p-8 relative shadow-sm group">
               <div className="flex justify-between items-start mb-6">
                 <div className="flex items-center gap-4">
                   <div className="w-8 h-8 flex items-center justify-center bg-[#0D2B45] text-white font-bold text-xs">
                     {index + 1}
                   </div>
                   <span className="text-[9px] font-bold tracking-widest uppercase border border-[#D9D9D2] px-2 py-1 bg-[#F5F5F0] text-[#0D2B45]">
                     {getTypeName(card.type)}
                   </span>
                 </div>
                 <button 
                    onClick={() => onDeleteCard(card.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-[#8C8C85] hover:text-red-700 p-2"
                    title="Delete Question"
                 >
                    <Trash2 className="w-4 h-4" />
                 </button>
               </div>
               
               <div className="mb-4">
                  <MarkdownViewer content={card.question} className="text-sm font-medium text-[#1A1A1A] leading-relaxed" />
               </div>

               {card.type === 'mcq' && card.options && (
                 <div className="mb-4 space-y-2 pl-4">
                   {card.options.map((opt, i) => (
                     <div key={i} className="text-sm text-[#5C5C55]">
                       <MarkdownViewer content={`**${String.fromCharCode(65+i)}.** ${opt}`} />
                     </div>
                   ))}
                 </div>
               )}
               
               {expandedCard === card.id ? (
                 <div className="mt-8 pt-6 border-t border-[#F0F0EB]">
                   <div className="mb-6">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C8C85] block mb-3">Answer</span>
                     <div className="text-sm font-medium border-l-2 border-[#D9D9D2] pl-4 text-[#1A1A1A]">
                       <MarkdownViewer content={card.answer} />
                     </div>
                   </div>
                   
                   <div className="mb-6">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C8C85] block mb-3">Explanation (EN & CN)</span>
                      <div className="text-sm text-[#5C5C55] space-y-4">
                         <MarkdownViewer content={card.explanation_en} />
                         <div className="border-t border-[#F0F0EB] pt-4">
                           <MarkdownViewer content={card.explanation_cn} />
                         </div>
                      </div>
                   </div>
                   
                   {card.steps && card.steps.trim() !== '' && (
                     <div className="mb-4">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C8C85] block mb-3">Solution Steps</span>
                        <div className="bg-[#F9F9F7] border border-[#D9D9D2] p-6 text-xs font-mono text-[#1A1A1A] overflow-x-auto">
                          <MarkdownViewer content={card.steps} />
                        </div>
                     </div>
                   )}
                   
                   <button 
                     onClick={() => setExpandedCard(null)} 
                     className="mt-6 px-6 py-2 border border-[#D9D9D2] text-[#1A1A1A] text-[10px] uppercase tracking-widest font-bold hover:bg-[#F0F0EB] transition-colors"
                   >
                      Hide Details ↑
                   </button>
                 </div>
               ) : (
                 <button 
                   onClick={() => setExpandedCard(card.id)} 
                   className="mt-4 px-6 py-2 bg-[#F9F9F7] border border-[#D9D9D2] text-[10px] uppercase tracking-widest font-bold text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors"
                 >
                    View Details & Answer ↓
                 </button>
               )}
             </div>
           ))}
         </div>
      )}
    </div>
  );
}
