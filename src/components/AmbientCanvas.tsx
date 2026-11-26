import { useEffect, useState } from 'react';

export function AmbientCanvas() {
  const [pointer, setPointer] = useState({ x: 50, y: 30 });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setPointer({ x, y });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  return (
    <div className="ambient-canvas" aria-hidden="true">
      <div className="ambient-grid" />
      <div className="ambient-orb ambient-orb--blue" />
      <div className="ambient-orb ambient-orb--violet" />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(650px circle at ${pointer.x}% ${pointer.y}%, rgba(79, 140, 255, 0.07), transparent 60%)`,
          transition: 'background 0.25s ease-out',
        }}
      />
    </div>
  );
}
