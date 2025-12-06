import React, { useState } from 'react';
import { generateVideoFromText } from '../services/geminiService';
import VideoPlayer from './VideoPlayer';
import { ProcessingState } from '../types';

const TextToVideoModule: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedUri, setGeneratedUri] = useState<string | null>(null);
  const [state, setState] = useState<ProcessingState>({ isProcessing: false });

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setState({ isProcessing: true, statusMessage: "Initializing Veo model..." });
    setGeneratedUri(null);

    try {
      setState({ isProcessing: true, statusMessage: "Generating video frames (this may take 1-2 minutes)..." });
      const uri = await generateVideoFromText(prompt);
      setGeneratedUri(uri);
      setState({ isProcessing: false });
    } catch (error) {
      console.error(error);
      setState({ isProcessing: false, error: "Failed to generate video. Please ensure you have a valid paid API key selected." });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-xl font-light text-primary">Text to Video Generation</h2>
        <p className="text-sm text-secondary">Enter a descriptive prompt to generate high-quality video content using Veo.</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your video: A cyberpunk city with neon lights in heavy rain, cinematic 4k..."
            className="w-full bg-surface border border-border rounded-lg p-4 text-white placeholder-gray-600 focus:outline-none focus:border-white transition-colors min-h-[120px] resize-none"
            disabled={state.isProcessing}
          />
        </div>

        <div className="flex justify-end">
          <button 
            onClick={handleGenerate}
            disabled={state.isProcessing || !prompt.trim()}
            className={`
              px-8 py-3 bg-white text-black font-medium text-sm rounded transition-all
              ${(state.isProcessing || !prompt.trim()) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-200 hover:scale-[1.02]'}
            `}
          >
            {state.isProcessing ? 'Generating...' : 'Generate Video'}
          </button>
        </div>
      </div>

      {state.error && (
        <div className="p-4 bg-red-900/20 border border-red-900 rounded text-red-200 text-sm">
          {state.error}
        </div>
      )}

      {state.isProcessing && (
        <div className="border border-dashed border-border rounded-lg p-12 flex flex-col items-center justify-center space-y-4 bg-surface/50">
          <div className="w-10 h-10 border-4 border-t-white border-white/20 rounded-full animate-spin"></div>
          <p className="text-sm text-secondary animate-pulse text-center">{state.statusMessage}</p>
          <p className="text-xs text-gray-600">Powered by Veo 3.1</p>
        </div>
      )}

      {generatedUri && (
        <div className="space-y-4 animate-fade-in">
           <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-secondary uppercase tracking-wider">Result</span>
           </div>
          <VideoPlayer src={generatedUri} />
          <div className="flex justify-end">
            <a 
              href={generatedUri} 
              download="generated_video.mp4"
              className="px-6 py-2 border border-border text-white hover:bg-surface transition-colors rounded text-sm"
            >
              Save to System
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default TextToVideoModule;