"use client";

import { CONFIDENCE_LABELS, type Confidence } from "@flashdeck/srs";

export function RatingStrip(props: {
  gaps: string[];
  showGaps: boolean;
  onRate: (confidence: Confidence) => void;
}) {
  return (
    <fieldset className="grid grid-cols-5 gap-2 border-0 p-0">
      <legend className="sr-only">How sure were you?</legend>
      {CONFIDENCE_LABELS.map((label, index) => {
        const confidence = (index + 1) as Confidence;
        const gap = props.gaps[index] ?? "";
        const name = `Confidence ${confidence} of 5, ${label.toLowerCase()}${props.showGaps && gap ? `, next review ${gap}` : ""}`;
        return (
          <button
            key={label}
            type="button"
            data-testid={`confidence-${confidence}`}
            className="min-h-12 border border-ink bg-card px-1 py-2 text-base"
            aria-label={name}
            onClick={() => props.onRate(confidence)}
          >
            <span className="block">{confidence}</span>
            <span className="block">{label}</span>
            {props.showGaps && gap ? (
              <span className="block text-muted">{gap}</span>
            ) : null}
          </button>
        );
      })}
    </fieldset>
  );
}
