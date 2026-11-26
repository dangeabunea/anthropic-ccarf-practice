export type MailboxContext = { domain?: number; archive?: boolean };

export function readMailboxContext(query: string, id?: string): MailboxContext {
  const params = new URLSearchParams(query);
  const domain = params.get("domain") ?? "";
  return {
    domain: /^[1-5]$/.test(domain) ? Number(domain) : undefined,
    archive: id === "archive" || params.get("from") === "archive",
  };
}

export function challengeHash(context: MailboxContext = {}, scenarioId?: string) {
  const path = scenarioId ? "/" + encodeURIComponent(scenarioId) : context.archive ? "/archive" : "";
  const params = new URLSearchParams();
  if (context.domain) params.set("domain", String(context.domain));
  if (scenarioId && context.archive) params.set("from", "archive");
  return "#challenges" + path + (params.size ? "?" + params : "");
}
