import { useState, useEffect } from 'react';

export default function AnimatedCounter({ end, duration = 2000, suffix = '', decimals = 0 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    let animationFrameId;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing function: easeOutQuart (makes it start fast, end slow)
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      
      setCount(easeProgress * end);
      
      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      } else {
        setCount(end); // Ensure we end exactly on the target number
      }
    };
    
    animationFrameId = window.requestAnimationFrame(step);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [end, duration]);

  return (
    <span>
      {count.toFixed(decimals)}{suffix}
    </span>
  );
}
