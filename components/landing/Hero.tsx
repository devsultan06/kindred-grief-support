"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-12 pb-20 pt-12 md:grid-cols-[1.08fr_0.92fr] md:pb-28 md:pt-20">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <p className="eyebrow">Companionship · Counselling · Care</p>
          <h1 className="display mt-5 text-[2.75rem] leading-[1.04] sm:text-6xl lg:text-[4.4rem]">
            A quieter place <br className="hidden sm:block" />
            to <em className="italic text-sage-500">talk things through.</em>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
            Kindred offers a gentle AI companion for everyday moments and real, qualified counsellors for the harder ones, including dedicated human support when you are grieving.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href="/register" size="lg">Create your free account <ArrowRight className="h-4 w-4" /></ButtonLink>
            <ButtonLink href="/how-it-works" variant="outline" size="lg">See how it works</ButtonLink>
          </div>
          <div className="mt-10 flex items-center gap-3 text-sm text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-sage-500" />
            Private by design. If you are grieving, you&apos;re always guided to a person, never a bot.
          </div>
        </motion.div>

        <motion.div className="relative" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2.25rem] bg-sand">
            <Image src="/images/hero-conversation.jpg" alt="A woman smiling during a relaxed one-to-one conversation" fill priority sizes="(min-width: 768px) 40vw, 90vw" className="object-cover object-[center_35%]" />
          </div>
          <div className="absolute -left-2 bottom-10 w-64 rounded-2xl border border-line bg-white/95 p-4 shadow-lift backdrop-blur sm:-left-10">
            <p className="font-inter text-[11px] font-semibold uppercase tracking-wider text-sage-500">Session confirmed</p>
            <p className="mt-1.5 text-sm font-medium text-ink">Chat with Daniel, Bereavement Counsellor</p>
            <p className="mt-0.5 text-xs text-ink-muted">Tomorrow · 10:00 am</p>
          </div>
          <div className="absolute -right-1 top-10 hidden rounded-2xl bg-forest-800 px-4 py-3 text-sm text-sage-100 shadow-lift sm:block">
            &ldquo;Take your time. I&apos;m listening.&rdquo;
          </div>
        </motion.div>
      </div>
    </section>
  );
}
