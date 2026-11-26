import { escapeHtml, formatted } from "./markup.ts";
import type { TerminalWorkspace } from "./study.ts";

type Mode = "prompt" | "context" | "all" | "project" | "personal";

function inspect(value: Mode, label: string) {
  return `<button type="button" class="terminal-command" data-action="challenge-inspect" value="${value}">${escapeHtml(label)}</button>`;
}

export function sessionView(workspace: TerminalWorkspace, names: Map<string, string>, sessionId: string, mode: Mode) {
  const step = workspace.steps.find(item => item.sceneId === "terminal" && item.sessions)!;
  const session = workspace.sessions.find(item => item.characterId === sessionId)!;
  const project = workspace.files.find(file => file.path === workspace.projectInstructions)!;
  const sessions = workspace.sessions.map(({ characterId }) =>
    `<button type="button" class="button secondary" data-action="challenge-session" value="${escapeHtml(characterId)}" aria-pressed="${characterId === sessionId}">${escapeHtml(names.get(characterId)!)}’s terminal</button>`);
  let output: string;
  if (mode === "prompt") {
    output = inspect("context", "/context");
  } else if (mode === "context") {
    output = `<pre>❯ /context\nMemory files loaded: 2</pre>${inspect("all", "/context all")}`;
  } else {
    output = `<pre>❯ /context all\nMemory files</pre>
      <div class="terminal-paths"><span>Project</span>${inspect("project", "./" + project.path)}
      <span>User</span>${inspect("personal", session.memoryPath)}</div>`;
    if (mode === "project" || mode === "personal") {
      const file = mode === "project" ? project : { path: session.memoryPath, text: session.excerpt };
      output += `<pre class="terminal-read"><strong>$ cat ${escapeHtml(file.path)}</strong>\n${escapeHtml(file.text)}</pre>`;
    }
  }
  return `<h2>${escapeHtml(step.title)}</h2><p>${formatted(step.prompt!)}</p>
    <div class="terminal-switcher" role="group" aria-label="Developer sessions">${sessions.join("")}</div>
    <figure class="case-excerpt-block case-terminal" tabindex="-1" data-challenge-focus>
      <figcaption>${escapeHtml(names.get(sessionId)!)} · Claude Code <span>${escapeHtml(workspace.root)}/</span></figcaption>
      <div class="terminal-output">${output}</div></figure>
    <div class="actions"><button type="button" class="button primary" data-action="challenge-finish-inspection">Choose a fix</button></div>`;
}

export function committedFile(workspace: TerminalWorkspace) {
  const commit = workspace.steps.find(step => step.sceneId === "commit")!;
  const file = workspace.files.find(item => item.path === commit.path)!;
  return `<div class="commit-inspection">
    <figure class="case-excerpt-block"><figcaption>Committed project instructions</figcaption>
      <pre><strong>$ cat ${escapeHtml(file.path)}</strong>\n${escapeHtml(file.text.trimEnd())}\n<span class="commit-addition">- ${escapeHtml(commit.addedLine!)}</span></pre></figure>
    <section><h3>What changed</h3><p>${formatted(workspace.commitExplanation)}</p></section></div>`;
}
