// Both forms have native Netlify markup. Configured builds use the existing Edge Functions.
const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

type Endpoint = 'handle-form-submission' | 'handle-investor-submission';

export async function submitLead(form: HTMLFormElement, fields: FormData, endpoint: Endpoint, payload: object) {
  const signal = AbortSignal.timeout(15000);
  if (fields.get('bot-field')) throw new Error('Hidden field was filled.');

  if (supabaseUrl && supabaseAnonKey) {
    const res = await fetch(`${supabaseUrl}/functions/v1/${endpoint}`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supabaseAnonKey}`,
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok || (await res.json())?.success !== true) {
      throw new Error('Submission was not acknowledged.');
    }
    return;
  }

  const body = new URLSearchParams();
  for (const [key, value] of fields) {
    if (typeof value === 'string') body.set(key, value.trim());
  }
  const res = await fetch(new URL(form.action).pathname, { method: 'POST', signal, body });
  // A redirect to the normal GET page must never count as a captured lead.
  const originalForm = new RegExp(`<form\\b[^>]*\\bid=["']${form.id}["']`, 'i');
  if (!res.ok || originalForm.test(await res.text())) {
    throw new Error('Form was not accepted.');
  }
}

// Preserve native validation and keyboard focus for blank-but-not-empty fields.
export function validateLead(form: HTMLFormElement) {
  for (const field of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'input[type="text"][required], textarea[required]'
  )) {
    field.value = field.value.trim();
  }
  return form.reportValidity();
}
