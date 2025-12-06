import React, { useRef } from 'react';

interface FileUploaderProps {
  onFileSelect: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  label?: string;
}

const FileUploader: React.FC<FileUploaderProps> = ({ 
  onFileSelect, 
  multiple = false, 
  accept = "video/*",
  label = "Select Video File"
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(Array.from(e.target.files));
    }
  };

  return (
    <div 
      className="border border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary hover:bg-surface transition-all duration-300"
      onClick={() => inputRef.current?.click()}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        multiple={multiple}
        accept={accept}
        className="hidden"
      />
      <div className="flex flex-col items-center justify-center space-y-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <span className="text-primary font-medium">{label}</span>
        <span className="text-xs text-secondary">Supports MP4, MOV, WEBM</span>
      </div>
    </div>
  );
};

export default FileUploader;