import React from 'react';
import Sidebar from './Sidebar';
import CameraSection from './CameraSection';
import PlaylistSection from './PlaylistSection';
import PlayerBar from './PlayerBar';

const MainLayout = () => {
  return (
    // Global background: deep teal radial gradient
    <div className="h-screen w-screen bg-[radial-gradient(ellipse_at_top_left,_#103a4d_0%,_#05111a_100%)] text-white font-sans flex flex-col overflow-hidden selection:bg-cyan-500/30">
      
      {/* Top Section: Sidebar + Main Content */}
      <div className="flex flex-1 overflow-hidden p-6 gap-8">
        
        {/* Left: Sidebar (Fixed Width) */}
        <div className="w-56 flex-shrink-0">
          <Sidebar />
        </div>

        {/* Center: Camera & Mood */}
        <div className="flex-1 flex flex-col min-w-0">
          <CameraSection />
        </div>

        {/* Right: Playlist */}
        <div className="w-96 flex-shrink-0 flex flex-col">
          <PlaylistSection />
        </div>

      </div>

      {/* Bottom: Player Bar */}
      <div className="h-24 w-full px-6 pb-6">
        <PlayerBar />
      </div>
      
    </div>
  );
};

export default MainLayout;