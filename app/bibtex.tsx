"use client";

import { useState } from "react";
import CopyButton from "./copy-button";
import { useLocale } from "./locale";

export default function Bibtex({ id, entry }: { id: string; entry: string }) {
  const { s } = useLocale();
  const [open, setOpen] = useState(false);
  const panelId = `bibtex-${id}`;
  return (
    <>
      <button
        type="button"
        className="small-button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        BibTeX
      </button>
      <div className="bibtex" id={panelId} hidden={!open}>
        <pre lang="en">
          <code>{entry}</code>
        </pre>
        <CopyButton text={entry} label={s.copy.bibtex} className="bibtex-copy" showText />
      </div>
    </>
  );
}
