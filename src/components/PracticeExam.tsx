import React, { useState } from 'react';
import { Flashcard, COURSE_LIST } from '../types';

interface PracticeExamProps {
  cards: Flashcard[];
  onStartExam: (examCards: Flashcard[]) => void;
}

export function PracticeExamSetup({ cards, onStartExam }: PracticeExamProps) {
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set());
  const [numQuestions, setNumQuestions] = useState(10);
  const [error, setError] = useState<string | null>(null);

  const toggleCourse = (course: string) => {
    const newSelection = new Set(selectedCourses);
    if (newSelection.has(course)) {
      newSelection.delete(course);
    } else {
      newSelection.add(course);
    }
    setSelectedCourses(newSelection);
  };

  const generateExam = () => {
    if (selectedCourses.size === 0) {
      setError('Please select at least one course.');
      return;
    }

    let availableCards = cards.filter(c => selectedCourses.has(c.subject));
    if (availableCards.length === 0) {
      setError('No questions available in the selected courses.');
      return;
    }

    // Try to get a mix of types if possible, otherwise just pick random
    let examCards: Flashcard[] = [];
    
    // Simple shuffle
    availableCards.sort(() => Math.random() - 0.5);
    examCards = availableCards.slice(0, numQuestions);

    onStartExam(examCards);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-10 mt-8">
      <div className="bg-white border border-[#D9D9D2] p-12 shadow-sm relative rounded-none">
        <div className="absolute top-0 left-0 bg-[#0D2B45] text-white text-[9px] px-3 py-1 font-bold tracking-widest uppercase">Exam Simulator</div>

        <div className="mb-10 mt-4 border-b border-[#D9D9D2] pb-6">
          <h2 className="text-3xl font-bold text-[#0D2B45] mb-4 tracking-tight">
            Practice Exam Generator
          </h2>
          <p className="text-xs uppercase tracking-widest text-[#8C8C85]">
            Configure your custom exam to mirror actual graduate entrance evaluations.
          </p>
        </div>

        <div className="mb-8">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#0D2B45] mb-4">Select Subjects</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COURSE_LIST.map(course => {
              const count = cards.filter(c => c.subject === course).length;
              const isSelected = selectedCourses.has(course);
              return (
                <button
                  key={course}
                  onClick={() => toggleCourse(course)}
                  disabled={count === 0}
                  className={`flex justify-between items-center px-4 py-3 border text-left transition-colors ${count === 0 ? 'opacity-40 cursor-not-allowed border-[#F0F0EB] bg-[#F9F9F7]' : isSelected ? 'border-[#0D2B45] bg-[#0D2B45] text-white' : 'border-[#D9D9D2] hover:border-[#0D2B45] bg-white text-[#1A1A1A]'}`}
                >
                  <span className="text-xs truncate mr-4">{course}</span>
                  <span className={`text-[9px] font-bold uppercase tracking-widest ${isSelected ? 'text-white/70' : 'text-[#8C8C85]'}`}>{count} Qs</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-10">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#0D2B45] mb-4">Exam Size</h3>
          <input 
            type="range" 
            min="5" 
            max="50" 
            step="5"
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
            className="w-full accent-[#0D2B45]"
          />
          <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-widest text-[#8C8C85] border-t border-[#D9D9D2] pt-2">
            <span>5 Qs</span>
            <span className="text-[#0D2B45]">{numQuestions} Questions</span>
            <span>50 Qs</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#F5F5F0] text-red-800 border-l-4 border-red-800 text-sm">
             <p className="font-bold uppercase tracking-widest text-[10px] mb-1">Error</p>
             <p>{error}</p>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={generateExam}
            className="bg-[#1A1A1A] hover:bg-black text-white px-10 py-4 text-xs font-bold uppercase tracking-widest transition-colors shadow-sm"
          >
            Start Exam →
          </button>
        </div>
      </div>
    </div>
  );
}
