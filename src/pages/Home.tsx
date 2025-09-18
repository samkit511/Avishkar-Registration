import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { AnimatedBackground } from "@/components/ui/animated-background";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loginSuccess, setLoginSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const state = location.state as { loginSuccess?: boolean } | null;
    if (state?.loginSuccess) {
      setLoginSuccess(true);
      navigate(location.pathname, { replace: true, state: {} });
      const t = setTimeout(() => setLoginSuccess(false), 3000);
      return () => clearTimeout(t);
    }
  }, [location, navigate]);

  const handleGetStarted = () => {
    setIsLoading(true);
    setTimeout(() => {
      navigate('/register');
    }, 500);
  };

  const features = [
    {
      icon: "💡",
      title: "Innovation Hub",
      description: "Access cutting-edge resources and collaborate on groundbreaking projects."
    },
    {
      icon: "🚀",
      title: "Startup Incubation",
      description: "Transform your ideas into successful ventures with expert mentorship."
    },
    {
      icon: "🤝",
      title: "Community Network",
      description: "Connect with like-minded innovators, mentors, and industry experts."
    },
    {
      icon: "🎯",
      title: "Skill Development",
      description: "Enhance your technical and entrepreneurial skills through workshops and training."
    }
  ];

  const stats = [
    { number: "500+", label: "Active Students" },
    { number: "50+", label: "Projects Launched" },
    { number: "25+", label: "Startup Success" },
    { number: "100+", label: "Mentors" }
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />
      
      {/* Success Banner */}
      {loginSuccess && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-fadeInUp">
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
            <div className="w-2 h-2 bg-green-200 rounded-full animate-pulse" />
            <span className="font-medium">Welcome back! Login successful.</span>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-fadeInUp">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium">
                  <span className="w-2 h-2 rounded-full animate-pulse bg-blue-600 dark:bg-blue-400" />
                  GD Goenka University
                </div>
                
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
                <span className="block text-gray-800 dark:text-white mb-2">Join the</span>
                  <span className="block text-transparent bg-clip-text animate-pulse bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400">
                    AVISHKAR
                  </span>
                  <span className="block text-gray-800 dark:text-gray-300 text-3xl md:text-4xl lg:text-5xl mt-2">
                    Innovation Hub
                  </span>
                </h1>
                
                <p className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl">
                  Transform your ideas into reality. Join our vibrant community of innovators, entrepreneurs, 
                  and dreamers at the AVISHKAR Center of Innovation & Incubation.
                </p>
              </div>

              {/* CTA Button */}
              <div className="flex justify-center sm:justify-start">
                <button
                  onClick={handleGetStarted}
                  disabled={isLoading}
                  className="group relative px-8 py-4 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}
                >
                  {isLoading ? (
                    <LoadingSpinner size="sm" className="mr-2" />
                  ) : (
                    <span className="mr-2">🚀</span>
                  )}
                  Get Started Today
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300" style={{ background: 'linear-gradient(90deg, #2A3F55 0%, #33475D 100%)' }} />
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-gray-200 dark:border-gray-700">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center space-y-1">
                    <div className="text-2xl md:text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {stat.number}
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-400 font-medium">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Visual */}
            <div className="relative animate-slideInRight">
              <div className="relative z-10">
                {/* Main Card */}
                <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 backdrop-blur-lg border border-white/20 dark:border-gray-700">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-sky-400/5 to-indigo-500/10 rounded-3xl" />
                  
                  <div className="relative space-y-6">
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full p-3 shadow-lg" style={{ background: 'linear-gradient(135deg, #1F324B 0%, #2A3F55 100%)' }}>
                        <img 
                          src="/av_logo.svg" 
                          alt="AVISHKAR" 
                          className="w-full h-full object-contain filter brightness-0 invert"
                          style={{ 
                            imageRendering: 'crisp-edges',
                            filter: 'brightness(0) invert(1) contrast(1.5)'
                          }}
                        />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        Innovation Awaits
                      </h3>
                      <p className="text-gray-700 dark:text-gray-400">
                        Your journey to entrepreneurship starts here
                      </p>
                    </div>

                    {/* Mini feature cards */}
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { icon: "💡", text: "Ideas" },
                        { icon: "🔬", text: "Research" },
                        { icon: "🛠️", text: "Build" },
                        { icon: "📈", text: "Scale" }
                      ].map((item, index) => (
                        <div key={index} className="text-center p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:scale-105 transition-transform duration-300">
                          <div className="text-2xl mb-2">{item.icon}</div>
                          <div className="text-sm font-semibold text-gray-800 dark:text-gray-300">{item.text}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating elements */}
                <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-20 animate-float" style={{ background: 'linear-gradient(135deg, #2A3F55 0%, #1F324B 100%)' }} />
                <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full opacity-15 animate-float-delayed" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm relative">
        <div className="absolute inset-0 bg-white/50 dark:bg-black/20" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose AVISHKAR?
            </h2>
            <p className="text-xl text-gray-700 dark:text-gray-400 max-w-3xl mx-auto">
              Join a thriving ecosystem designed to nurture innovation and entrepreneurship
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-6 rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-100 dark:border-gray-700"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-700 dark:text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl p-12 text-center overflow-hidden" style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}>
            <div className="absolute inset-0 bg-black/10" />
            <div className="absolute inset-0 rounded-3xl opacity-20" style={{ background: 'linear-gradient(90deg, rgba(31, 50, 75, 0.1) 0%, rgba(42, 63, 85, 0.15) 100%)' }} />
            
            <div className="relative z-10 max-w-4xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Ready to Start Your Innovation Journey?
              </h2>
              <p className="text-xl mb-8 max-w-2xl mx-auto" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                Join hundreds of students who are already building the future. Your next big idea is just one step away.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center px-10 py-4 bg-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 group"
                style={{ color: '#1F324B' }}
              >
                <span className="mr-3 group-hover:animate-bounce">✨</span>
                Start Your Journey
                <span className="ml-3 group-hover:translate-x-1 transition-transform duration-300">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
