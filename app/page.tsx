import Link from "next/link";

export default function HomePage() {
  return (
    <main className="noise min-h-screen relative overflow-hidden flex items-center justify-center">
      {/* Ambient background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(230,120,30,0.08)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle,rgba(245,166,35,0.05)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[2px] bg-gradient-to-r from-transparent via-[rgba(230,120,30,0.3)] to-transparent" />
      </div>

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
        {/* Logo */}
        <div className="animate-fade-up mb-8">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#e6781e] to-[#f5a623] flex items-center justify-center shadow-lg shadow-[rgba(230,120,30,0.3)]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>
          </div>

          <h1 className="font-display text-6xl sm:text-7xl font-bold tracking-tight">
            <span className="text-white">TV</span>
            <span className="text-gradient">Addon</span>
          </h1>

          <div className="mt-4 h-[1px] w-24 mx-auto bg-gradient-to-r from-transparent via-[#e6781e] to-transparent" />
        </div>

        <p
          className="animate-fade-up text-lg text-[#8a8698] leading-relaxed max-w-md mx-auto font-body"
          style={{ animationDelay: "100ms" }}
        >
          Gestionnaire de vidéos pour l&apos;addon TV
          <br />
          <span className="text-[#b0aaba]">Garry&apos;s Mod</span>
        </p>

        <div
          className="animate-fade-up mt-6 inline-block"
          style={{ animationDelay: "150ms" }}
        >
          <code className="text-sm px-4 py-2 rounded-lg bg-[#16161f] border border-[rgba(255,255,255,0.06)] text-[#8a8698]">
            GET <span className="text-[#e6781e]">/api/videos</span>
          </code>
        </div>

        <div
          className="animate-fade-up mt-10 flex flex-col sm:flex-row gap-4 justify-center"
          style={{ animationDelay: "250ms" }}
        >
          <Link href="/admin" className="btn-primary font-display text-base px-8 py-3.5 inline-flex items-center gap-2">
            Panel Admin
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>

          <a
            href="/api/videos"
            target="_blank"
            rel="noopener noreferrer"
            className="font-display text-base px-8 py-3.5 rounded-[10px] border border-[rgba(255,255,255,0.08)] text-[#b0aaba] hover:text-white hover:border-[rgba(255,255,255,0.15)] transition-all duration-200 inline-flex items-center gap-2"
          >
            Voir l&apos;API
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
            </svg>
          </a>
        </div>

        {/* Bottom accent line */}
        <div
          className="animate-fade-in mt-20 flex items-center gap-4 justify-center text-xs text-[#4a4658]"
          style={{ animationDelay: "400ms" }}
        >
          <div className="h-[1px] w-12 bg-[#1e1e2a]" />
          <span className="font-display tracking-widest uppercase">Naruto RP</span>
          <div className="h-[1px] w-12 bg-[#1e1e2a]" />
        </div>
      </div>
    </main>
  );
}