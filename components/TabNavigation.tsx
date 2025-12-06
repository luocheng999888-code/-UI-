import React from 'react';
import { ModuleType } from '../types';

interface TabNavigationProps {
  activeTab: ModuleType;
  onTabChange: (tab: ModuleType) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: ModuleType.WATERMARK, label: 'Video Watermark' },
    { id: ModuleType.TEXT_TO_VIDEO, label: 'Text to Video' },
    { id: ModuleType.SYNTHESIS, label: 'Video Synthesis' },
  ];

  return (
    <div className="flex border-b border-border mb-8">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`
            px-6 py-4 text-sm font-medium transition-colors duration-200 outline-none
            ${activeTab === tab.id 
              ? 'text-primary border-b-2 border-primary' 
              : 'text-secondary hover:text-primary'
            }
          `}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default TabNavigation;