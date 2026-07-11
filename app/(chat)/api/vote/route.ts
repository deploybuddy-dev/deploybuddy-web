export async function GET() {
  return Response.json([], { status: 200 });
}

export async function PATCH() {
  return Response.json({ ok: true }, { status: 200 });
}

