import { useMemo } from "react";

const CherryBlossoms = () => {
  const petals = useMemo(() => 
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 10,
      duration: 10 + Math.random() * 8,
      size: 8 + Math.random() * 12,
      opacity: 0.15 + Math.random() * 0.2,
    })), []
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {petals.map(p => (
        <div
          key={p.id}
          className="absolute animate-petal-fall"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        >
          <svg width={p.size} height={p.size} viewBox="0 0 20 20" style={{ opacity: p.opacity }}>
            <ellipse cx="10" cy="10" rx="6" ry="10" fill="hsl(342 70% 41%)" />
          </svg>
        </div>
      ))}
    </div>
  );
};

export default CherryBlossoms;
