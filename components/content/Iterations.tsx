import Image from "next/image";

import { imageSize } from "@/lib/media";
import type { Iteration } from "@/lib/schema";

const OUTCOME_LABEL: Record<Iteration["outcome"], string> = {
  kept: "Kept",
  abandoned: "Abandoned",
  rebuilt: "Rebuilt",
};

function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  const parsed = new Date(
    Number(year),
    Number(month ?? "1") - 1,
    Number(day ?? "1"),
  );
  return parsed.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    ...(day ? { day: "numeric" } : {}),
  });
}

async function Card({ iteration }: { iteration: Iteration }) {
  const size = iteration.image
    ? await imageSize(iteration.image, "landscape")
    : undefined;

  return (
    <li className="iteration">
      {iteration.image && size ? (
        <Image
          src={iteration.image}
          alt={`${iteration.label}, ${OUTCOME_LABEL[iteration.outcome].toLowerCase()}`}
          width={size.width}
          height={size.height}
          sizes="(max-width: 640px) 100vw, 320px"
        />
      ) : null}
      <div className="iteration-body">
        <div className="iteration-head">
          <span className="iteration-label">{iteration.label}</span>
          <time className="iteration-date" dateTime={iteration.date}>
            {formatDate(iteration.date)}
          </time>
        </div>
        <p className="iteration-note">{iteration.note}</p>
        <span className={`tag tag-${iteration.outcome}`}>
          {OUTCOME_LABEL[iteration.outcome]}
        </span>
      </div>
    </li>
  );
}

/**
 * The iteration history, rendered flat.
 *
 * Time Machine (phase 7) shows the same data receding in perspective.
 * This is the version that survives a printer and a screen reader.
 */
export function Iterations({ iterations }: { iterations: Iteration[] }) {
  if (iterations.length === 0) return null;

  return (
    <ol className="iteration-list">
      {iterations.map((iteration) => (
        <Card key={`${iteration.label}-${iteration.date}`} iteration={iteration} />
      ))}
    </ol>
  );
}
