import React, { useState, useEffect } from 'react';
import TabNavigation from './components/TabNavigation';
import WatermarkModule from './components/WatermarkModule';
import TextToVideoModule from './components/TextToVideoModule';
import SynthesisModule from './components/SynthesisModule';
import { ModuleType } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<ModuleType>(ModuleType.WATERMARK);

  // Optional: Global key check on mount, though modules handle it lazily
  useEffect(() => {
    const checkKey = async () => {
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        // Just checking status, not forcing open yet
        await (window as any).aistudio.hasSelectedApiKey();
      }
    };
    checkKey();
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case ModuleType.WATERMARK:
        return <WatermarkModule />;
      case ModuleType.TEXT_TO_VIDEO:
        return <TextToVideoModule />;
      case ModuleType.SYNTHESIS:
        return <SynthesisModule />;
      default:
        return <WatermarkModule />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-primary selection:bg-white selection:text-black">
      <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-white rounded-sm flex items-center justify-center">
              <div className="w-4 h-4 bg-black rounded-sm"></div>
            </div>
            <span className="font-bold text-lg tracking-tight">DarkFrame Studio</span>
          </div>
          <div className="text-xs text-secondary">
            v1.0.0 • Gemini 2.5 & Veo 3.1
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        
        <div className="min-h-[600px] animate-fade-in">
          {renderContent()}
        </div>
      </main>

      <footer className="border-t border-border mt-12 py-8 text-center text-xs text-secondary">
        <p>© 2025 DarkFrame Studio. Powered by Google DeepMind.</p>
      </footer>
    </div>
  );
}

export default App;