import React from 'react';
import { Footer } from './Footer';
import { HighlightToolbar } from './HighlightToolbar';
import { Navbar } from './Navbar';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Subtle 3px top civic architectural rule */}
      <div className="grid h-1 w-full grid-cols-3" aria-hidden="true">
        <div className="bg-[var(--accent-blue)]" />
        <div className="bg-[var(--accent-gold)]" />
        <div className="bg-[var(--accent-red)]" />
      </div>
      <Navbar />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {children}
      </main>
      <HighlightToolbar />
      <Footer />
    </div>
  );
}
