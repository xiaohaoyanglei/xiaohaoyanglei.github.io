"use client";

import Bibtex from "./bibtex";
import Cite from "./cite";
import ConsoleGreeting from "./console-greeting";
import Contents from "./contents";
import {
  background,
  chapters,
  news,
  profile,
  publications,
  research,
  selfName,
  skies,
  tagLabels,
  titlePage,
  visibleNews,
  type NewsItem,
  type Publication,
} from "./content";
import CopyButton from "./copy-button";
import type { Locale, Text } from "./i18n";
import LocalClock from "./local-clock";
import { LocaleProvider, useLocale } from "./locale";
import PaperTeaser from "./paper-teaser";
import ProfileDock from "./profile-dock";
import ProfileLinks from "./profile-links";
import RunningHead from "./running-head";
import SampledPortrait from "./sampled-portrait";
import SkySwitch from "./sky-switch";
import VisitorMap from "./visitor-map";
import WorldModelToy from "./world-model-toy";

// The page is laid out like a paper: a calm title page (who, where, what, in
// a few lines), then numbered sections for anyone who wants the details. On
// wide screens the portrait and contact details dock into a margin card once
// the title page scrolls away (app/profile-dock.tsx). The same component draws
// both languages; all text comes from app/content.ts and app/strings.ts.

function NewTab() {
  const { s } = useLocale();
  return <span className="sr-only">{s.newTab}</span>;
}

function SectionHeading({ id }: { id: (typeof chapters)[number]["id"] }) {
  const { t } = useLocale();
  const chapter = chapters.find((item) => item.id === id);
  if (!chapter) return null;
  return (
    <h2 className="section-heading" id={`${id}-title`}>
      <span className="section-number">{chapter.number}</span>
      {t(chapter.label)}
    </h2>
  );
}

/** Text in which [@id] stands for a citation of the paper with that id. */
function Cited({ text }: { text: Text }) {
  const { t } = useLocale();
  return t(text)
    .split(/(\[@[\w-]+\])/)
    .map((part, index) => {
      const id = /^\[@([\w-]+)\]$/.exec(part)?.[1];
      return id ? <Cite key={index} id={id} /> : part;
    });
}

function Authors({ paper }: { paper: Publication }) {
  const { s } = useLocale();
  const { authors, equalContribution = [] } = paper;
  return authors.map((name, index) => {
    const separator =
      index < authors.length - 2 ? ", " : index === authors.length - 2 ? (authors.length > 2 ? ", and " : " and ") : "";
    return (
      <span key={name}>
        {name === selfName ? <strong className="self">{name}</strong> : name}
        {equalContribution.includes(name) ? <sup aria-label={s.publications.equalContribution}>*</sup> : null}
        {separator}
      </span>
    );
  });
}

