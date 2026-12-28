"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { motion, useInView } from "framer-motion";

interface BentoCardProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  title?: string;
  hasArrow?: boolean;
  backgroundImage?: string;
  layoutId?: string;
  dataId?: string;
  isVisible?: boolean;
  noPadding?: boolean;
  index?: number;
}

// BentoCard.tsx
const isTouchDevice = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

// BentoCard.tsx
const prefersReducedMotion = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isMobile = typeof window !== 'undefined'
  && window.matchMedia('(max-width: 1024px)').matches;

export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  className = "",
  onClick,
  title,
  hasArrow = false,
  backgroundImage,
  layoutId,
  dataId,
  isVisible = true,
  noPadding = false,
  index = 0,
}) => {
  const cardRef = React.useRef(null);
  const isInView = useInView(cardRef, { once: true, margin: "-80px" });

  const baseClasses = `relative overflow-hidden rounded-[28px] sm:rounded-[32px] text-left transition-[background-color,box-shadow,border-color,transform] duration-300 group select-none
      bg-card backdrop-blur-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_1px_2px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_8px_30px_rgba(0,0,0,0.3)] border border-transparent dark:border-white/5 hover:border-primary/10
      ${onClick ? "cursor-pointer hover:bg-card-hover hover:-translate-y-1" : ""}
  `;
  return (
    <motion.div
      ref={cardRef}
      layoutId={layoutId}
      data-bento-id={dataId}
      onClick={onClick}
      className={`${baseClasses} ${className}`}
      animate={{
        opacity: isVisible && isInView ? 1 : 0,
        y: isInView ? 0 : 24,
        scale: isInView ? 1 : 0.97,
      }}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileHover={onClick && !isTouchDevice ? {
        y: -6,
        scale: 1.02,
        transition: { type: "spring", stiffness: 400, damping: 25 },
      } : undefined}
      whileTap={
        onClick
          ? { scale: 0.98, transition: { type: "spring", stiffness: 500, damping: 30 } }
          : undefined
      }
      transition={isMobile ? {
        opacity: { duration: 0.3, ease: "easeOut" },
        y: { duration: 0.3, ease: "easeOut" },
        scale: { duration: 0.25, ease: "easeOut" },
      } : {
        opacity: { duration: 0.45, delay: index * 0.05, ease: "easeOut" },
        y: { duration: 0.45, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] },
        scale: { duration: 0.4, delay: index * 0.05, ease: "easeOut" },
        layout: { type: "spring", stiffness: 200, damping: 28, mass: 0.8 },
      }}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {backgroundImage && (
        <div
          className={`absolute inset-0 overflow-hidden pointer-events-none ${
            dataId === "photo" ? "pt-3 sm:pt-4" : ""
          }`}
        >
          <div className="relative w-full h-full">
            <Image
              src={backgroundImage}
              alt={
                dataId === "photo" ? "Portrait of Shreesha V Jain" : "Background image"
              }
              fill
              priority={dataId === "photo"}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 20vw"
              className={`${
                dataId === "photo"
                  ? "object-contain object-bottom origin-bottom"
                  : "object-cover object-[center_20%] sm:object-[center_22%] lg:object-[center_20%]"
              } transition-transform duration-500 ease-out group-hover:scale-105`}
            />
          </div>
        </div>
      )}

      <div
        className={`relative h-full flex flex-col z-10 w-full overflow-hidden ${noPadding ? "p-0" : "p-3.5 sm:p-5 md:p-5"
          }`}
      >
        {title && (
          <h3
            className={`text-[8px] sm:text-[0.55rem] font-bold tracking-[0.15em] sm:tracking-[0.2em] uppercase mb-auto mt-1.5 flex items-center gap-2 ${backgroundImage ? "text-white/70" : "text-muted"
              } ${noPadding
                ? "absolute top-4 left-4 sm:top-6 sm:left-6 md:top-7 md:left-7 z-20"
                : ""
              }`}
          >
            {title}
          </h3>
        )}

        {children}

        {hasArrow && (
          <div
            className={`absolute top-3 right-3 sm:top-5 sm:right-5 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ease-out group-hover:scale-110 group-hover:rotate-45 group-hover:shadow-lg active:scale-95 ${backgroundImage
              ? "bg-white/10 border-white/20 text-white hover:bg-white/15"
              : "bg-black/5 border-black/10 text-black/70 group-hover:bg-black/10 group-hover:border-black/20 group-hover:text-black dark:bg-white/10 dark:border-white/15 dark:text-white/70 dark:group-hover:bg-white/15 dark:group-hover:border-white/25 dark:group-hover:text-white"
              }`}
          >
            <ArrowUpRight
              size={14}
              className="sm:w-3.5 sm:h-3.5 transition-transform duration-300 group-hover:scale-110"
              strokeWidth={2.5}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};