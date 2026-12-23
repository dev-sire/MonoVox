import Image from "next/image";

// Bar heights (%) for the static waveform
const bars = [18, 34, 62, 44, 80, 100, 72, 40, 56, 90, 66, 30, 48, 76, 52, 28, 16];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-[#0e1a3a] p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <Image src="/logo.svg" alt="" width={28} height={28} />
          <span className="text-lg font-semibold tracking-tighter">MonoVox</span>
        </div>

        <div aria-hidden className="flex h-40 items-center gap-2">
          {bars.map((height, i) => (
            <span
              key={i}
              className="w-2 rounded-full bg-linear-to-b from-[#38a3e8] to-[#2850c8]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>

        <div className="max-w-md space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight">Your Voice, Infinite Possibilities</h1>
          <p className="text-white/70">Text to speech and voice cloning in one place.</p>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center gap-8 px-4 py-10">
        <div className="flex items-center gap-2 lg:hidden">
          <Image src="/logo.svg" alt="" width={28} height={28} />
          <span className="text-lg font-semibold tracking-tighter">MonoVox</span>
        </div>
        {children}
      </main>
    </div>
  );
}
