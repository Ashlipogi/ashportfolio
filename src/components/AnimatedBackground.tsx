const AnimatedBackground = ({ lightsOn }: { lightsOn: boolean }) => {
  return (
    <div className="fixed inset-0 w-full h-full z-0 pointer-events-none">
      {/* Gradient background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: lightsOn
            ? `
              linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #f8fafc 100%),
              radial-gradient(circle at 30% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(14, 165, 233, 0.06) 0%, transparent 50%)
            `
            : `
              linear-gradient(135deg, #141414ff 0%, #000000ff 50%, #000000ff 100%),
              radial-gradient(circle at 30% 20%, rgba(30, 30, 30, 0.8) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(20, 20, 20, 0.6) 0%, transparent 50%)
            `,
        }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: lightsOn
            ? `
              linear-gradient(45deg, transparent 45%, rgba(15, 23, 42, 0.025) 50%, transparent 55%),
              linear-gradient(-45deg, transparent 45%, rgba(15, 23, 42, 0.025) 50%, transparent 55%)
            `
            : `
              linear-gradient(45deg, transparent 45%, rgba(255, 255, 255, 0.01) 50%, transparent 55%),
              linear-gradient(-45deg, transparent 45%, rgba(255, 255, 255, 0.01) 50%, transparent 55%)
            `,
          backgroundSize: '60px 60px',
        }}
      />
    </div>
  );
};

export default AnimatedBackground;
