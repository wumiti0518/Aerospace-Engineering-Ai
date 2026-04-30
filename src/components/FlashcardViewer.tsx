import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FlipHorizontal } from 'lucide-react';
import { Flashcard } from '../types';
import { MarkdownViewer } from './MarkdownViewer';
import { cn } from '../lib/utils';

interface FlashcardProps {
  card: Flashcard;
  onNext: () => void;
  onPrev: () => void;
  onDifficultyRating: (quality: number) => void;
}

export function FlashcardViewer({ card, onNext, onPrev, onDifficultyRating }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  React.useEffect(() => {
    setIsFlipped(false);
  }, [card.id]);

  const handleFlip = () => setIsFlipped(!isFlipped);

  const getTypeName = (type: string) => {
    switch(type) {
      case 'mcq': return 'Multiple Choice';
      case 'theory': return 'Theory Concept';
      case 'calculation': return 'Calculation';
      default: return type;
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto p-4">
      <div className="w-full flex items-center gap-4 mb-8">
        <span className="text-[10px] font-bold tracking-widest uppercase border border-[#D9D9D2] px-3 py-1 bg-white shadow-sm text-[#0D2B45]">{getTypeName(card.type)}</span>
        <span className="h-4 w-[1px] bg-[#D9D9D2]"></span>
        <span className="text-xs font-medium text-[#8C8C85]">{card.subject}</span>
      </div>

      <div className="w-full relative" style={{ perspective: "1000px" }}>
        <AnimatePresence mode="wait">
          {!isFlipped ? (
            <motion.div
              key="front"
              initial={{ rotateY: -90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: 90, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full bg-white border border-[#D9D9D2] p-12 shadow-sm min-h-[400px] flex flex-col justify-center cursor-pointer relative"
              onClick={handleFlip}
            >
              <div className="absolute top-0 right-0 bg-[#F5F5F0] text-[#8C8C85] text-[9px] px-3 py-1 font-bold tracking-widest uppercase border-b border-l border-[#D9D9D2]">
                <FlipHorizontal className="w-3 h-3 inline-block mr-1" /> Tap to flip
              </div>
              
              <div className="mb-4">
                <MarkdownViewer content={card.question} className="text-xl font-medium mb-4 leading-relaxed text-[#0D2B45]" />
              </div>
              
              {card.type === 'mcq' && card.options && (
                <div className="mt-8 space-y-3 pt-6 border-t border-[#F0F0EB]">
                  {card.options.map((opt, i) => (
                    <div key={i} className="p-4 border border-[#D9D9D2] text-sm text-[#1A1A1A] hover:bg-[#F9F9F7] transition-colors">
                      <MarkdownViewer content={`**${String.fromCharCode(65+i)}.** ${opt}`} />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
             <motion.div
              key="back"
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: -90, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full bg-white border border-[#D9D9D2] p-12 shadow-sm min-h-[400px] flex flex-col pt-16 relative"
            >
              <div className="absolute top-0 left-0 bg-[#0D2B45] text-white text-[9px] px-3 py-1 font-bold tracking-widest uppercase">
                Solution Details
              </div>
              <button 
                onClick={handleFlip}
                className="absolute top-0 right-0 p-3 text-[#8C8C85] hover:text-[#1A1A1A] transition-colors border-b border-l border-[#D9D9D2] bg-[#F5F5F0]"
                title="Flip back"
              >
                <FlipHorizontal className="w-4 h-4" />
              </button>

              <div className="flex-1 overflow-y-auto pr-2 pt-6 custom-scrollbar">
                <div className="mb-8">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#0D2B45] mb-3 underline underline-offset-4">Answer</h3>
                  <div className="text-sm font-medium text-[#1A1A1A] border-l-2 border-[#D9D9D2] pl-4">
                    <MarkdownViewer content={card.answer} />
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#0D2B45] mb-3 underline underline-offset-4">Explanation</h3>
                  <div className="text-sm text-[#3E3E39] leading-relaxed mb-6">
                    <MarkdownViewer content={card.explanation_en} />
                  </div>
                  <div className="text-sm text-[#5C5C55] leading-relaxed border-t border-[#F0F0EB] pt-4">
                    <MarkdownViewer content={card.explanation_cn} />
                  </div>
                </div>

                {card.steps && card.steps.trim() !== '' && (
                  <div className="mt-8 pt-6 border-t border-[#F0F0EB]">
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#0D2B45] mb-4 underline underline-offset-4">Step-by-step Solution</h3>
                    <div className="bg-[#F9F9F7] border border-[#D9D9D2] text-[#1A1A1A] p-6 font-mono text-xs shadow-inner">
                      <MarkdownViewer content={card.steps} />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="w-full flex items-center justify-between mt-10">
        <button 
          onClick={onPrev}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity"
        >
          ← Previous
        </button>

        {isFlipped && (
          <div className="flex items-center space-x-2">
			 <button onClick={() => { onDifficultyRating(1); onNext(); }} className="px-4 py-2 border border-[#D9D9D2] text-[10px] font-bold uppercase tracking-widest hover:bg-[#F0F0EB] text-red-700 hover:text-red-900 transition-colors">Again</button>
             <button onClick={() => { onDifficultyRating(3); onNext(); }} className="px-4 py-2 border border-[#D9D9D2] text-[10px] font-bold uppercase tracking-widest hover:bg-[#F0F0EB] text-[#5C5C55] hover:text-[#1A1A1A] transition-colors">Hard</button>
             <button onClick={() => { onDifficultyRating(4); onNext(); }} className="px-4 py-2 border border-[#D9D9D2] text-[10px] font-bold uppercase tracking-widest hover:bg-[#F0F0EB] text-blue-700 hover:text-blue-900 transition-colors">Good</button>
             <button onClick={() => { onDifficultyRating(5); onNext(); }} className="px-4 py-2 border border-[#1A1A1A] bg-[#1A1A1A] text-white text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-black">Easy</button>
          </div>
        )}

        <button 
          onClick={onNext}
          className={`flex items-center justify-center min-w-[140px] px-8 py-3 text-xs font-bold uppercase tracking-widest transition-colors ${!isFlipped ? 'bg-[#1A1A1A] text-white hover:bg-[#0D2B45]' : 'border border-[#D9D9D2] hover:bg-[#F0F0EB] text-[#1A1A1A] bg-white shadow-sm'}`}
        >
          {isFlipped ? 'Next Problem →' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
