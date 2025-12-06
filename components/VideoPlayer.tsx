import React from 'react';

interface VideoPlayerProps {
  src: string;
  className?: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, className = "" }) => {
  return (
    <div className={`relative rounded-lg overflow-hidden bg-black border border-border ${className}`}>
      <video
        src={src}
        controls
        className="w-full h-full object-contain max-h-[500px]"
      />
    </div>
  );
};

export default VideoPlayer;