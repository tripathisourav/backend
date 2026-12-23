import React from 'react';

const Sidebar = () => {
  // In your actual app, this state will likely come from your context/router
  const activeMood = "Sad";

  const navItems = [
    { name: "Home", icon: "🏠" },
    { name: "Happy", icon: "☀️" },
    { name: "Sad", icon: "💧" },
    { name: "Surprise", icon: "✨" }
  ];

  return (
    <div className="flex flex-col h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <span className="text-2xl">🎵</span>
        <h1 className="text-2xl font-serif font-bold tracking-wide">Moodify</h1>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <button
            key={item.name}
            className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 text-left ${
              activeMood === item.name
                ? "bg-white/10 border border-white/20 shadow-[0_4px_30px_rgba(0,0,0,0.1)] text-white"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;