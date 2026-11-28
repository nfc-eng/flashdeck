import { DeadEnd } from "@/features/collections";

export default function NotFound() {
  return (
    <DeadEnd
      heading="This page is not here."
      detail="Nothing on this device uses that address."
    />
  );
}
