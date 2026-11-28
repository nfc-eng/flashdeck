import type { Rate } from "../lib/rates";

export function RatesTable(props: {
  holdout: Rate;
  variant: Rate;
  kinds: { kind: string; rate: Rate }[];
}) {
  return (
    <table className="w-full border-collapse text-start text-base">
      <caption className="mb-3 text-start text-base text-pretty text-muted">
        Original card is the plain term and definition. Variant is a reversed,
        fill-in-the-blank, or pick-one version of the same card.
      </caption>
      <thead>
        <tr className="text-sm font-semibold text-muted">
          <th scope="col" className="py-2 text-start">
            Group
          </th>
          <th scope="col" className="py-2 text-end">
            Reviews
          </th>
          <th scope="col" className="py-2 text-end">
            Recalled
          </th>
        </tr>
      </thead>
      <tbody>
        <Row label="Original card" rate={props.holdout} />
        <Row label="Variant" rate={props.variant} />
        {props.kinds.map((kind) => (
          <Row key={kind.kind} label={kind.kind} rate={kind.rate} />
        ))}
      </tbody>
    </table>
  );
}

function Row({ label, rate }: { label: string; rate: Rate }) {
  return (
    <tr className="min-h-12 border-t-2 border-ink">
      <td className="py-3">{label}</td>
      <td className="py-3 text-end tabular-nums">{rate.seen}</td>
      <td className="py-3 text-end tabular-nums">{rate.recalled}</td>
    </tr>
  );
}
