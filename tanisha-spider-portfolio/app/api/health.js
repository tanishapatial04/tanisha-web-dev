export async function GET() {
  return new Response(JSON.stringify({ ok: true, service: 'Tanisha Spider Portfolio API' }), {
    status: 200,
    headers: { 'content-type': 'application/json' }
  });
}
