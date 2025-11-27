import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, X, Loader2 } from 'lucide-react';
import { UploadedFile } from '../types';

interface FileUploaderProps {
  onFileSelect: (file: UploadedFile) => void;
  isLoading: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError(null);

    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
         setError("File size too large (max 10MB)");
         return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = event.target?.result as string;
        // Remove data URL prefix (e.g., "data:application/pdf;base64,")
        const base64Data = base64String.split(',')[1];
        
        onFileSelect({
          name: file.name,
          type: file.type,
          data: base64Data,
          size: file.size
        });
      };
      reader.onerror = () => setError("Failed to read file");
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-4 w-full">
      <div 
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`
          border-2 border-dashed border-zinc-700 rounded-xl p-8 
          flex flex-col items-center justify-center text-center 
          transition-all duration-200 cursor-pointer group
          ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:border-indigo-500 hover:bg-zinc-900/50'}
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept=".pdf,.txt,.md,.csv,.json,image/*" // Basic document types
          disabled={isLoading}
        />
        
        {isLoading ? (
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-3" />
        ) : (
          <div className="bg-zinc-800 p-3 rounded-full mb-3 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
            <UploadCloud className="w-6 h-6 text-zinc-400 group-hover:text-indigo-400" />
          </div>
        )}
        
        <h3 className="text-sm font-medium text-zinc-200 mb-1">
          {isLoading ? "Analyzing..." : "Upload Document"}
        </h3>
        <p className="text-xs text-zinc-500 max-w-[200px]">
          PDF, TXT, MD, CSV, or Images. Max 10MB.
        </p>
      </div>

      {error && (
        <div className="mt-3 p-2 bg-red-900/30 border border-red-800 rounded-lg text-xs text-red-200 flex items-center gap-2">
            <X className="w-3 h-3" /> {error}
        </div>
      )}
    </div>
  );
};