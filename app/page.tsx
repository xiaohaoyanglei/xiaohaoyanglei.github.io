import Homepage from "./homepage";

// The English homepage, at /. The Chinese one is app/zh/page.tsx.
export default function Home() {
  return <Homepage locale="en" year={new Date().getFullYear()} />;
}
