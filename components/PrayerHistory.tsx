
import React from 'react';
import { PrayerRecord } from '../types';

interface PrayerHistoryProps {
  history: PrayerRecord[];
  onSelect: (record: PrayerRecord) => void;
}

const PrayerHistory: React.FC<PrayerHistoryProps> = ({ history, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <div className="mt-12 w-full max-w-2xl mx-auto px-4">
      <h3 className="text-xl font-semibold text-white mb-4 border-b border-white/20 pb-2 flex items-center gap-2 drop-shadow-md">
        <i className="fa-solid fa-clock-rotate-left text-amber-400"></i>
        지난 기도 기록
      </h3>
      <div className="space-y-3">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className="w-full text-left p-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 hover:border-amber-400/50 hover:shadow-lg transition-all group backdrop-blur-sm"
          >
            <div className="flex justify-between items-start mb-1">
              <span className="text-xs font-medium text-white/50">
                {item.timestamp.toLocaleDateString()} {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <i className="fa-solid fa-chevron-right text-white/30 group-hover:text-amber-400 transition-colors"></i>
            </div>
            <p className="text-white font-medium line-clamp-1">{item.userName}: {item.request}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default PrayerHistory;
