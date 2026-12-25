"use client";

import { useState } from "react";
import { Link2, MessageCircle, Share2 } from "lucide-react";
import { useLanguage } from "./language-provider";

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const { text } = useLanguage();

  const shareUrl = typeof window === "undefined" ? "" : window.location.href;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${title} ${shareUrl}`)}`;
  const facebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const twitter = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`;

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-2 rounded-md bg-[#1f7a52] px-3 text-sm font-bold text-white">
        <MessageCircle size={16} /> {text.whatsapp}
      </a>
      <a href={facebook} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-2 rounded-md bg-[#12345b] px-3 text-sm font-bold text-white">
        <Share2 size={16} /> {text.facebook}
      </a>
      <a href={twitter} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-2 rounded-md bg-slate-700 px-3 text-sm font-bold text-white">
        {text.xTwitter}
      </a>
      <button onClick={copyLink} className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-bold text-slate-700">
        <Link2 size={16} /> {copied ? text.copied : text.copyLink}
      </button>
    </div>
  );
}
