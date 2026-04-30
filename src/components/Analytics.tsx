import React from 'react';
import { ProgressStats, Flashcard, COURSE_LIST } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AnalyticsProps {
  stats: ProgressStats;
  cards: Flashcard[];
}

export function Analytics({ stats, cards }: AnalyticsProps) {
  // Compute chart data
  const accuracyData = COURSE_LIST.map(course => {
    const total = stats.totalBySubject[course] || 0;
    const correct = stats.correctBySubject[course] || 0; // assuming quality >= 3 is correct
    return {
      course,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      total
    };
  }).filter(d => d.total > 0);

  const typeData = ['mcq', 'theory', 'calculation'].map(type => {
    const total = stats.totalByType[type as keyof ProgressStats['totalByType']] || 0;
    const correct = stats.correctByType[type as keyof ProgressStats['correctByType']] || 0;
    return {
      name: type.toUpperCase(),
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      total
    };
  });

  return (
    <div className="w-full max-w-6xl mx-auto p-10 mt-4">
      <div className="mb-12 border-b border-[#D9D9D2] pb-8">
        <h1 className="text-3xl font-bold text-[#0D2B45] tracking-tight">
          Performance Analytics
        </h1>
        <p className="text-[11px] uppercase tracking-widest text-[#8C8C85] mt-3">
          Track your mastery across all aerospace subjects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-white border border-[#D9D9D2] p-8 shadow-sm flex flex-col justify-center items-center">
          <p className="text-[#8C8C85] text-[10px] font-bold uppercase tracking-widest mb-2">Total Questions Added</p>
          <p className="text-4xl font-bold text-[#0D2B45]">{cards.length}</p>
        </div>
        <div className="bg-white border border-[#D9D9D2] p-8 shadow-sm flex flex-col justify-center items-center">
          <p className="text-[#8C8C85] text-[10px] font-bold uppercase tracking-widest mb-2">Total Reviews</p>
          <p className="text-4xl font-bold text-[#0D2B45]">{stats.cardsAttempted}</p>
        </div>
        <div className="bg-[#0D2B45] text-white border border-[#0D2B45] p-8 shadow-sm flex flex-col justify-center items-center relative">
           <div className="absolute top-0 right-0 bg-[#1A1A1A] text-white text-[9px] px-2 py-1 font-bold tracking-widest uppercase">Global</div>
          <p className="text-[#8C8C85] text-[10px] font-bold uppercase tracking-widest mb-2 text-white/70">Overall Accuracy</p>
          <p className="text-4xl font-bold">
            {stats.cardsAttempted > 0 
              ? Math.round((Object.values(stats.correctByType).reduce((a, b) => a + b, 0) / stats.cardsAttempted) * 100) 
              : 0}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white border border-[#D9D9D2] p-8 shadow-sm">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#0D2B45] mb-6">Mastery by Subject (%)</h2>
          {accuracyData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={accuracyData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="course" type="category" width={150} tick={{ fontSize: 10, fill: '#5C5C55' }} />
                  <Tooltip cursor={{ fill: '#F5F5F0' }} contentStyle={{ borderRadius: 0, border: '1px solid #D9D9D2' }} />
                  <Bar dataKey="accuracy" barSize={20}>
                    {accuracyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.accuracy > 70 ? '#0D2B45' : '#829ab1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#8C8C85] italic">No subject data available yet. Start reviewing!</p>
          )}
        </div>

        <div className="bg-white border border-[#D9D9D2] p-8 shadow-sm">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#0D2B45] mb-6">Accuracy by Question Type (%)</h2>
          {typeData.some(d => d.total > 0) ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#5C5C55' }} />
                  <YAxis type="number" domain={[0, 100]} />
                  <Tooltip cursor={{ fill: '#F5F5F0' }} contentStyle={{ borderRadius: 0, border: '1px solid #D9D9D2' }} />
                  <Bar dataKey="accuracy" barSize={40}>
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#1A1A1A" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#8C8C85] italic">No question type data available yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
