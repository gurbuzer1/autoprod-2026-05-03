import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="bg-zinc-950 text-zinc-100">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-32 sm:py-48 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-800/40 via-zinc-950 to-zinc-950" />
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5 text-sm text-zinc-400">
            <span className="mr-2 h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Now in public beta
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Never re-explain your
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 to-zinc-400">
              codebase again.
            </span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-zinc-400 max-w-2xl mx-auto">
            ContextKit lets you define your project coding conventions once and serve them to
            AI coding agents — Copilot, Cursor, Claude, and more — via a single public REST
            endpoint. Keep every agent in sync with your team standards, automatically.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-zinc-900 shadow-sm hover:bg-zinc-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Get Started Free
            </Link>
            <Link
              href="#features"
              className="text-sm font-semibold leading-6 text-zinc-300 hover:text-white transition-colors"
            >
              See how it works <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="mt-4 text-xs text-zinc-600">No credit card required · Free tier available</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-24 lg:px-8 border-t border-zinc-800">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything your agents need to know
            </h2>
            <p className="mt-4 text-zinc-400 text-lg">
              One endpoint. All your conventions. Always up to date.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800">
                <svg className="h-5 w-5 text-zinc-300" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-zinc-100 mb-2">Context Capture</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Define your stack, file layout, naming conventions, and forbidden patterns in
                structured blocks. Organize by category so agents get exactly what they need.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800">
                <svg className="h-5 w-5 text-zinc-300" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-zinc-100 mb-2">Agent Injection</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                One public URL that returns your conventions as a formatted markdown block.
                Paste into any system prompt or use our API key for automated injection in
                your CI pipeline.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800">
                <svg className="h-5 w-5 text-zinc-300" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-zinc-100 mb-2">Diff Alerts</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Connect your GitHub repository and get notified when pull requests introduce
                code that violates your defined conventions. Catch drift before it merges.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof strip */}
      <section className="px-6 py-16 border-t border-zinc-800">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-zinc-500 text-sm uppercase tracking-widest mb-6">Works with every AI coding agent</p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-zinc-600 font-medium text-sm">
            {['GitHub Copilot', 'Cursor', 'Claude', 'Codeium', 'Tabnine', 'Continue'].map((tool) => (
              <span key={tool} className="hover:text-zinc-400 transition-colors">{tool}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 px-6 py-10 lg:px-8">
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-zinc-100">ContextKit</span>
            <span className="text-zinc-600 text-sm">— Serve your codebase to AI agents</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <Link href="/sign-in" className="hover:text-zinc-300 transition-colors">Sign In</Link>
            <Link href="/sign-up" className="hover:text-zinc-300 transition-colors">Sign Up</Link>
            <span>© {new Date().getFullYear()} ContextKit</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
