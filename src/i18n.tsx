import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'it' | 'zh';

export const translations: Record<Language, Record<string, string>> = {
  en: {
    // App.tsx
    'nav.dashboard': 'Dashboard',
    'nav.upload': 'Upload Content',
    'nav.simulate': 'Simulate Exam',
    'nav.analytics': 'Analytics',
    'login.title': 'AeroMaster AI',
    'login.subtitle': 'Welcome to the AI-powered aerospace engineering study platform. Sign in to start building your flashcard knowledge base and track your progress.',
    'login.button': 'Sign In with Google',
    'loading': 'Loading...',
    'question.of': 'Question {0} of {1}',

    // Dashboard.tsx
    'dashboard.welcome': 'Welcome back, Cadet',
    'dashboard.subtitle': 'Your knowledge base is ready for review.',
    'dashboard.noSubjects': 'No subjects found',
    'dashboard.uploadPrompt': 'Upload your exams to extract questions.',
    'dashboard.total': 'Total',
    'dashboard.due': 'Due',
    'dashboard.reviewDue': 'Review Due Tasks',
    'dashboard.viewBank': 'View Question Bank',
    'dashboard.studySubject': 'Study Subject',
    'dashboard.dailyReview': 'Daily Review',
    'dashboard.knockOut': 'Knock out all {0} items due for review across all subjects.',
    'dashboard.startGlobal': 'Start Global Review',

    // UploadView.tsx
    'upload.title': 'Create Flashcards from Documents',
    'upload.subtitle': 'Upload your master syllabus, old exams, or exercise sheets. The AI will extract all questions, categorize them, and generate flashcards with English explanations.',
    'upload.uploadBox': 'Drag and drop your exam document here, or click to browse.',
    'upload.supported': 'Supported formats: PDF, TXT, DOCX. Max size: 10MB',
    'upload.extractBtn': 'Extract & Generate Flashcards',
    'upload.extracting': 'Extracting Knowledge...',
    
    // CourseBankView.tsx
    'bank.preview': 'Question Bank Preview ({0} questions)',
    'bank.deleteSubject': 'Delete Entire Subject',
    'bank.search': 'Search questions, answers, or explanations...',
    'bank.allTypes': 'All Types',
    'bank.mcq': 'Multiple Choice',
    'bank.theory': 'Theory Concept',
    'bank.calculation': 'Calculation',
    'bank.noQuestions': 'No questions found for this subject.',
    'bank.noMatching': 'No matching questions found.',
    'bank.clearFilters': 'Clear Filters',
    'bank.answer': 'Answer',
    'bank.explanation': 'Explanation (EN & CN)',
    'bank.steps': 'Solution Steps',
    'bank.hideDetails': 'Hide Details ↑',
    'bank.viewDetails': 'View Details & Answer ↓',
    'bank.confirmDelete': 'Delete Entire Subject?',
    'bank.confirmDeleteMsg': 'Are you sure you want to delete all {0} questions in {1}? This action cannot be undone.',
    'bank.cancel': 'Cancel',
    'bank.yesDelete': 'Yes, Delete All',

    // Analytics.tsx
    'analytics.title': 'Performance Analytics',
    'analytics.subtitle': 'Track your learning retention and mastery over time.',
    'analytics.totalCards': 'Total Questions Added',
    'analytics.totalReviews': 'Total Reviews',
    'analytics.globalAccuracy': 'Accuracy',
    'analytics.accuracyBySubject': 'Accuracy by Subject',
    'analytics.accuracyByType': 'Accuracy by Question Type',
    'analytics.noSubjectData': 'No subject data available yet. Start reviewing!',
    'analytics.noTypeData': 'No question type data available yet.',

    // PracticeExamSetup.tsx
    'exam.title': 'Practice Exam Generator',
    'exam.subtitle': 'Test your knowledge across subjects',
    'exam.config': 'Exam Configuration',
    'exam.numQuestions': 'Number of Questions',
    'exam.selectSubjects': 'Select Subjects',
    'exam.allSubjects': 'All Subjects',
    'exam.startExam': 'Start Practice Exam',
    'exam.notEnough': 'Not enough questions available.',

    // Common
    'common.select': 'Select'
  },
  it: {
    'nav.dashboard': 'Pannello',
    'nav.upload': 'Carica Contenuti',
    'nav.simulate': 'Simula Esame',
    'nav.analytics': 'Statistiche',
    'login.title': 'AeroMaster AI',
    'login.subtitle': "Benvenuto nella piattaforma di studio per l'ingegneria aerospaziale basata sull'intelligenza artificiale. Accedi per iniziare.",
    'login.button': 'Accedi con Google',
    'loading': 'Caricamento...',
    'question.of': 'Domanda {0} di {1}',
    
    'dashboard.welcome': 'Bentornato, Cadetto',
    'dashboard.subtitle': 'Il tuo database di conoscenze è pronto per la revisione.',
    'dashboard.noSubjects': 'Nessuna materia trovata',
    'dashboard.uploadPrompt': 'Carica i tuoi esami per estrarre le domande.',
    'dashboard.total': 'Totale',
    'dashboard.due': 'Da Ripassare',
    'dashboard.reviewDue': 'Ripassa Domande Scadute',
    'dashboard.viewBank': 'Vedi Banca Domande',
    'dashboard.studySubject': 'Studia Materia',
    'dashboard.dailyReview': 'Ripasso Giornaliero',
    'dashboard.knockOut': 'Completa le {0} domande in scadenza per tutte le materie.',
    'dashboard.startGlobal': 'Inizia Ripasso Globale',

    'upload.title': 'Crea Flashcard dai Documenti',
    'upload.subtitle': "Carica i tuoi vecchi esami o appunti. L'IA estrarrà le domande e genererà flashcard con spiegazioni in inglese e cinese.",
    'upload.uploadBox': 'Trascina qui il tuo esame, o clicca per sfogliare.',
    'upload.supported': 'Formati: PDF, TXT, DOCX. Max: 10MB',
    'upload.extractBtn': 'Estrai e Genera Flashcard',
    'upload.extracting': 'Estrazione della Conoscenza...',

    'bank.preview': 'Anteprima ({0} domande)',
    'bank.deleteSubject': 'Elimina Materia',
    'bank.search': 'Cerca domande, risposte o spiegazioni...',
    'bank.allTypes': 'Tutti i Tipi',
    'bank.mcq': 'Scelta Multipla',
    'bank.theory': 'Teoria',
    'bank.calculation': 'Calcolo',
    'bank.noQuestions': 'Nessuna domanda trovata in questa materia.',
    'bank.noMatching': 'Nessuna domanda corrispondente.',
    'bank.clearFilters': 'Cancella Filtri',
    'bank.answer': 'Risposta',
    'bank.explanation': 'Spiegazione (EN & CN)',
    'bank.steps': 'Passaggi',
    'bank.hideDetails': 'Nascondi Dettagli ↑',
    'bank.viewDetails': 'Mostra Dettagli ↓',
    'bank.confirmDelete': "Eliminare l'intera materia?",
    'bank.confirmDeleteMsg': 'Sei sicuro di voler eliminare tutte le {0} domande in {1}? Non può essere annullato.',
    'bank.cancel': 'Annulla',
    'bank.yesDelete': 'Sì, Elimina Tutto',

    'analytics.title': 'Analisi delle Prestazioni',
    'analytics.subtitle': "Monitora la tua memoria e l'apprendimento nel tempo.",
    'analytics.totalCards': 'Flashcard Totali',
    'analytics.totalReviews': 'Ripassi Effettuati',
    'analytics.globalAccuracy': 'Precisione Globale',
    'analytics.accuracyBySubject': 'Precisione per Materia',
    'analytics.accuracyByType': 'Precisione per Tipo',
    'analytics.noSubjectData': 'Nessun dato disponibile per materia. Inizia a studiare!',
    'analytics.noTypeData': 'Nessun dato disponibile per tipo.',

    'exam.title': 'Generatore Esame di Pratica',
    'exam.subtitle': 'Metti alla prova le tue conoscenze',
    'exam.config': 'Configurazione Esame',
    'exam.numQuestions': 'Numero di Domande',
    'exam.selectSubjects': 'Seleziona Materie',
    'exam.allSubjects': 'Tutte le Materie',
    'exam.startExam': 'Inizia Esame',
    'exam.notEnough': 'Non ci sono abbastanza domande.',

    'common.select': 'Seleziona'
  },
  zh: {
    'nav.dashboard': '仪表盘',
    'nav.upload': '上传资料',
    'nav.simulate': '模拟考试',
    'nav.analytics': '数据分析',
    'login.title': 'AeroMaster AI',
    'login.subtitle': '欢迎使用 AI 驱动的航空航天工程学习平台。登录以构建您的题库并追踪进度。',
    'login.button': '使用 Google 登录',
    'loading': '加载中...',
    'question.of': '第 {0} / {1} 题',

    'dashboard.welcome': '欢迎回来师傅',
    'dashboard.subtitle': '您的知识库已准备好进行复习。',
    'dashboard.noSubjects': '未找到科目',
    'dashboard.uploadPrompt': '上传您的考试资料以提取问题。',
    'dashboard.total': '总计',
    'dashboard.due': '待复习',
    'dashboard.reviewDue': '复习待办',
    'dashboard.viewBank': '查看题库',
    'dashboard.studySubject': '学习该科目',
    'dashboard.dailyReview': '每日复习',
    'dashboard.knockOut': '完成所有科目中待复习的 {0} 个问题。',
    'dashboard.startGlobal': '开始全局复习',

    'upload.title': '上传资料一键提取卡片',
    'upload.subtitle': '上传您的教学大纲、历年考卷或练习册。AI 将提取所有问题并生成包含英文和中文解释的记忆卡。',
    'upload.uploadBox': '将文档拖放到此处，或点击浏览。',
    'upload.supported': '支持的格式: PDF, TXT, DOCX. 最大: 10MB',
    'upload.extractBtn': '提取并生成记忆卡',
    'upload.extracting': '正在提取分析...',

    'bank.preview': '预览课件 (共 {0} 题)',
    'bank.deleteSubject': '删除此课程',
    'bank.search': '搜索问题、答案或解释...',
    'bank.allTypes': '所有题型',
    'bank.mcq': '选择题',
    'bank.theory': '概念理论题',
    'bank.calculation': '公式计算题',
    'bank.noQuestions': '此科目中未找到问题。',
    'bank.noMatching': '未找到匹配的问题。',
    'bank.clearFilters': '清空筛选',
    'bank.answer': '答案',
    'bank.explanation': '解答 (中英双语)',
    'bank.steps': '解题步骤',
    'bank.hideDetails': '收起详情 ↑',
    'bank.viewDetails': '查看详情与答案 ↓',
    'bank.confirmDelete': '删除整个课程？',
    'bank.confirmDeleteMsg': '此操作无法撤销。您确定要删除 {1} 的所有 {0} 个问题吗？',
    'bank.cancel': '取消',
    'bank.yesDelete': '确认删除',

    'analytics.title': '表现分析',
    'analytics.subtitle': '跟踪您的学习记忆率。',
    'analytics.totalCards': '总问题数',
    'analytics.totalReviews': '总复习次数',
    'analytics.globalAccuracy': '整体正确率',
    'analytics.accuracyBySubject': '各科目正确率',
    'analytics.accuracyByType': '各类题型正确率',
    'analytics.noSubjectData': '尚无科目数据。请开始复习！',
    'analytics.noTypeData': '尚无题型数据。',

    'exam.title': '模拟考试',
    'exam.subtitle': '跨科目抽取题目进行自测',
    'exam.config': '配置考卷',
    'exam.numQuestions': '题目数量',
    'exam.selectSubjects': '选择想要加入试卷的课程',
    'exam.allSubjects': '所有科目',
    'exam.startExam': '开始模拟考试',
    'exam.notEnough': '可用题目不足。',

    'common.select': '选择'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, ...args: any[]) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('aero_prep_lang') as Language) || 'zh';
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('aero_prep_lang', lang);
  };

  const t = (key: string, ...args: any[]) => {
    let str = translations[language][key] || key;
    args.forEach((arg, index) => {
      str = str.replace(`{${index}}`, arg);
    });
    return str;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
}
