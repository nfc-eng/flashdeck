"use client";

import { CONFIDENCE_LABELS, type Confidence } from "@flashdeck/srs";

import { confidenceName, type Gap } from "../lib/present/screen";
import { UndoRow } from "./undo-row";

const fills = ["bg-conf-1", "bg-conf-2", "bg-conf-3", "bg-conf-4", "bg-conf-5"];

export function RatingStrip(props: {
  gaps: readonly Gap[];
  canUndo: boolean;
  onUndo: () => void;
  onRate: (confidence: Confidence) => void;
}) {
  return (
    <fieldset className="m-0 grid min-w-0 border-0 p-0">
      <legend className="mb-2 text-sm font-semibold text-muted">
        How sure were you?
      </legend>
      <UndoRow disabled={!props.canUndo} onUndo={props.onUndo} />
      <div className="grid min-w-0 grid-cols-5 divide-x-2 divide-ink border-2 border-ink">
        {CONFIDENCE_LABELS.map((label, index) => (
          <Key
            key={label}
            label={label}
            index={index}
            gap={props.gaps[index]}
            onRate={props.onRate}
          />
        ))}
      </div>
    </fieldset>
  );
}

function Key(props: {
  label: string;
  index: number;
  gap: Gap | undefined;
  onRate: (confidence: Confidence) => void;
}) {
  const confidence = (props.index + 1) as Confidence;
  const spoken = props.gap?.spoken ?? "";
  const fill = fills[props.index] ?? "bg-card";
  return (
    <button
      type="button"
      data-testid={`confidence-${confidence}`}
      className={`conf-key min-h-26 min-w-0 p-2 text-start text-on-conf active:bg-ink active:text-card ${fill}`}
      aria-label={confidenceName(confidence, props.label, spoken)}
      onClick={() => props.onRate(confidence)}
    >
      <span className="block text-xl font-semibold">{confidence}</span>
      <span className="narrow block text-sm font-semibold">{props.label}</span>
      {props.gap ? (
        <span className="block font-mono text-sm">{props.gap.short}</span>
      ) : null}
    </button>
  );
}
