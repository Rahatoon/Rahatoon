import type { Metadata } from "next";

import { allCertificates, config } from "@/lib/content";
import type { Certificate } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Certificates",
  description: `Certificates and qualifications held by ${config.name}.`,
  alternates: { canonical: "/certificates" },
};

const CATEGORY_LABEL: Record<Certificate["category"], string> = {
  design: "Design",
  technical: "Technical",
  language: "Language",
  workshop: "Workshop",
  education: "Education",
  other: "Other",
};

const CATEGORY_ORDER: Certificate["category"][] = [
  "design",
  "technical",
  "language",
  "workshop",
  "education",
  "other",
];

function formatMonth(value: string): string {
  const [year, month] = value.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

/**
 * The standalone certificates route.
 *
 * The Certificates app (phase 6) adds filter chips, a sort toggle and
 * Preview. Here the same data is grouped and sorted newest first, so
 * the page needs no JavaScript to be complete.
 */
export default function Certificates() {
  const sorted = [...allCertificates].sort((a, b) =>
    b.issuedDate.localeCompare(a.issuedDate),
  );

  return (
    <>
      <p className="doc-eyebrow">Certificates</p>
      <h1 className="doc-title">Certificates and qualifications</h1>
      <p className="doc-standfirst">
        Sorted newest first. Where a credential can be verified, the link goes
        to the issuer.
      </p>

      {sorted.length === 0 ? (
        <p className="empty-state">No certificates added yet.</p>
      ) : (
        CATEGORY_ORDER.map((category) => {
          const inCategory = sorted.filter((c) => c.category === category);
          if (inCategory.length === 0) return null;

          return (
            <section key={category}>
              <hr className="doc-rule" />
              <h2 className="doc-section-title" id={category}>
                {CATEGORY_LABEL[category]}
              </h2>
              <ul className="card-grid">
                {inCategory.map((certificate) => (
                  <li key={certificate.id} className="cert">
                    <h3 className="cert-title">{certificate.title}</h3>
                    <p className="cert-issuer">{certificate.issuer}</p>
                    <p className="cert-dates">
                      <time dateTime={certificate.issuedDate}>
                        {formatMonth(certificate.issuedDate)}
                      </time>
                      {certificate.expiryDate ? (
                        <>
                          {" to "}
                          <time dateTime={certificate.expiryDate}>
                            {formatMonth(certificate.expiryDate)}
                          </time>
                        </>
                      ) : null}
                    </p>
                    {certificate.description ? (
                      <p className="cert-desc">{certificate.description}</p>
                    ) : null}
                    {certificate.credentialId ? (
                      <p className="cert-dates">
                        Credential {certificate.credentialId}
                      </p>
                    ) : null}
                    {certificate.verifyUrl || certificate.file ? (
                      <p className="cert-actions">
                        {certificate.verifyUrl ? (
                          <a
                            href={certificate.verifyUrl}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            Verify
                          </a>
                        ) : null}
                        {certificate.file ? (
                          <a href={certificate.file} rel="noopener noreferrer" target="_blank">
                            View certificate
                          </a>
                        ) : null}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </>
  );
}
