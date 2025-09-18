export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Background gradient - light mode */}
      <div className="absolute inset-0 dark:opacity-0 opacity-100 transition-opacity duration-300" 
           style={{ background: 'linear-gradient(135deg, rgba(31, 50, 75, 0.05) 0%, rgba(42, 63, 85, 0.08) 30%, rgba(51, 71, 93, 0.05) 60%, rgba(31, 50, 75, 0.03) 100%)' }} />
      
      {/* Background gradient - dark mode */}
      <div className="absolute inset-0 opacity-0 dark:opacity-100 transition-opacity duration-300" 
           style={{ background: 'linear-gradient(135deg, rgba(31, 50, 75, 0.15) 0%, rgba(42, 63, 85, 0.2) 30%, rgba(51, 71, 93, 0.12) 60%, rgba(31, 50, 75, 0.08) 100%)' }} />
      
      {/* Animated floating elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl animate-float" 
           style={{ backgroundColor: 'rgba(31, 50, 75, 0.1)' }} />
      <div className="absolute top-3/4 right-1/4 w-72 h-72 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl animate-float-delayed" 
           style={{ backgroundColor: 'rgba(42, 63, 85, 0.12)' }} />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl animate-pulse" 
           style={{ backgroundColor: 'rgba(51, 71, 93, 0.08)' }} />
      
      {/* Floating particles */}
      <div className="absolute inset-0">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-2 h-2 rounded-full animate-float-particle opacity-60 dark:opacity-40`}
            style={{
              backgroundColor: 'rgba(31, 50, 75, 0.3)',
              left: `${20 + i * 15}%`,
              top: `${10 + i * 10}%`,
              animationDelay: `${i * 2}s`,
              animationDuration: `${8 + i}s`
            }}
          />
        ))}
      </div>
    </div>
  )
}
