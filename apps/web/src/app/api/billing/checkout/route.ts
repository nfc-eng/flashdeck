export async function POST() {
  if (process.env.BILLING_ENABLED !== "true") {
    return Response.json({ error: "Billing is off." }, { status: 404 });
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "Stripe is not configured." }, { status: 503 });
  }
  return Response.json(
    { error: "Checkout is not wired in this build." },
    { status: 501 },
  );
}
