import React, { useState, useRef } from 'react';
import { generateFlashcards, FileData } from '../services/ai';
import { Flashcard } from '../types';
import { UploadCloud, X, FileText, Image as ImageIcon } from 'lucide-react';
import * as mammoth from 'mammoth';

interface UploadViewProps {
  onSuccess: (cards: Flashcard[]) => void;
}

export function UploadView({ onSuccess }: UploadViewProps) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        let encoded = reader.result?.toString();
        if (encoded) {
          resolve(encoded.split(',')[1]);
        } else {
          reject(new Error("Failed to read file"));
        }
      };
      reader.onerror = error => reject(error);
    });

  const extractDocxText = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const handleGenerate = async () => {
    if (!text.trim() && files.length === 0) {
      setError('Please paste text or upload documents first.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    try {
      const apiFiles: FileData[] = [];
      let combinedText = text;

      for (const file of files) {
        if (file.name.toLowerCase().endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          const docxText = await extractDocxText(file);
          combinedText += `\n\n--- Document: ${file.name} ---\n${docxText}`;
        } else if (file.type.startsWith('image/') || file.type === 'application/pdf') {
          const base64 = await fileToBase64(file);
          apiFiles.push({
            mimeType: file.type,
            data: base64
          });
        } else {
          throw new Error(`Unsupported file type: ${file.name}. Please upload images, PDF, or DOCX.`);
        }
      }

      const cards = await generateFlashcards({
        text: combinedText,
        files: apiFiles
      });

      if (cards.length === 0) {
        setError('No questions were recognized. Try reformating your text or uploading clearer images.');
      } else {
        onSuccess(cards);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while generating flashcards.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-10 mt-8">
      <div className="bg-white border border-[#D9D9D2] p-12 shadow-sm relative rounded-none">
        <div className="absolute top-0 left-0 bg-[#0D2B45] text-white text-[9px] px-3 py-1 font-bold tracking-widest uppercase">System Input</div>

        <div className="mb-10 mt-4">
          <h2 className="text-3xl font-bold text-[#0D2B45] mb-6 tracking-tight">
            Create Flashcards from Documents
          </h2>
          <p className="text-sm text-[#5C5C55] leading-relaxed border-l-2 border-[#D9D9D2] pl-6 italic max-w-2xl">
            Upload images, PDFs, Word documents (DOCX), or paste text directly. 
            Our system will analyze your files and extract questions into bilingual study formats.
          </p>
        </div>

        <div 
          className="border-2 border-dashed border-[#D9D9D2] bg-[#F9F9F7] p-8 mb-6 text-center cursor-pointer hover:bg-[#F5F5F0] transition-colors"
          onDragOver={e => e.preventDefault()}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            multiple 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*,application/pdf,.docx"
          />
          <UploadCloud className="w-8 h-8 mx-auto text-[#8C8C85] mb-4" />
          <p className="text-sm text-[#1A1A1A] font-bold">Click or drag files here</p>
          <p className="text-xs text-[#8C8C85] mt-2">Supports JPG, PNG, PDF, DOCX</p>
        </div>

        {files.length > 0 && (
          <div className="mb-6 border-t border-[#D9D9D2] pt-6">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#0D2B45] mb-4">Attached Files</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {files.map((file, i) => (
                <div key={i} className="flex justify-between items-center p-3 border border-[#D9D9D2] bg-white">
                  <div className="flex items-center space-x-3 overflow-hidden">
                    {file.type.startsWith('image/') ? <ImageIcon className="w-4 h-4 text-[#8C8C85] flex-shrink-0" /> : <FileText className="w-4 h-4 text-[#8C8C85] flex-shrink-0" />}
                    <span className="text-xs truncate">{file.name}</span>
                  </div>
                  <button onClick={() => removeFile(i)} className="text-[#8C8C85] hover:text-red-700 p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="relative border-t border-[#D9D9D2] pt-6">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#0D2B45] mb-4">Or Paste Raw Text</h3>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your exam text here..."
            className="w-full h-40 p-6 border border-[#D9D9D2] bg-[#F9F9F7] focus:bg-white focus:border-[#0D2B45] focus:outline-none focus:ring-0 transition-all font-mono text-xs resize-none custom-scrollbar shadow-inner"
            disabled={isLoading}
          />
        </div>

        {error && (
          <div className="mt-6 p-4 bg-[#F5F5F0] text-red-800 border-l-4 border-red-800 text-sm">
            <p className="font-bold uppercase tracking-widest text-[10px] mb-1">Error</p>
            <p>{error}</p>
          </div>
        )}

        <div className="mt-10 flex justify-end">
          <button
            onClick={handleGenerate}
            disabled={isLoading || (!text.trim() && files.length === 0)}
            className="bg-[#0D2B45] hover:bg-[#1A1A1A] text-white px-10 py-4 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center space-x-2"
          >
            {isLoading ? (
              <span>Processing Documents... (this may take a minute)</span>
            ) : (
              <span>Extract Flashcards →</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
