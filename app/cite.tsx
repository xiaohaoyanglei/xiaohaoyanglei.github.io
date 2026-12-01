import { publications } from "./content";

// An in-text citation like "[2]". Hover or keyboard focus shows the reference,
// the way citation previews work in modern paper readers; clicking jumps to it.
// The number follows the order of the publications in app/content.ts.

/** Slides the preview sideways when the citation is near the edge of the screen. */
function keepOnScreen({ currentTarget: cite }: { currentTarget: HTMLElement }) {
  const preview = cite.querySelector<HTMLElement>(".cite-pop");
  if (!preview) return;
  const { left, width } = cite.getBoundingClientRect();
  const centre = left + width / 2;
  const half = preview.offsetWidth / 2 + 12;
  const nearest = Math.min(Math.max(centre, half), document.documentElement.clientWidth - half);
  preview.style.setProperty("--shift", `${(nearest - centre).toFixed(1)}px`);
}

export default function Cite({ id }: { id: string }) {
  const index = publications.findIndex((paper) => paper.id === id);
  if (index < 0) throw new Error(`No publication with id "${id}"`);
  const paper = publications[index];
  const tipId = `cite-${id}`;
  return (
    <span className="cite" onPointerEnter={keepOnScreen} onFocus={keepOnScreen}>
      <a href={`#pub-${id}`} aria-describedby={tipId}>
        [{index + 1}]
      </a>
      <span className="cite-pop" role="tooltip" id={tipId} lang="en">
        <span className="cite-pop-title">{paper.title}</span>
        <span className="cite-pop-venue">{paper.venueShort}</span>
      </span>
    </span>
  );
}
