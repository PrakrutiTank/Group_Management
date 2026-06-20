import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Share2, Users, FileText, CheckSquare, MessageSquare, PhoneCall, LogIn, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-950/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-950/20 blur-[130px] pointer-events-none"></div>

      {/* Header/Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5 relative z-10">
        <div className="flex items-center space-x-2">
          <div className="bg-gradient-to-tr from-brand-600 to-indigo-500 p-2 rounded-xl shadow-lg shadow-brand-500/20">
            <Users className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            GroupHub
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <Link
            to="/auth"
            className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/auth?tab=signup"
            className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-brand-600/25 transition-all hover:scale-105 duration-200"
          >
            Create Account
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 pt-16 pb-20 relative z-10 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center space-x-2 bg-brand-950/40 border border-brand-500/10 px-4 py-1.5 rounded-full mb-8 backdrop-blur-md">
          <Shield className="w-4 h-4 text-brand-400" />
          <span className="text-xs text-brand-300 font-medium tracking-wide">Secure, Invitation-Only Hubs</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight max-w-4xl bg-gradient-to-b from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
          Private spaces for your groups to collaborate
        </h1>

        <p className="mt-6 text-lg md:text-xl text-gray-400 max-w-2xl font-light">
          Share files, track tasks, manage contacts, and chat in real-time. Whether it's household chores, trip itineraries, or school project files.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/auth?tab=signup"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-600/30 transition-all hover:scale-105 duration-200 flex items-center justify-center space-x-2 group"
          >
            <span>Create a Group</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/auth"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center justify-center space-x-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Join Existing Group</span>
          </Link>
        </div>

        {/* Use Cases Grid */}
        <div className="mt-28 w-full">
          <h2 className="text-2xl md:text-3xl font-bold mb-12 text-white">Ideal for multiple collaboration scenarios</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-panel p-8 rounded-2xl text-left border border-white/5">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6">
                <Users className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Household Management</h3>
              <p className="text-gray-400 font-light text-sm leading-relaxed">
                Keep the family organized. Store emergency numbers, shared lease agreements, monthly utility bills, and allocate household chores among members.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl text-left border border-white/5">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
                <FileText className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Group Projects</h3>
              <p className="text-gray-400 font-light text-sm leading-relaxed">
                Work seamlessly with colleagues or school partners. Distribute action items, enforce due dates, post team announcements, and store code or write-up drafts.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl text-left border border-white/5">
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-6">
                <Share2 className="w-6 h-6 text-brand-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Trip Planning</h3>
              <p className="text-gray-400 font-light text-sm leading-relaxed">
                Organize vacations with friends. Share hotel vouchers, track flight details, divide itinerary items, and build a unified travel contact sheet.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-28 w-full text-left">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Core Collaboration Suite</h2>
            <p className="text-gray-400 font-light">
              Every group comes equipped with isolated sub-spaces to organize assets securely.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-white/5">
              <MessageSquare className="w-8 h-8 text-brand-400 mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">Real-time Chat</h4>
              <p className="text-gray-400 text-xs font-light leading-relaxed">Instant secure chat logs with group members. Powered by WebSockets for zero latency.</p>
            </div>
            <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-white/5">
              <FileText className="w-8 h-8 text-indigo-400 mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">Document Filing</h4>
              <p className="text-gray-400 text-xs font-light leading-relaxed">Upload and categorize documents, images, and expense receipts. Privately guarded from outside users.</p>
            </div>
            <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-white/5">
              <CheckSquare className="w-8 h-8 text-emerald-400 mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">Task Board</h4>
              <p className="text-gray-400 text-xs font-light leading-relaxed">Visual Kanban column boards to assign specific items to members and map deadlines.</p>
            </div>
            <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-white/5">
              <PhoneCall className="w-8 h-8 text-blue-400 mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">Contacts Rolodex</h4>
              <p className="text-gray-400 text-xs font-light leading-relaxed">Save emergency contact cards, phone lines, emails, and notes with quick copy-to-clipboard functionality.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-8 mt-20 border-t border-white/5 text-center text-sm text-gray-500 relative z-10 bg-[#06080e]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} GroupHub Collaboration Platform. All rights reserved.</span>
          <div className="flex items-center space-x-6">
            <span className="hover:text-gray-400 cursor-pointer">Security Policy</span>
            <span className="hover:text-gray-400 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
