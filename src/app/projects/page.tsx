'use client';

import React, { useState, useEffect, memo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Github, ExternalLink, Lock, Award, Mail, Linkedin, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BentoCard } from '@/components/BentoCard';
import { projects, person, socials, type Project } from '@/data/siteConfig';

const ProjectVisual = memo(({ project }: { project: Project }) => {
  if (project.previewType === 'mobile') {
    return (
      <div className="relative w-full flex items-center justify-center py-2">
        {/* Soft ambient glow behind the phone */}
        <div className="pointer-events-none absolute w-56 h-80 rounded-full bg-white/20 blur-3xl opacity-20" />

        {/* iPhone 17 hardware frame */}
        <div className="relative w-[248px] md:w-[270px] mx-auto aspect-[402/874] rounded-[44px] p-[6px] bg-[#0a0a0a] border border-white/15 ring-1 ring-white/10 shadow-2xl transition-transform duration-500 ease-out md:group-hover:scale-105">
          {/* Left side hardware buttons (Action + Volume) */}
          <span className="pointer-events-none absolute -left-[3px] top-[96px] w-[2px] h-6 rounded-l-sm bg-white/20" />
          <span className="pointer-events-none absolute -left-[3px] top-[134px] w-[2px] h-11 rounded-l-sm bg-white/20" />
          <span className="pointer-events-none absolute -left-[3px] top-[186px] w-[2px] h-11 rounded-l-sm bg-white/20" />

          {/* Right side hardware button (Power) */}
          <span className="pointer-events-none absolute -right-[3px] top-[148px] w-[2px] h-14 rounded-r-sm bg-white/20" />

          {/* Inner screen */}
          <div className="relative w-full h-full rounded-[38px] overflow-hidden bg-black">
            {/* Dynamic Island */}
            <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-[76px] h-[22px] bg-black rounded-full ring-1 ring-white/10" />

            {/* App screenshot */}
            {project.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.image}
                alt={`${project.title} mobile preview`}
                className="w-full h-full object-cover object-top block"
              />
            )}

            {/* Faint glass sheen */}
            <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.07]" />

            {/* iOS home indicator */}
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-20 w-24 h-1 rounded-full bg-white/40" />
          </div>
        </div>
      </div>
    );
  }

  const displayUrl = project.link
    ? project.link.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : project.repo
      ? project.repo.replace(/^https?:\/\//, '')
      : 'preview';

  return (
    <div className="w-full h-full flex flex-col overflow-hidden rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0c0c0e] transition-transform duration-500 ease-out group-hover:scale-[1.02]">
      {/* Browser chrome */}
      <div className="h-8 px-3.5 flex items-center justify-between border-b border-[rgba(255,255,255,0.06)] bg-white/[0.02] shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-white/15" />
          <span className="w-2 h-2 rounded-full bg-white/10" />
          <span className="w-2 h-2 rounded-full bg-white/10" />
        </div>
        <span className="text-[10px] font-mono text-white/35 truncate max-w-[65%]">
          {displayUrl}
        </span>
        <div className="w-8" />
      </div>

      {/* Viewport */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-[#09090b]">
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
        {project.video ? (
          <video
            src={project.video}
            poster={project.poster}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="relative z-10 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : project.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image}
            alt={`${project.title} preview`}
            className="relative z-10 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="relative z-10 flex flex-col items-center gap-1.5 px-6 text-center">
            <span className="text-xs font-medium text-white/50 tracking-tight">
              {project.title}
            </span>
            <span className="text-[11px] text-white/25">
              Screenshot preview ready
            </span>
          </div>
        )}
      </div>
    </div>
  );
});
ProjectVisual.displayName = 'ProjectVisual';

const TimelineItem = memo(({ project, isLast, index }: { project: Project; isLast: boolean; index: number }) => {
  const hasLiveDemo = Boolean(project.link);
  const hasRepo = Boolean(project.repo);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2) }}
      className="relative pl-8 sm:pl-12 py-2 group"
    >
      {!isLast && (
        <div className="absolute left-2.75 sm:left-3.75 top-3 -bottom-7.5 w-px bg-text-muted/20 group-hover:bg-text-muted/50 transition-colors" />
      )}
      <div className="absolute left-0 sm:left-1 top-3 w-5.5 h-5.5 rounded-full border border-custom bg-page flex items-center justify-center z-10">
        <div className="w-1.5 h-1.5 rounded-full bg-text-muted group-hover:bg-text-main transition-colors duration-300" />
      </div>
      <div className="flex flex-col gap-5 mb-20 sm:mb-24">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-2xl sm:text-3xl font-bold text-main tracking-tight">{project.title}</h3>
          {project.badge && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-emerald-500/25 bg-emerald-500/10 text-emerald-400 tracking-wide whitespace-nowrap">
              <Award size={12} /> {project.badge}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-2 flex flex-col justify-start gap-4">
            <p className="text-sm sm:text-base text-text-muted leading-relaxed">{project.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map(tag => (
                <span
                  key={tag}
                  className="text-xs font-medium text-text-muted/85 px-2.5 py-0.5 rounded-full border border-white/10 bg-white/[0.03] whitespace-nowrap"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {hasLiveDemo && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-neutral-950 text-xs font-semibold hover:bg-neutral-200 transition-colors"
                >
                  <ExternalLink size={14} /> Live Demo
                </a>
              )}

              {hasRepo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  className={
                    hasLiveDemo
                      ? "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-medium text-text-muted hover:text-main hover:border-white/20 transition-colors"
                      : "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-neutral-950 text-xs font-semibold hover:bg-neutral-200 transition-colors"
                  }
                >
                  <Github size={14} /> Source Code
                </a>
              )}

              {!hasRepo && project.isPrivateRepo && (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-medium text-text-muted/70 cursor-default select-none">
                  <Lock size={13} /> Private Repo
                </span>
              )}
            </div>
          </div>
          <div className={project.previewType === 'mobile' ? "lg:col-span-3 w-full" : "lg:col-span-3 aspect-video w-full"}>
            <ProjectVisual project={project} />
          </div>
        </div>
      </div>
    </motion.div>
  );
});
TimelineItem.displayName = 'TimelineItem';

