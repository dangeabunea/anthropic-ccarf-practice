import { escapeHtml, formatted } from "./markup.ts";
import type { CommitResource, SceneFile, TerminalStep } from "./study.ts";

export type Mode = "prompt" | "context" | "all" | `file-${number}`;

function fileContent(file: SceneFile) {
  return file.highlightedHtml ? `<code class="case-source-code">${file.highlightedHtml}</code>` : escapeHtml(file.text);
}

function inspect(value: Mode, label: string) {
  return `<button type="button" class="terminal-command" data-action="challenge-inspect" value="${value}">${escapeHtml(label)}</button>`;
}

export function sessionView(step: TerminalStep, names: Map<string, string>, sessionId: string, mode: Mode) {
  const workspace = step.resources;
  const session = workspace.sessions.find(item => item.characterId === sessionId)!;
  const sessions = workspace.sessions.map(({ characterId }) =>
    `<button type="button" class="button secondary" data-action="challenge-session" value="${escapeHtml(characterId)}" aria-pressed="${characterId === sessionId}">${escapeHtml(names.get(characterId)!)}’s terminal</button>`);
  let output: string;
  if (mode === "prompt") {
    output = inspect("context", "/context");
  } else if (mode === "context") {
    output = `<pre>❯ /context\nMemory files loaded: ${session.files.length}</pre>${inspect("all", "/context all")}`;
  } else {
    output = `<pre>❯ /context all\nMemory files</pre>
      <div class="terminal-paths">${session.files.map((file, index) =>
        `<span>${escapeHtml(file.scope)}</span>${inspect(`file-${index}`, file.path.startsWith("~") ? file.path : "./" + file.path)}`).join("")}</div>`;
    const file = mode.startsWith("file-") ? session.files[Number(mode.slice(5))] : undefined;
    if (file) {
      output += `<pre class="terminal-read"><strong>$ cat ${escapeHtml(file.path)}</strong>\n${fileContent(file)}</pre>`;
    }
  }
  return `<h2>${escapeHtml(step.title)}</h2><p>${formatted(step.prompt!)}</p>
    <div class="terminal-switcher" role="group" aria-label="Developer sessions">${sessions.join("")}</div>
    <figure class="case-excerpt-block case-terminal" tabindex="-1" data-challenge-focus>
      <figcaption>${escapeHtml(names.get(sessionId)!)} · Claude Code <span>${escapeHtml(workspace.root)}/</span></figcaption>
      <div class="terminal-output">${output}</div></figure>
    <div class="actions"><button type="button" class="button primary" data-action="challenge-finish-inspection">Choose a fix</button></div>`;
}

export function committedFile(commit: CommitResource) {
  const file = commit.file;
  return `<div class="commit-inspection">
    <figure class="case-excerpt-block"><figcaption>Committed project instructions</figcaption>
      <pre><strong>$ cat ${escapeHtml(file.path)}</strong>\n${fileContent(file).trimEnd()}\n<span class="commit-addition">- ${escapeHtml(commit.addedLine!)}</span></pre></figure>
    <section><h3>What changed</h3><p>${formatted(commit.explanation)}</p></section></div>`;
}
