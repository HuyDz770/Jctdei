import { useState, useEffect } from 'react';

export default function App() {
  const [displayText, setDisplayText] = useState('Wait...');
  const [timeLeft, setTimeLeft] = useState(300);
  const [phase, setPhase] = useState<'wait' | 'count' | 'closing' | 'closed'>('wait');
  const [isVisible, setIsVisible] = useState(true);

  // Handle tab visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    // Set initial visibility state
    setIsVisible(!document.hidden);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Handle phase transitions (wait and closing)
  useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (phase === 'wait') {
      timeout = setTimeout(() => {
        setPhase('count');
      }, 3000);
    } else if (phase === 'closing') {
      setDisplayText('Closing in 5s');
      timeout = setTimeout(() => {
        setPhase('closed');
      }, 5000);
    } else if (phase === 'closed') {
      setDisplayText('Closed');
      try {
        // Attempt to close the app via Median JS Bridge if available
        // @ts-ignore - median is injected by Median.co wrapper
        if (window.median && window.median.app && window.median.app.exit) {
          // @ts-ignore
          window.median.app.exit();
        } else {
          // Fallback for standard web browsers
          window.close();
        }
      } catch (e) {
        console.error("Could not close window", e);
      }
    }

    return () => clearTimeout(timeout);
  }, [phase]);

  // Handle countdown timer (only runs when tab is visible)
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (phase === 'count' && isVisible) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setPhase('closing');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [phase, isVisible]);

  // Update display text when timeLeft changes during 'count' phase
  useEffect(() => {
    if (phase === 'count') {
      setDisplayText(formatTime(timeLeft));
    }
  }, [timeLeft, phase]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className="min-h-screen w-full bg-black relative flex items-center justify-center overflow-hidden"
      style={{
        backgroundImage: `url('https://files.catbox.moe/jx1lwa.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* Glassmorphism Container */}
      <div 
        className="flex items-center justify-center rounded-[24px] border-[1.5px] border-white/30 backdrop-blur-[15px] shadow-lg"
        style={{
          width: '65vw',
          height: '160px',
          background: 'linear-gradient(to bottom right, rgba(255,255,255,0.4), rgba(255,255,255,0.1))'
        }}
      >
        <h1 
          className="text-center font-bold text-white/90"
          style={{
            fontSize: '28px',
            letterSpacing: '1.2px'
          }}
        >
          {displayText}
        </h1>
      </div>
    </div>
  );
}
