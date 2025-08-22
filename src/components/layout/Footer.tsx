export function Footer() {
  return (
    <footer className="mt-auto border-t bg-gradient-to-r from-sky-50 to-blue-50 dark:from-slate-900/60 dark:to-slate-900/40">
      <div className="container mx-auto py-3 md:py-4 flex flex-col md:flex-row items-center justify-between gap-2 md:gap-3">
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 text-center md:text-left">
          © {new Date().getFullYear()} AVISHKAR Center of Innovation & Incubation — GD Goenka University
        </p>
        <div className="flex items-center gap-2 md:gap-3">
          <img src="/av_logo.svg" alt="AVISHKAR" className="h-24 w-48 rounded bg-white/90 p-0.25 object-contain" />
          <img src="/GDGU_New.bmp" alt="GD Goenka University" className="h-5 w-auto rounded bg-white/90 p-0.5 object-contain" />
        </div>
      </div>
    </footer>
  );
}

