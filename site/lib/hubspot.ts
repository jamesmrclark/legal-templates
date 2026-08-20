import "server-only";

/**
 * Best-effort sync of a captured lead to HubSpot as a Contact. Optional —
 * only runs when HUBSPOT_ACCESS_TOKEN is set. Uses the batch upsert
 * endpoint (keyed on email) so repeat submissions update rather than
 * duplicate the contact. Never throws: a HubSpot outage or misconfigured
 * token must not block the lead from being saved to Supabase or the
 * template from unlocking.
 */
export async function syncLeadToHubSpot(input: {
  email: string;
  name?: string;
  company?: string;
  templateSlug: string;
}): Promise<void> {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!token) return;

  try {
    const res = await fetch("https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: [
          {
            idProperty: "email",
            id: input.email,
            properties: {
              email: input.email,
              ...(input.name ? { firstname: input.name } : {}),
              ...(input.company ? { company: input.company } : {}),
              lead_source: "Free Legal Templates leadwall",
              last_template_downloaded: input.templateSlug,
            },
          },
        ],
      }),
      // The caller awaits this before responding to the visitor — never let
      // a slow/unresponsive HubSpot hang the unlock past a few seconds.
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      console.error("HubSpot sync failed", res.status, await res.text());
    }
  } catch (err) {
    console.error("HubSpot sync error", err);
  }
}
