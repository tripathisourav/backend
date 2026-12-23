import React from 'react';
import FaceExpression from '../../Expression/components/FaceExpression.jsx';

const CameraSection = () => {
  return (
    <div className="flex flex-col h-full gap-4 justify-center items-center">
      
      {/* Camera Window */}
      <div className="w-full max-w-2xl aspect-video bg-black/40 backdrop-blur-md border border-white/10 rounded-3xl overflow-hidden relative shadow-2xl flex items-center justify-center">
        
        {/* REPLACE this div with your <FaceExpression /> component */}
        {/* <div className="text-gray-500">Camera Feed Active</div> */}
        <FaceExpression />
        
        {/* Optional: The cyan glow behind the user (if you want to add it via CSS) */}
        <div className="absolute inset-0 bg-cyan-400/10 blur-[100px] pointer-events-none rounded-full transform scale-50"></div>
      </div>

      {/* Mood Detected Pill */}
      <div className="w-full max-w-2xl bg-[#0a1929]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex justify-between items-center shadow-lg">
        <span className="text-gray-300 font-medium">
          Mood Detected: <span className="text-cyan-400 font-bold ml-2">SAD</span>
        </span>
        <span className="text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] text-2xl">
          💧
        </span>
      </div>

    </div>
  );
};

export default CameraSection;