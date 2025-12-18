
import React, { useState } from 'react';

const Header: React.FC = () => {
  const [imageError, setImageError] = useState(false);

  return (
    <header className="py-8 px-4 text-center">
      <div className="inline-block p-1 rounded-full bg-white/20 mb-4 shadow-xl border border-white/30 backdrop-blur-md">
        {!imageError ? (
          <img 
            src="https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&q=80&w=300&h=300" 
            alt="교회 전경" 
            className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-28 h-28 rounded-full border-4 border-white shadow-lg bg-indigo-900 flex items-center justify-center text-white">
            <i className="fa-solid fa-church text-4xl"></i>
          </div>
        )}
      </div>
      <h1 className="text-3xl md:text-5xl font-bold text-white font-myeongjo mb-3 drop-shadow-lg">
        AI 문영찬 목사님 축복기도
      </h1>
      <div className="flex items-center justify-center gap-2 mb-2">
        <span className="h-px w-8 bg-amber-400"></span>
        <p className="text-amber-200 font-medium italic text-lg drop-shadow-md">
          "성도님을 향한 하늘의 축복과 평강이 가득하길 소원합니다"
        </p>
        <span className="h-px w-8 bg-amber-400"></span>
      </div>
    </header>
  );
};

export default Header;
