import type { Rate } from "../lib/rates";

export function RatesTable(props: {
  holdout: Rate;
  variant: Rate;
  kinds: { kind: string; rate: Rate }[];
}) {
  return (
    <table className="w-full border-collapse text-start text-base">
      <caption className="mb-3 text-start font-display text-2xl font-semibold">
        Recall by review type
      </caption>
      <thead>
        <tr>
          <th className="border-b border-ink py-2 text-start">Group</th>
          <th className="border-b border-ink py-2 text-start">Reviews</th>
          <th className="border-b border-ink py-2 text-start">Recalled</th>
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
    <tr>
      <td className="py-2">{label}</td>
      <td className="py-2">{rate.seen}</td>
      <td className="py-2">{rate.recalled}</td>
    </tr>
  );
}
