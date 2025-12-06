import React, { useState } from 'react';
import FileUploader from './FileUploader';
import VideoPlayer from './VideoPlayer';
import { synthesizeVideos } from '../services/geminiService';
import { VideoFile, ProcessingState } from '../types';

const SynthesisModule: React.FC = () => {
  const [files, setFiles] = useState<VideoFile[]>([]);
  const [contextPrompt, setContextPrompt] = useState('');
  const [resultUri, setResultUri] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [state, setState] = useState<ProcessingState>({ isProcessing: false });

  const handleFileSelect = (newFiles: File[]) => {
    const videoFiles = newFiles.map(f => ({
      id: crypto.randomUUID(),
      file: f,
      previewUrl: URL.createObjectURL(f)
    }));
    setFiles(prev => [...prev, ...videoFiles]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSynthesize = async () => {
    if (files.length === 0) return;

    setState({ isProcessing: true, statusMessage: "Analyzing video contents..." });
    setResultUri(null);
    setAnalysis(null);

    try {
      const result = await synthesizeVideos(files.map(f => f.file), contextPrompt || "General synthesis");
      setAnalysis(result.analysis);
      
      if (result.videoUri) {
         setState({ isProcessing: true, statusMessage: "Rendering final synthesis..." });
         setResultUri(result.videoUri);
      }
      setState({ isProcessing: false });
    } catch (error) {
      console.error(error);
      setState({ isProcessing: false, error: "Synthesis failed. Ensure API access." });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
       <div className="flex flex-col space-y-2">
        <h2 className="text-xl font-light text-primary">Multi-Video Analysis & Synthesis</h2>
        <p className="text-sm text-secondary">Upload multiple clips. AI will analyze flow and content to synthesize a cohesive result.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-1 space-y-4">
          <FileUploader onFileSelect={handleFileSelect} multiple={true} label="Add Clips" />
          
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {files.map(file => (
              <div key={file.id} className="relative group rounded overflow-hidden border border-border">
                <video src={file.previewUrl} className="w-full h-24 object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                <button 
                  onClick={() => removeFile(file.id)}
                  className="absolute top-1 right-1 bg-black/50 hover:bg-red-600 text-white rounded-full p-1 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-1 truncate text-xs text-gray-300">
                  {file.file.name}
                </div>
              </div>
            ))}
            {files.length === 0 && <p className="text-xs text-secondary text-center py-4">No clips added yet.</p>}
          </div>

          <div className="pt-4 border-t border-border">
            <label className="text-xs text-secondary mb-1 block">Context / Theme (Optional)</label>
            <input 
              type="text" 
              value={contextPrompt}
              onChange={(e) => setContextPrompt(e.target.value)}
              placeholder="e.g. A vacation vlog, a product demo..."
              className="w-full bg-surface border border-border rounded p-2 text-sm text-white focus:outline-none focus:border-white"
            />
          </div>

          <button 
            onClick={handleSynthesize}
            disabled={files.length === 0 || state.isProcessing}
            className={`w-full py-3 bg-white text-black font-medium text-sm rounded mt-4 transition-all
              ${(files.length === 0 || state.isProcessing) ? 'opacity-50' : 'hover:bg-gray-200'}
            `}
          >
            {state.isProcessing ? 'Processing...' : `Synthesize (${files.length})`}
          </button>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-2 bg-surface/30 rounded-lg p-6 min-h-[500px] border border-border">
          {state.isProcessing ? (
             <div className="h-full flex flex-col items-center justify-center space-y-4">
               <div className="w-10 h-10 border-4 border-t-white border-border rounded-full animate-spin"></div>
               <p className="text-sm text-primary animate-pulse">{state.statusMessage}</p>
             </div>
          ) : resultUri ? (
            <div className="space-y-6">
              {analysis && (
                <div className="bg-black/40 p-4 rounded border border-border">
                  <h4 className="text-sm font-bold text-gray-300 mb-2">AI Analysis Strategy</h4>
                  <p className="text-sm text-gray-400 leading-relaxed">{analysis}</p>
                </div>
              )}
              
              <div>
                 <h4 className="text-sm font-bold text-gray-300 mb-2">Synthesized Output</h4>
                 <VideoPlayer src={resultUri} />
              </div>

               <div className="flex justify-end">
                  <a 
                    href={resultUri} 
                    download="synthesized_video.mp4"
                    className="px-6 py-2 bg-white text-black font-medium text-sm rounded hover:bg-gray-200 transition-colors"
                  >
                    Save Synthesis
                  </a>
                </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-secondary text-sm">
              Processed results will appear here.
            </div>
          )}
          
          {state.error && <p className="text-red-400 text-sm mt-4 text-center">{state.error}</p>}
        </div>
      </div>
    </div>
  );
};

export default SynthesisModule;