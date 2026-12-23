import React from 'react';

const PlaylistSection = () => {
  // Dummy data - replace with your context
  const currentSong = { title: "Destiny Mann Atkeya - PagalNew", artist: "PagalNew", mood: "sad" };
  const playlist = [
    "Kyun Main Jaagoon - PagalNew",
    "Pardesi O Pardesi Mithasa - PagalNew",
    "Asal Mein - PagalNew",
    "Mere Kol - PagalNew",
    "Mere Kol - PagalNew"
  ];

  return (
    <div className="flex flex-col h-full gap-6">
      
      {/* Glowing Now Playing Card */}
      <div className="bg-white/5 backdrop-blur-xl border-2 border-cyan-400/80 rounded-2xl p-4 flex gap-4 shadow-[0_0_30px_rgba(34,211,238,0.15)] relative overflow-hidden">
        {/* Subtle inner glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/20 blur-[50px] rounded-full"></div>
        
        <div className="w-20 h-20 bg-gray-800 rounded-lg flex-shrink-0 overflow-hidden">
           {/* Replace with your thumbnail <img src={currentSong.thumbnail} /> */}
           <div className="w-full h-full bg-gradient-to-br from-orange-900 to-black"></div>
        </div>
        
        <div className="flex flex-col justify-center z-10">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">Now Playing</span>
          <h3 className="font-bold text-white leading-tight truncate w-48">{currentSong.title}</h3>
          <p className="text-xs text-gray-400 mt-1">{currentSong.artist}</p>
          <span className="mt-2 text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full w-max border border-cyan-500/30">
            {currentSong.mood}
          </span>
        </div>
      </div>

      {/* Scrollable Song List */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-1">
        {playlist.map((song, idx) => (
          <div 
            key={idx} 
            className="py-4 px-2 border-b border-white/5 text-sm text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer rounded-lg transition-colors"
          >
            {song}
          </div>
        ))}
      </div>

    </div>
  );
};

export default PlaylistSection;