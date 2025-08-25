import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loginSuccess, setLoginSuccess] = useState<boolean>(false);

  useEffect(() => {
    const state = location.state as { loginSuccess?: boolean } | null;
    if (state?.loginSuccess) {
      setLoginSuccess(true);
      // Clear the state so refresh/back doesn't re-show the banner
      navigate(location.pathname, { replace: true, state: {} });
      // Auto-hide after a moment
      const t = setTimeout(() => setLoginSuccess(false), 2500);
      return () => clearTimeout(t);
    }
  }, [location, navigate]);

  return (
    <div className="relative overflow-hidden">
      {loginSuccess && (
        <div className="container mx-auto mt-4">
          <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            Logged in successfully!
          </div>
        </div>
      )}
      <section className="container mx-auto py-16 md:py-24 flex flex-col-reverse md:flex-row items-center gap-10">
        <div className="flex-1">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Join the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-500">AVISHKAR</span> Community
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300 max-w-prose">
            Register for the AVISHKAR Center of Innovation & Incubation at GD Goenka University.
            Learn, build, and innovate with peers in a vibrant ecosystem.
          </p>
          <div className="mt-8 flex gap-3">
            <a href="/register" className="inline-flex items-center px-5 py-2.5 rounded-md bg-blue-600 text-white font-semibold shadow hover:bg-blue-700 transition-colors">
              Get Started
            </a>
            <a href="/login" className="inline-flex items-center px-5 py-2.5 rounded-md bg-white text-blue-700 font-semibold shadow border border-blue-100 hover:bg-sky-50 transition-colors">
              Login
            </a>
          </div>
          <div className="mt-6 flex items-center gap-2 md:gap-3 text-slate-500 dark:text-slate-300">
            <img src="/av_logo.svg" alt="AVISHKAR" className="h-48 w-72 rounded bg-white/90 p-0.5 object-contain" />
            <span className="text-sm">In collaboration with</span>
            <img src="/GDGU_New.bmp" alt="GD Goenka University" className="h-5 w-auto rounded bg-white/90 p-0.5 object-contain" />
          </div>
        </div>
        <div className="flex-1">
          <div className="relative rounded-2xl p-1 bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 shadow-lg">
            <div className="rounded-2xl p-10 bg-white dark:bg-slate-900">
              <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">
                Innovate. Incubate. Inspire.
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Be part of student-led projects, mentorship, and startup journeys.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
