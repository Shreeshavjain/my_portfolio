"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Github, Linkedin, Instagram, Send, ArrowUpRight, FileText, Download, Copy, Check } from 'lucide-react';
import { person, socials, resume } from '@/data/siteConfig';

export const ConnectionHub = ({ onClose, layoutId }: { onClose: () => void; layoutId?: string }) => {
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setInterval(() =>
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
      60000
    );
    return () => clearInterval(timer);
  }, []);

  const copyEmail = () => {
    navigator.clipboard.writeText(person.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* BACKDROP */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-100 bg-black/20 dark:bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-110 flex items-center justify-center p-4 pointer-events-none">
        {/* HUB WINDOW */}
        <motion.div
          layoutId={layoutId}
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            opacity: { duration: 0.2 },
          }}
          className="relative w-full max-w-lg bg-card backdrop-blur-2xl border border-custom dark:border-white/5 rounded-4xl shadow-2xl pointer-events-auto flex flex-col overflow-hidden"
        >
          {/* HEADER */}
          <div className="p-7 pb-6 flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[0.65rem] font-bold tracking-[0.2em] text-muted uppercase">Sync_Active</span>
              </div>
              <p className="text-[0.55rem] text-muted opacity-50 font-bold uppercase tracking-widest">
                {time} • {person.location.split(',')[0].toUpperCase()} • {person.year}
              </p>
            </div>

            <motion.button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-card-hover border border-custom flex items-center justify-center transition-all active:scale-90"
              whileHover={{ backgroundColor: "var(--text-main)", color: "var(--bg-page)" }}
              style={{ color: "var(--text-muted)" }}
            >
              <X size={18} color="currentColor" />
            </motion.button>
          </div>

          {/* BENTO GRID */}
          <div className="p-5 pt-0 pb-8 grid grid-cols-4 gap-3">

            {/* CV CARD */}
            <div className="col-span-3 row-span-2 group relative overflow-hidden rounded-3xl bg-text-main text-page p-6 flex flex-col justify-between transition-transform duration-200 [@media(hover:hover)]:hover:scale-[1.01] active:scale-[0.98]">
              <a
                href={resume.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View Resume"
                className="absolute inset-0 z-0"
              />
              <div className="flex justify-between items-start pointer-events-none relative z-10">
                <div className="w-10 h-10 rounded-xl bg-page/20 flex items-center justify-center">
                  <FileText size={20} strokeWidth={1.5} />
                </div>
              </div>
              <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 flex items-center gap-2">
                <a
                  href={resume.url}
                  download={resume.downloadFilename}
                  aria-label="Download Resume"
                  title="Download Resume"
                  className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ease-out hover:scale-110 hover:shadow-lg active:scale-95 bg-white/15 border-white/25 text-white/80 hover:bg-white/25 hover:text-white dark:bg-black/10 dark:border-black/15 dark:text-black/70 dark:hover:bg-black/15 dark:hover:text-black"
                >
                  <Download size={14} className="sm:w-4 sm:h-4" strokeWidth={2.5} />
                </a>
                <div className="pointer-events-none w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ease-out group-hover:scale-110 group-hover:rotate-45 group-hover:shadow-lg active:scale-95 bg-white/15 border-white/25 text-white/80 group-hover:bg-white/25 group-hover:text-white dark:bg-black/10 dark:border-black/15 dark:text-black/70 dark:group-hover:bg-black/15 dark:group-hover:text-black">
                  <ArrowUpRight size={14} className="sm:w-4 sm:h-4 transition-transform duration-300 group-hover:scale-110" strokeWidth={2.5} />
                </div>
              </div>
              <div className="pointer-events-none relative z-10">
                <h3 className="text-xl font-bold uppercase italic tracking-tighter leading-none">View Resume</h3>
                <p className="text-[0.65rem] opacity-60 uppercase tracking-widest mt-3 font-bold">PDF • {person.year} Edition</p>
              </div>
            </div>

            {/* GITHUB */}
            <a
              href={socials.github}
              target="_blank"
              className="col-span-1 row-span-1 group rounded-3xl bg-card-hover border border-custom flex items-center justify-center transition-colors duration-200 [@media(hover:hover)]:hover:bg-(--text-main)"
            >
              <Github size={22} className="text-muted [@media(hover:hover)]:group-hover:text-(--text-inverse) transition-colors" />
            </a>

            {/* LINKEDIN */}
            <a
              href={socials.linkedin}
              target="_blank"
              className="col-span-1 row-span-1 group rounded-3xl bg-card-hover border border-custom flex items-center justify-center transition-colors duration-200 [@media(hover:hover)]:hover:bg-[#0077b5]"
            >
              <Linkedin size={22} className="text-muted [@media(hover:hover)]:group-hover:text-white transition-colors" />
            </a>

            {/* INSTAGRAM */}
            <a
              href={socials.instagram}
              target="_blank"
              className="col-span-1 col-start-4 row-start-3 row-span-1 h-[calc(100%-12px)] self-start group rounded-3xl bg-card-hover border border-custom flex items-center justify-center transition-colors duration-200 [@media(hover:hover)]:hover:bg-[linear-gradient(135deg,#f58529,#dd2a7b_50%,#8134af)]"
            >
              <Instagram size={22} className="text-muted [@media(hover:hover)]:group-hover:text-white transition-colors" />
            </a>

            {/* EMAIL */}
            <div className="col-span-3 row-start-3 row-span-1 group flex flex-col justify-center gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-0 sm:p-2 sm:pl-6 rounded-3xl bg-card border border-custom [@media(hover:hover)]:hover:border-emerald-500/30 transition-all shadow-sm min-w-0">
              <div className="flex items-center justify-between gap-2 w-full sm:w-auto sm:flex-1 min-w-0">
                <a href={`mailto:${person.email}`} className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                  <Send size={18} className="text-emerald-500 shrink-0" strokeWidth={2} />
                  <div className="flex flex-col min-w-0">
                    <span className="text-main font-bold text-xs uppercase tracking-tight italic leading-none">Drop Inquiry</span>
                    <span className="hidden sm:block text-muted text-[0.65rem] font-bold uppercase truncate mt-1 opacity-70">{person.email}</span>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                  className="sm:hidden w-8 h-8 rounded-xl bg-card-hover border border-custom flex items-center justify-center text-muted hover:text-main transition-all active:scale-90 shrink-0"
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                </button>
              </div>
              <a
                href={`mailto:${person.email}`}
                className="sm:hidden block w-full text-muted text-[0.65rem] font-bold uppercase truncate opacity-70"
              >
                {person.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="hidden sm:flex w-14 h-14 rounded-[20px] bg-card-hover border border-custom items-center justify-center text-muted hover:text-main transition-all active:scale-90 shrink-0"
              >
                {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={16} />}
              </button>
            </div>

          </div>
        </motion.div>
      </div>
    </>
  );
};