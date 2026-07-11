"use server";

// DeployBuddy: suggestions/document features are not used.
// Stub to prevent importing from @/lib/db/queries which would
// crash if POSTGRES_URL is not configured.

export async function getSuggestions({ documentId: _documentId }: { documentId: string }) {
  return [];
}
