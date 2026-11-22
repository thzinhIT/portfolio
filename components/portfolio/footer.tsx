export function Footer() {
  return (
    <footer className="flex min-h-[78px] flex-wrap items-center justify-between gap-2 py-4">
      <a
        className="inline-flex items-center gap-2 text-sm font-extrabold"
        href="#top"
      >
        Vinh.Dev
      </a>
      <p className="order-3 w-full text-[11px] text-slate-500 sm:order-none sm:w-auto">
        © 2026 Vinh.Dev. All rights reserved.
      </p>
      <a className="text-[11px] text-slate-500 hover:text-blue-600" href="#top">
        Back to top ↑
      </a>
    </footer>
  );
}
