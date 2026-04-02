export async function aiRequest(action: string, data: Record<string, unknown>) {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, data }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'AI request failed');
  }

  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'AI request failed');
  return json.data;
}
