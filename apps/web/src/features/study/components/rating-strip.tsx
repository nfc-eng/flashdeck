"use client";

import { CONFIDENCE_LABELS, type Confidence } from "@flashdeck/srs";

const fills = ["bg-conf-1", "bg-conf-2", "bg-conf-3", "bg-conf-4", "bg-conf-5"];

function fill(index: number): string {
  return fills[index] ?? "";
}

export function RatingStrip(props: {
  gaps: string[];
  showGaps: boolean;
  onRate: (confidence: Confidence) => void;
}) {
  return (
    <div className="rating-keys -mx-4 grid grid-cols-5 divide-x-2 divide-ink border-y-2 border-ink">
      {CONFIDENCE_LABELS.map((label, index) => {
        const confidence = (index + 1) as Confidence;
        const gap = props.gaps[index] ?? "";
        return (
          <button
            key={label}
            type="button"
            data-testid={`confidence-${confidence}`}
            className={`conf-key min-h-12 px-1.5 py-2 text-base text-on-conf ${fill(index)}`}
            onClick={() => props.onRate(confidence)}
          >
            <span className="block font-mono">{confidence}</span>
            <span className="narrow block">{label}</span>
            {props.showGaps && gap ? (
              <span className="sr-only">{`, next review in ${gap}`}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
