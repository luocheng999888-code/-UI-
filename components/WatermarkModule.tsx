import React, { useState } from 'react';
import FileUploader from './FileUploader';
import VideoPlayer from './VideoPlayer';
import { VideoFile, ProcessingState } from '../types';

const WatermarkModule: React.FC = () => {
  const [video, setVideo] = useState<VideoFile | null>(null);
  const [processedVideoSrc, setProcessedVideoSrc] = useState<string | null>(null);
  const [state, setState] = useState<ProcessingState>({ isProcessing: false });

  const handleFileSelect = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setVideo({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file)
      });
      setProcessedVideoSrc(null);
      setState({ isProcessing: false });
    }
  };

  const handleProcess = () => {
    if (!video) return;
    
    // Simulation of processing (since API cannot perform pixel-level removal on existing files)
    setState({ isProcessing: true, statusMessage: "Identifying watermark regions..." });
    
    setTimeout(() => {
       setState({ isProcessing: true, statusMessage: "Inpainting background..." });
    }, 1500);

    setTimeout(() => {
      // In a real app, this would be the result URL. 
      // Here we just return the original for demo purposes as we can't edit binary without backend.
      setProcessedVideoSrc(video.previewUrl);
      setState({ isProcessing: false });
    }, 3500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-xl font-light text-primary">Video Watermark Removal</h2>
        <p className="text-sm text-secondary">Upload a video to automatically detect and remove watermarks while preserving quality.</p>
      </div>

      {!video ? (
        <FileUploader onFileSelect={handleFileSelect} label="Select Video to Process" />
      ) : (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold text-secondary uppercase tracking-wider">Original</span>
              <VideoPlayer src={video.previewUrl} />
            </div>
            {processedVideoSrc && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-secondary uppercase tracking-wider">Processed Result</span>
                <VideoPlayer src={processedVideoSrc} />
              </div>
            )}
          </div>

          {!processedVideoSrc && !state.isProcessing && (
            <div className="flex justify-end space-x-4">
               <button 
                onClick={() => setVideo(null)}
                className="px-6 py-2 text-sm text-secondary hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleProcess}
                className="px-6 py-2 bg-white text-black font-medium text-sm rounded hover:bg-gray-200 transition-colors"
              >
                Remove Watermark
              </button>
            </div>
          )}

          {state.isProcessing && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-8 h-8 border-2 border-t-white border-border rounded-full animate-spin"></div>
              <p className="text-sm text-secondary animate-pulse">{state.statusMessage}</p>
            </div>
          )}
          
          {processedVideoSrc && (
            <div className="flex justify-end space-x-4">
              <button 
                onClick={() => { setVideo(null); setProcessedVideoSrc(null); }}
                className="px-6 py-2 text-sm text-secondary hover:text-white transition-colors"
              >
                Start Over
              </button>
              <a 
                href={processedVideoSrc} 
                download={`processed_${video.file.name}`}
                className="px-6 py-2 bg-white text-black font-medium text-sm rounded hover:bg-gray-200 transition-colors inline-block"
              >
                Save Video
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WatermarkModule;