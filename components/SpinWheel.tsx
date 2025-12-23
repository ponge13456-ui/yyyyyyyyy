
import React, { useState, useRef } from 'react';
import { SPIN_OUTCOMES } from '../constants';
import { useAuth } from '../context/AuthContext';
import { RewardCard } from '../types';
import { Gift, RotateCw } from 'lucide-react';

const SpinWheel: React.FC = () => {
  const { currentUser, updateUserRewards } = useAuth();
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  const spin = () => {
    if (!currentUser || currentUser.spinChances <= 0 || isSpinning) return;

    setIsSpinning(true);
    setResult(null);

    const randomDegrees = 360 * 5 + Math.floor(Math.random() * 360);
    const finalAngle = randomDegrees % 360;
    
    // Each segment is 45 degrees (360/8)
    const segmentIndex = Math.floor((360 - (finalAngle % 360)) / 45);
    const outcome = SPIN_OUTCOMES[segmentIndex % 8];

    if (wheelRef.current) {
      wheelRef.current.style.transition = 'transform 4s cubic-bezier(0.15, 0, 0.15, 1)';
      wheelRef.current.style.transform = `rotate(${randomDegrees}deg)`;
    }

    setTimeout(() => {
      setIsSpinning(false);
      setResult(outcome.label);
      
      let card: RewardCard | null = null;
      let chancesDelta = -1;

      if (outcome.type === 'card') {
        card = {
          id: Math.random().toString(36).substr(2, 9),
          type: outcome.label,
          discount: outcome.value?.includes('%') ? outcome.value : undefined,
          date: new Date().toLocaleDateString()
        };
      } else if (outcome.type === 'chance') {
        chancesDelta += parseInt(outcome.value || '0');
      } else if (outcome.type === 'retry') {
        chancesDelta += 1; // Neutralizes the -1
      }

      updateUserRewards(currentUser.id, card, chancesDelta);
    }, 4000);
  };

  if (!currentUser) return null;

  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-2xl shadow-sm border">
      <h2 className="text-2xl font-bold mb-2 flex items-center">
        <Gift className="mr-2 text-indigo-600" />
        Lucky Spin Wheel
      </h2>
      <p className="text-gray-600 mb-6">You have <span className="font-bold text-indigo-600">{currentUser.spinChances}</span> chances remaining.</p>
      
      <div className="relative w-64 h-64 mb-8">
        {/* Indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-red-500 shadow-md"></div>
        
        {/* The Wheel */}
        <div 
          ref={wheelRef}
          className="w-full h-full rounded-full border-4 border-gray-800 relative overflow-hidden transition-transform shadow-2xl"
        >
          {SPIN_OUTCOMES.map((outcome, i) => (
            <div 
              key={outcome.id}
              className="absolute w-1/2 h-1/2 origin-bottom-right"
              style={{
                transform: `rotate(${i * 45}deg)`,
                backgroundColor: outcome.color,
                clipPath: 'polygon(0 0, 100% 0, 100% 100%)'
              }}
            >
              <span className="absolute left-6 top-10 -rotate-45 text-[10px] font-bold text-white whitespace-nowrap">
                {outcome.label}
              </span>
            </div>
          ))}
          {/* Center Point */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white border-4 border-gray-800 rounded-full z-10"></div>
        </div>
      </div>

      <button
        onClick={spin}
        disabled={isSpinning || currentUser.spinChances <= 0}
        className={`flex items-center px-8 py-3 rounded-full font-bold text-white transition-all transform active:scale-95 ${
          isSpinning || currentUser.spinChances <= 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-lg'
        }`}
      >
        <RotateCw className={`mr-2 h-5 w-5 ${isSpinning ? 'animate-spin' : ''}`} />
        {isSpinning ? 'Spinning...' : 'SPIN NOW'}
      </button>

      {result && (
        <div className="mt-6 p-4 bg-indigo-50 border border-indigo-100 rounded-lg text-center animate-bounce">
          <p className="text-indigo-800 font-semibold">You won: {result}!</p>
        </div>
      )}
    </div>
  );
};

export default SpinWheel;
