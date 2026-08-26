import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Files, MessageSquare, Zap } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-indigo-500/30 selection:text-white">
      {/* Navbar */}
      <header className="h-20 border-b border-zinc-900 px-6 max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-indigo-400 animate-pulse" />
          <span className="text-xl font-black tracking-wider uppercase text-zinc-100">Orbit</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-semibold text-zinc-400 hover:text-zinc-100 transition-colors">
            Sign In
          </Link>
          <Link
            to="/register"
            className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-100 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-md"
          >
            Sign Up
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col items-center justify-center text-center px-6 max-w-5xl mx-auto w-full pt-16 pb-20">
        {/* Glow backdrop */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 h-[350px] w-[600px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-xs font-semibold mb-6 animate-fade-in">
          <Sparkles className="h-3 w-3" />
          <span>Real-time Workspace Collaboration</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-none mb-6">
          The real-time workspace <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-indigo-500 to-indigo-300">
            for modern teams.
          </span>
        </h1>

        <p className="text-zinc-400 text-base md:text-xl max-w-2xl leading-relaxed mb-10">
          Orbit brings documents, real-time collaboration, team messaging, and online status into one sleek, unified SaaS dashboard. Stop jumping between tools.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            to="/register"
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl text-sm font-bold transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 border border-indigo-500/30"
          >
            <span>Get Started For Free</span>
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700 px-8 py-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2"
          >
            <span>Sign In to Your Workspace</span>
          </Link>
        </div>

        {/* Floating Mock Workspace Feature Preview */}
        <div className="mt-20 border border-zinc-800 rounded-2xl bg-zinc-950 p-3 shadow-2xl relative max-w-4xl w-full mx-auto shadow-indigo-500/5">
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
          <div className="bg-zinc-900/40 rounded-xl border border-zinc-900 p-4 md:p-6 text-left">
            <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase">
                orbit-workspace-client-live
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <h3 className="text-lg font-bold text-zinc-100">✨ Launching Orbit Collaborative Space</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Orbit provides native real-time page-level synchronizations so you can type and view edits instantly with members of your team. Active user indicators display when peers are typing.
                </p>
                <div className="p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-semibold text-zinc-300">Farook is editing the document...</span>
                  </div>
                  <span className="text-[10px] bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full text-zinc-400">
                    3 users online
                  </span>
                </div>
              </div>
              <div className="bg-zinc-950/80 border border-zinc-850 p-4 rounded-xl flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Team Channel</h4>
                  <div className="space-y-2.5">
                    <div className="text-[11px] leading-relaxed">
                      <span className="font-bold text-indigo-400 block">George:</span> Let's finalize the roadmap doc!
                    </div>
                    <div className="text-[11px] leading-relaxed">
                      <span className="font-bold text-amber-500 block">Sophia:</span> Finished! Just favorited it.
                    </div>
                  </div>
                </div>
                <div className="border-t border-zinc-900 pt-3 mt-3 flex items-center justify-between text-[10px] text-indigo-400 font-bold">
                  <span>Socket.IO active</span>
                  <span>100% synced</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="bg-zinc-900/10 border-t border-zinc-900 py-20 px-6">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-zinc-950 border border-zinc-850 rounded-xl hover:border-zinc-800 transition-colors">
            <div className="h-10 w-10 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center mb-4">
              <Files className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-zinc-100 mb-2">Rich Text Editing</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Powered by TipTap rich text engine. Format with bold, italic, checklists, and headings. Sync everything inside document history logs.
            </p>
          </div>

          <div className="p-6 bg-zinc-950 border border-zinc-850 rounded-xl hover:border-zinc-800 transition-colors">
            <div className="h-10 w-10 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center mb-4">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-zinc-100 mb-2">Workspace Team Chat</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Instantly coordinate next moves inside team channel rooms built on low-latency WebSockets. Follow with detailed activity notifications.
            </p>
          </div>

          <div className="p-6 bg-zinc-950 border border-zinc-850 rounded-xl hover:border-zinc-800 transition-colors">
            <div className="h-10 w-10 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center mb-4">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-zinc-100 mb-2">Instant Workspace Swapping</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Organize multiple clients, features, or organizational groups. Swap workspaces dynamically without losing current edits or state.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950/80 py-8 px-6 text-center text-xs text-zinc-500">
        <p>© {new Date().getFullYear()} Orbit Workspace. Portfolio-quality MVP built for academic evaluation & hackathons.</p>
      </footer>
    </div>
  );
};