function NewsList({ items }: { items: NewsItem[] }) {
  const { t } = useLocale();
  return (
    <ol className="news">
      {items.map((item, index) => {
        const external = item.link?.href.startsWith("http");
        return (
          <li key={index}>
            <span className="news-date">{t(item.date)}</span>
            <p>
              {t(item.text)}
              {item.signoff ? (
                <>
                  {" "}
                  <span className="news-signoff">{t(item.signoff)}</span>
                </>
              ) : null}
              {item.link ? (
                <>
                  {" "}
                  <a href={item.link.href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
                    {t(item.link.label)}
                    {external ? <NewTab /> : null}
                  </a>
                </>
              ) : null}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function BackgroundTable() {
  const { t, s } = useLocale();
  return (
    <figure className="figure table-figure">
      <figcaption>
        <span className="figure-label">{s.table.label}</span> {s.table.caption}
      </figcaption>
      <table className="booktabs">
        <thead>
          <tr>
            <th scope="col">{s.table.period}</th>
            <th scope="col">{s.table.title}</th>
            <th scope="col">{s.table.place}</th>
          </tr>
        </thead>
        {background.map((group) => (
          <tbody key={group.id}>
            <tr className="group-row">
              <th colSpan={3} scope="rowgroup">
                {t(group.label)}
              </th>
            </tr>
            {group.entries.map((entry, index) => (
              <tr key={index}>
                <td className="cell-period">{t(entry.when)}</td>
                <td className="cell-title">
                  {t(entry.title)}
                  {entry.note ? <span className="cell-note">{t(entry.note)}</span> : null}
                </td>
                <td className="cell-place">{t(entry.place)}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </figure>
  );
}

function Paper({ year }: { year: number }) {
  const { locale, t, s } = useLocale();
  const sky = skies[locale];
  const name = t(profile.name);
  const recentNews = news.slice(0, visibleNews);
  const earlierNews = news.slice(visibleNews);

  return (
    <>
      <a className="skip-link" href="#main-content">
        {s.skip}
      </a>
      <ConsoleGreeting email={profile.email} />
      <RunningHead chapters={chapters} name={name} sky={sky} />
      <Contents chapters={chapters} />
      <ProfileDock
        name={name}
        affiliation={t(titlePage.affiliations[0].name)}
        email={profile.email}
        portrait={profile.portrait}
      />
      {/* The bright edge of the language wipe (app/language-wipe.ts). */}
      <span className="language-edge" aria-hidden="true" />

      <main id="main-content" className="paper" tabIndex={-1}>
        <header className="title-page" id="about">
          <p className="stamp" aria-hidden="true">
            {profile.stamp}
          </p>
          <SkySwitch />
          <SampledPortrait src={profile.portrait} alt={t(profile.portraitAlt)} />
          <h1 className="title" id="title">
            {name}
            <sup aria-hidden="true">{titlePage.affiliations.map((item) => item.mark).join(",")}</sup>
          </h1>
          {name === profile.latinName ? null : (
            <p className="title-latin" lang="en">
              {profile.latinName}
            </p>
          )}
          <p className="affiliations">
            {titlePage.affiliations.map((item) => (
              <span key={item.mark}>
                <sup>{item.mark}</sup>
                {t(item.name)}
              </span>
            ))}
          </p>
          <p className="contact">
            <span className="contact-inner" data-dock-item="email">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <CopyButton text={profile.email} label={s.copy.email} />
            </span>
          </p>
          <ProfileLinks className="link-buttons" />

          <section className="abstract" aria-labelledby="abstract-title">
            <h2 id="abstract-title">{s.abstract}</h2>
            <p>{t(titlePage.abstract)}</p>
            <p className="index-terms">
              <em>{s.indexTerms}</em>
              {s.indexTermsDash}
              {titlePage.indexTerms[locale].join(s.indexTermsJoin)}
              {s.fullStop}
            </p>
          </section>
        </header>

        <section className="paper-section" id="news" aria-labelledby="news-title">
          <SectionHeading id="news" />
          <NewsList items={recentNews} />
          {earlierNews.length > 0 ? (
            <details className="news-earlier">
              <summary>{s.earlierNews(earlierNews.length)}</summary>
              <NewsList items={earlierNews} />
            </details>
          ) : null}
        </section>

        <section className="paper-section" id="publications" aria-labelledby="publications-title">
          <SectionHeading id="publications" />
          <p className="section-note">
            <sup>*</sup>
            {s.publications.noteBefore}
            <a href={profile.scholar} target="_blank" rel="noreferrer">
              {s.publications.scholar}
              <NewTab />
            </a>
            {s.fullStop}
          </p>
          <ol className="references">
            {publications.map((paper, index) => {
              const doi = paper.links.find((link) => link.label === "DOI");
              return (
                <li className="reference" id={`pub-${paper.id}`} key={paper.id}>
                  <span className="reference-number" aria-hidden="true">
                    [{index + 1}]
                  </span>
                  <PaperTeaser kind={paper.teaser} />
                  <div className="reference-body">
                    <h3 className="reference-title" lang="en">
                      {doi ? (
                        <a href={doi.href} target="_blank" rel="noreferrer">
                          {paper.title}
                          <NewTab />
                        </a>
                      ) : (
                        paper.title
                      )}
                    </h3>
                    <p className="reference-authors" lang="en">
                      <Authors paper={paper} />
                    </p>
                    <p className="reference-venue">
                      <span lang="en">
                        <em>{paper.venue}</em>, {paper.year}
                      </span>
                      {paper.tags.map((tag) => (
                        <span key={tag} className={`tag${tag === "oral" ? " is-oral" : ""}`}>
                          {t(tagLabels[tag])}
                        </span>
                      ))}
                    </p>
                    <p className="reference-summary">{t(paper.summary)}</p>
                    <div className="reference-links">
                      {paper.links.map((link) => (
                        <a key={link.label} className="small-button" href={link.href} target="_blank" rel="noreferrer">
                          {link.label}
                          <NewTab />
                        </a>
                      ))}
                      <Bibtex id={paper.id} entry={paper.bibtex} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="paper-section" id="research" aria-labelledby="research-title">
          <SectionHeading id="research" />
          {research.map((paragraph) => (
            <p key={paragraph.id}>
              <strong className="run-in">{t(paragraph.label)}</strong> <Cited text={paragraph.text} />
            </p>
          ))}
          <figure className="figure toy-figure">
            <WorldModelToy />
            <figcaption>
              <span className="figure-label">{s.toy.figureLabel}</span> {s.toy.caption}
            </figcaption>
          </figure>
        </section>

        <section className="paper-section" id="background" aria-labelledby="background-title">
          <SectionHeading id="background" />
          <BackgroundTable />
        </section>

        <section className="paper-section appendix" id="visitors" aria-labelledby="visitors-title">
          <SectionHeading id="visitors" />
          <p className="section-note">{s.visitorsNote}</p>
          <VisitorMap />
        </section>

        <footer className="acknowledgements">
          <p>
            <strong className="run-in">{s.thanks.label}</strong> {s.thanks.before(sky.city)}
            <LocalClock timeZone={sky.timeZone} />
            {s.thanks.after}
          </p>
          <p className="colophon">
            {s.colophon(year, name, t(profile.lastUpdated))}
            <a href={profile.repository} target="_blank" rel="noreferrer">
              {s.source}
              <NewTab />
            </a>
          </p>
        </footer>
      </main>
    </>
  );
}

/** `year` comes from the build, so the server and the reader agree on it. */
export default function Homepage({ locale, year }: { locale: Locale; year: number }) {
  return (
    <LocaleProvider initial={locale}>
      <Paper year={year} />
    </LocaleProvider>
  );
}
