import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PrintButton } from "@/components/document/PrintButton";
import { config, cv } from "@/lib/content";
import type { CV } from "@/lib/schema";

export const metadata: Metadata = {
  title: "CV",
  description: `Curriculum vitae for ${config.name}, ${config.title}.`,
  alternates: { canonical: "/cv" },
};

function Entry({ entry }: { entry: CV["experience"][number] }) {
  return (
    <li className="cv-entry">
      <div className="cv-entry-head">
        <div>
          <h3 className="cv-entry-title">{entry.title}</h3>
          <p className="cv-entry-org">
            {entry.organisation}
            {entry.location ? `, ${entry.location}` : ""}
          </p>
        </div>
        <span className="cv-dates">
          {entry.start} to {entry.end}
        </span>
      </div>
      {entry.description ? <p className="cv-entry-org">{entry.description}</p> : null}
      {entry.bullets && entry.bullets.length > 0 ? (
        <ul className="cv-bullets">
          {entry.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

/**
 * The plain printable CV.
 *
 * No operating system chrome, no dependency on scripting, and a print
 * stylesheet that produces something you would hand to an assessor.
 */
export default function CVPage() {
  if (!cv) notFound();

  return (
    <>
      <p className="doc-eyebrow">Curriculum vitae</p>
      <h1 className="doc-title">{cv.name}</h1>
      <p className="doc-standfirst">{cv.title}</p>
      <p className="print-hide" style={{ marginTop: 20 }}>
        <PrintButton />
      </p>

      <hr className="doc-rule" />

      <div className="cv-columns">
        <div>
          <section>
            <h2 className="doc-section-title">Profile</h2>
            <p className="prose">{cv.summary}</p>
          </section>

          <section>
            <h2 className="doc-section-title" style={{ marginTop: 36 }}>
              Experience
            </h2>
            <ol className="card-grid" style={{ display: "block", listStyle: "none", padding: 0, margin: 0 }}>
              {cv.experience.map((entry) => (
                <Entry key={`${entry.organisation}-${entry.title}-${entry.start}`} entry={entry} />
              ))}
            </ol>
          </section>

          <section>
            <h2 className="doc-section-title" style={{ marginTop: 36 }}>
              Education
            </h2>
            <ol className="card-grid" style={{ display: "block", listStyle: "none", padding: 0, margin: 0 }}>
              {cv.education.map((entry) => (
                <Entry key={`${entry.organisation}-${entry.title}-${entry.start}`} entry={entry} />
              ))}
            </ol>
          </section>
        </div>

        <aside>
          <div className="cv-aside-block">
            <h2 className="cv-aside-title">Contact</h2>
            <p className="cv-contact">
              {cv.location}
              <br />
              <a href={`mailto:${cv.email}`}>{cv.email}</a>
              {cv.website ? (
                <>
                  <br />
                  <a href={cv.website} rel="noopener noreferrer">
                    {cv.website.replace(/^https?:\/\//, "")}
                  </a>
                </>
              ) : null}
            </p>
          </div>

          <div className="cv-aside-block">
            <h2 className="cv-aside-title">Languages</h2>
            <p className="cv-contact">
              {cv.languages.map((language) => (
                <span key={language.name}>
                  {language.name}, {language.level}
                  <br />
                </span>
              ))}
            </p>
          </div>

          {cv.skills.map((group) => (
            <div className="cv-aside-block" key={group.group}>
              <h2 className="cv-aside-title">{group.group}</h2>
              <ul className="pill-list">
                {group.items.map((item) => (
                  <li className="pill" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
