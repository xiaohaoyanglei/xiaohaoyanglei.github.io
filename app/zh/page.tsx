import type { Metadata } from "next";
import { preload } from "react-dom";
import Homepage from "../homepage";
import { pageMetadata } from "../metadata";

// The Chinese homepage, at /zh/: a page of its own that can be opened, shared
// and indexed. Its text is in app/content.ts next to the English.

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("zh");
}

export default function ZhHome() {
  preload("/fonts/noto-serif-sc.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <>
      {/* The exported page already says zh-CN (scripts/build-pages.mjs); this covers the dev server. */}
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.lang="zh-CN"' }} />
      <Homepage locale="zh" year={new Date().getFullYear()} />
    </>
  );
}
