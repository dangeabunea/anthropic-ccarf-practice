import { site } from "./site.ts";
import type { Catalog } from "./study.ts";
import { homePage, aboutPage, examPage, domainPage, initialHash } from "./navigation.ts";
import { challengeHash, readMailboxContext } from "./mailbox-route.ts";
import { renderPractice, handlePractice, resetPractice } from "./practice-view.ts";
import { createPracticeResultsService } from "./practice-results.ts";
import { validate } from "./practice-results-validator.ts";
import { ChallengeVisit } from "./challenge.ts";
import { challengeInboxTitle, createChallengeView } from "./challenge-view.ts";
import { escapeHtml } from "./markup.ts";

const main = document.querySelector<HTMLElement>("#main")!;
const breadcrumb = document.querySelector<HTMLElement>("#breadcrumb")!;
const pages = { home: "Home", exam: "CCAR-F", domain: "Domain 3", practice: "Practice Questions", challenges: challengeInboxTitle, about: "About me" };
type Page = keyof typeof pages;

function route() {
  const [path, query = ""] = location.hash.slice(1).split("?");
  const [raw, id] = path.split("/");
  const page: Page = Object.hasOwn(pages, raw) ? raw as Page : "home";
  const domain = (page === "domain" || page === "practice") && /^[1-5]$/.test(id ?? "") ? Number(id) : 3;
  return { page, id, domain, mailbox: readMailboxContext(query, id) };
}

function init(catalog: Catalog) {
  const results = createPracticeResultsService({
    guideVersion: site.examGuide.version,
    storage: () => window.localStorage,
    validate,
  });
  const resetStatus = document.querySelector<HTMLElement>("#practice-reset-status");
  document.querySelector("#reset-practice-results")?.addEventListener("click", () => {
    if (!window.confirm("Delete saved practice results for every domain and exam guide on this site in this browser? Your current quiz will stay open. This cannot be undone.")) return;
    const cleared = results.clearAll();
    if (resetStatus) resetStatus.textContent = cleared.success
      ? "Saved practice results cleared."
      : "Could not clear saved results. Check your browser’s storage settings.";
  });
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const hash = initialHash(location.hash, navigation?.type);
  if (hash !== location.hash) history.replaceState(null, "", hash);
  const challenges = createChallengeView(catalog, new ChallengeVisit());
  let previous = route().page;
  let focusFilter = false;

  function render() {
    const { page, id, domain, mailbox } = route();
    let content: string;
    switch (page) {
      case "exam": content = examPage(); break;
      case "domain":
        content = domainPage(catalog.practiceBanks[domain]?.questions.length ?? 0,
          catalog.scenarios.filter(scenario => scenario.domainId === domain).length, domain);
        break;
      case "practice": content = renderPractice(catalog, domain); break;
      case "challenges": content = challenges.render(id, mailbox); break;
      case "about": content = aboutPage(); break;
      default: content = homePage(catalog);
    }
    const parents: Page[] = [];
    if (page !== "home") parents.push("home");
    if (["domain", "practice", "challenges"].includes(page)) parents.push("exam");
    if (page === "practice") parents.push("domain");
    if (page === "challenges" && id) parents.push("challenges");
    const current = page === "challenges" && id
      ? (id === "archive" ? "Archive" : catalog.scenarios.find(scenario => scenario.id === id)?.title ?? "Inbox")
      : page === "domain" ? `Domain ${domain}` : pages[page];
    breadcrumb.innerHTML = parents.map(key => key === "domain"
      ? `<a href="#domain/${domain}">Domain ${domain}</a><span aria-hidden="true">/</span>`
      : `<a href="${key === "challenges" ? challengeHash({ domain: mailbox.domain }) : "#" + key}">${pages[key]}</a><span aria-hidden="true">/</span>`).join("")
      + `<span aria-current="page">${escapeHtml(current)}</span>`;
    main.innerHTML = `<div class="page-width ${page === "home" ? "home-page" : "inner-page"}">${content}</div>`;
    document.title = page === "home" ? site.title : `${current} | ${site.title}`;
  }

  main.addEventListener("change", event => {
    const input = event.target;
    const { page, domain, mailbox } = route();
    if (page === "challenges" && input instanceof HTMLSelectElement && input.id === "challenge-domain") {
      focusFilter = true;
      location.hash = challengeHash({ domain: Number(input.value) || undefined, archive: mailbox.archive });
      return;
    }
    if (page !== "practice" || !(input instanceof HTMLInputElement) || input.name !== "answer" || !input.form) return;
    const answers = new FormData(input.form).getAll("answer").map(String);
    if (handlePractice("answer", answers, catalog, domain, results)) {
      if (resetStatus) resetStatus.textContent = "";
      render();
      const feedback = main.querySelector<HTMLElement>(".feedback h2");
      feedback?.setAttribute("tabindex", "-1");
      feedback?.focus();
    }
  });

  main.addEventListener("submit", event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.hasAttribute("data-challenge-fields")) return;
    event.preventDefault();
    challenges.selectFields(new FormData(form).getAll("field").map(String));
    render();
    main.querySelector<HTMLElement>("[data-challenge-focus]")?.focus();
  });

  main.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLButtonElement>("button[data-action]");
    if (!control) return;
    const action = control.dataset.action!;
    const { page, domain } = route();
    const changed = page === "practice" ? handlePractice(action, control.value, catalog, domain)
      : page === "challenges" && challenges.act(action, control.value);
    if (changed) {
      render();
      (main.querySelector<HTMLElement>("[data-challenge-focus]") ?? main).focus();
    }
  });

  document.querySelector(".skip-link")?.addEventListener("click", event => {
    event.preventDefault();
    main.focus();
  });
  window.addEventListener("hashchange", () => {
    const hash = initialHash(location.hash);
    if (hash !== location.hash) history.replaceState(null, "", hash);
    if (previous === "practice") resetPractice();
    if (previous === "challenges") challenges.leave();
    previous = route().page;
    render();
    if (focusFilter) {
      (main.querySelector<HTMLSelectElement>("#challenge-domain") ?? main).focus();
      focusFilter = false;
    } else {
      (main.querySelector<HTMLElement>("#case-subject") ?? main).focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  });
  render();
}

async function start() {
  const response = await fetch("./catalog.json");
  if (!response.ok) throw new Error(`Content request failed with status ${response.status}`);
  init(await response.json());
}

start().catch(error => {
  console.error(error);
  main.innerHTML = '<div class="page-width inner-page"><h1>Study materials are unavailable</h1><p>Reload the page to try again.</p></div>';
});
