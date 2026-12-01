import type { Metadata } from "next";
import { headers } from "next/headers";
import { pageMeta } from "./content";
import { locales, type Locale } from "./i18n";

async function siteOrigin(): Promise<string> {
  // GitHub Pages has no request-time server. Keep Sites request metadata while
  // providing a stable canonical origin for its independent static export.
  let origin = process.env.SITE_URL ?? "https://xiaohaoyanglei.github.io";
  if (process.env.GITHUB_PAGES !== "true") {
    const headerStore = await headers();
    const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
    const protocol = headerStore.get("x-forwarded-proto") ?? (host?.includes("localhost") ? "http" : "https");
    origin = host ? `${protocol}://${host}` : "http://localhost:3000";
  }
  return origin.replace(/\/$/, "");
}

export async function pageMetadata(locale: Locale): Promise<Metadata> {
  const origin = await siteOrigin();
  const { title, description, siteName, keywords } = pageMeta[locale];
  const url = `${origin}${locales[locale].path}`;
  const image = `${origin}/og.png`;
  return {
    title,
    description,
    authors: [{ name: "Xiaohaoyang Lei" }],
    keywords,
    alternates: {
      canonical: url,
      languages: {
        en: `${origin}${locales.en.path}`,
        "zh-CN": `${origin}${locales.zh.path}`,
        "x-default": `${origin}${locales.en.path}`,
      },
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName,
      locale: locale === "zh" ? "zh_CN" : "en_AU",
      images: [{ url: image, width: 1200, height: 630, alt: "Xiaohaoyang Lei academic homepage" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
