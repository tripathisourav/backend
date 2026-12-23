import React from 'react';

const PlayerBar = () => {
  return (
    <div className="w-full h-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl flex items-center px-8 justify-between">
      
      {/* Left Controls */}
      <div className="flex items-center gap-6 text-gray-400">
        <button className="hover:text-white transition-colors">⏮</button>
        <button className="w-10 h-10 bg-cyan-500/20 text-cyan-400 rounded-full flex items-center justify-center border border-cyan-400/50 hover:bg-cyan-400 hover:text-black transition-all">
          ⏸
        </button>
        <button className="hover:text-white transition-colors">⏭</button>
        
        <div className="h-6 w-[1px] bg-white/10 mx-2"></div>
        
        <button className="hover:text-white transition-colors text-sm flex items-center gap-1">↩️ 10s</button>
        <button className="hover:text-white transition-colors text-sm flex items-center gap-1">10s ↪️</button>
        <button className="hover:text-white transition-colors">🔀</button>
        <button className="hover:text-white transition-colors">🔁</button>
      </div>

      {/* Center Wave/Progress Bar */}
      <div className="flex-1 max-w-2xl flex items-center gap-4 px-8">
        {/* Placeholder for your wave UI */}
        <div className="w-full h-8 bg-white/5 rounded-full relative overflow-hidden flex items-center px-2">
            <div className="w-1/3 h-1 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>
            <div className="w-2/3 h-1 bg-white/20 rounded-full"></div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4 text-gray-400">
        <button className="hover:text-white transition-colors">📺</button>
        <button className="hover:text-white transition-colors">🔊</button>
        <input type="range" className="w-24 accent-cyan-400" />
      </div>

    </div>
  );
};

export default PlayerBar;