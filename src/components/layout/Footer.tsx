export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="mt-auto border-t border-gray-200 dark:border-gray-800" style={{ background: 'linear-gradient(90deg, rgba(31, 50, 75, 0.05) 0%, rgba(42, 63, 85, 0.08) 50%, rgba(51, 71, 93, 0.05) 100%)' }}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-8 md:py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            {/* Logo and Title */}
            <div className="flex flex-col items-center md:items-start space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl p-2 shadow-lg" style={{ background: 'linear-gradient(135deg, #1F324B 0%, #2A3F55 100%)' }}>
                  <img 
                    src="/av_logo.svg" 
                    alt="AVISHKAR" 
                    className="h-full w-full object-contain filter brightness-0 invert"
                    style={{ imageRendering: 'crisp-edges' }}
                    loading="lazy"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">AVISHKAR</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Innovation & Incubation</p>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-col items-center space-y-4">
              <h4 className="font-semibold text-gray-900 dark:text-white">Quick Links</h4>
              <div className="flex flex-wrap justify-center gap-4 text-sm">
                <a href="/" className="text-gray-600 dark:text-gray-400 transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.currentTarget.style.color = '#1F324B'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>Home</a>
                <a href="/register" className="text-gray-600 dark:text-gray-400 transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.currentTarget.style.color = '#1F324B'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>Register</a>
                <a href="/login" className="text-gray-600 dark:text-gray-400 transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.currentTarget.style.color = '#1F324B'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>Login</a>
                <a href="/alumni" className="text-gray-600 dark:text-gray-400 transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.currentTarget.style.color = '#1F324B'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>Alumni</a>
              </div>
            </div>

            {/* University Logo */}
            <div className="flex flex-col items-center md:items-end space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 dark:text-gray-400">In collaboration with</span>
                <div className="h-8 w-auto rounded bg-white/90 p-1 shadow-sm">
                  <img 
                    src="/GDGU_New.bmp" 
                    alt="GD Goenka University" 
                    className="h-full w-auto object-contain"
                    style={{ 
                      imageRendering: 'crisp-edges',
                      maxHeight: '100%'
                    }}
                    loading="lazy"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-500 text-center md:text-right">
                GD Goenka University
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 dark:border-gray-800 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center md:text-left">
              © {currentYear} AVISHKAR Center of Innovation & Incubation. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-500">
              <span>🌟 Innovate</span>
              <span>🚀 Incubate</span>
              <span>💡 Inspire</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
