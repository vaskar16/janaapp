"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language-provider";

export default function NotFound() {
  const { text } = useLanguage();

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-[#c55f36]">404</p>
      <h1 className="mt-3 text-3xl font-black text-slate-950">{text.notFoundTitle}</h1>
      <p className="mt-3 text-slate-600">{text.notFoundDescription}</p>
      <Link href="/" className="mt-6 inline-flex rounded-md bg-[#12345b] px-5 py-3 font-bold text-white hover:bg-[#0b2a4b]">
        {text.backToHome}
      </Link>
    </div>
  );
}