export default function ProjectsPage() {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const email = person.email; // ← from siteConfig

  useEffect(() => {
    document.body.style.overflow = "unset";
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="relative bg-page min-h-screen">
      <div className="max-w-4xl mx-auto px-6 pt-10 sm:pt-14 pb-20 sm:pb-24">
        <div className="mb-10 sm:mb-12 pl-8 sm:pl-12">
          <button
            onClick={() => router.back()}
            className="w-11 h-11 flex items-center justify-center rounded-[18px] bg-card border border-custom shadow-sm hover:-translate-y-0.5 transition-all group active:scale-95"
            aria-label="Go back"
          >
            <ArrowLeft size={18} className="text-main group-hover:-translate-x-0.5 transition-transform" />
          </button>
        </div>

        <header className="mb-16 sm:mb-20 pl-8 sm:pl-12">
          <h2 className="text-5xl sm:text-7xl font-black tracking-tighter text-main mb-5 leading-none">Projects</h2>
          <p className="text-lg text-text-muted max-w-2xl font-medium">
            A curated selection of projects showcasing my frontend and <span className="text-main font-semibold">full-stack work.</span>
          </p>
        </header>

        <div className="relative will-change-transform">
          {projects.map((project, i) => (
            <TimelineItem key={project.id} index={i} project={project} isLast={i === projects.length - 1} />
          ))}
        </div>

        <section className="mt-16 sm:mt-20 pl-8 sm:pl-12">
          <h3 className="text-4xl sm:text-6xl font-black text-main mb-10 sm:mb-12 tracking-tight">Let&apos;s Connect</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <BentoCard onClick={handleCopyEmail}>
              <div className="flex flex-col justify-between h-full p-2">
                <div className="w-10 h-10 rounded-xl bg-card border border-custom flex items-center justify-center text-main">
                  {copied ? <Check size={20} /> : <Mail size={20} />}
                </div>
                <div className="mt-4">
                  <h4 className="font-bold text-main">{copied ? 'Copied!' : 'Email Me'}</h4>
                  <p className="text-xs text-text-muted">{email}</p>
                </div>
              </div>
            </BentoCard>
            <BentoCard onClick={() => window.open(socials.linkedin, '_blank')}>
              <div className="flex flex-col justify-between h-full p-2">
                <div className="w-10 h-10 rounded-xl bg-card border border-custom flex items-center justify-center text-main">
                  <Linkedin size={20} />
                </div>
                <div className="mt-4">
                  <h4 className="font-bold text-main">LinkedIn</h4>
                  <p className="text-xs text-text-muted">Shreesha V Jain</p>
                </div>
              </div>
            </BentoCard>
          </div>
        </section>
      </div>
    </main>
  );
}