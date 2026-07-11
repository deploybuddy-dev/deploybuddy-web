// DeployBuddy: suggestions dihandle oleh Go backend / belum dipakai.
// Stub ini mencegah crash karena direct Postgres import.

export async function GET() {
  return Response.json([], { status: 200 });
}
