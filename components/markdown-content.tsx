"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        img: ({ src, alt }) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={String(src)} alt={alt || ""} className="my-6 h-auto w-full rounded-xl border border-slate-200" />
        ),
        blockquote: ({ children }) => (
          <blockquote className="not-italic border-l-4 border-rose-500 bg-rose-50 px-5 py-3 text-slate-700">
            {children}
          </blockquote>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
