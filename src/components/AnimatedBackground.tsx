const AnimatedBackground = () => {
  return (
    <div className="fixed inset-0 w-full h-full z-0 pointer-events-none">
      {/* Gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: `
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
          background: `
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
