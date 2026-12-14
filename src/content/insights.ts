import type { Insight } from "./types";

/**
 * Insights: articles and notes.
 *
 * Published: Karthik's articles on www.qatechlabs.com/blog (checked live 14 Dec 2026).
 * Planned: topics in preparation, shown as planned.
 * When an article goes live, set `status: "published"`, add `href` (the
 * canonical URL) and `publishedOn` (YYYY-MM-DD).
 */
export const insights: Insight[] = [
  {
    slug: "bug-report-developers-fix-fast",
    title: "How to Write a Bug Report Developers Fix the Same Day",
    status: "published",
    summary: "Seven parts every bug report needs, with a before and after example you can copy.",
    topics: ["Defect management"],
    href: "https://www.qatechlabs.com/blog/bug-report-developers-fix-fast",
    publishedOn: "2026-12-09",
  },
  {
    slug: "sql-queries-every-tester-needs",
    title: "Seven SQL Queries Every Tester Should Know",
    status: "published",
    summary: "The queries that let you check what the screen is hiding, from simple filters to finding duplicates and orphan rows.",
    topics: ["SQL", "Data testing"],
    href: "https://www.qatechlabs.com/blog/sql-queries-every-tester-needs",
    publishedOn: "2026-12-08",
  },
  {
    slug: "explain-your-framework-in-an-interview",
    title: "How to Explain Your Automation Framework in an Interview",
    status: "published",
    summary: "A five-part answer to 'walk me through your framework' that takes two minutes and invites the right follow-up questions.",
    topics: ["Framework architecture", "Interviews"],
    href: "https://www.qatechlabs.com/blog/explain-your-framework-in-an-interview",
    publishedOn: "2026-12-07",
  },
  {
    slug: "playwright-vs-selenium-2026",
    title: "Playwright vs Selenium in 2026: Which Should You Learn First?",
    status: "published",
    summary: "A practical comparison for testers choosing their first automation tool, with an honest look at the job market.",
    topics: ["Playwright", "Selenium"],
    href: "https://www.qatechlabs.com/blog/playwright-vs-selenium-2026",
    publishedOn: "2026-11-01",
  },
  {
    slug: "manual-tester-to-sdet-roadmap",
    title: "From Manual Tester to SDET: A Realistic 90-Day Roadmap",
    status: "published",
    summary: "The order to learn things in, how many hours a week it really takes, and the mistakes that make people give up.",
    topics: ["Career", "SDET"],
    href: "https://www.qatechlabs.com/blog/manual-tester-to-sdet-roadmap",
    publishedOn: "2026-10-20",
  },
  {
    slug: "ai-will-not-replace-testers",
    title: "AI Will Not Replace Testers. Testers Who Use AI Will Replace Those Who Don't.",
    status: "published",
    summary: "What AI agents and MCP servers actually change about QA work, and the three skills to build now.",
    topics: ["AI-assisted QE", "MCP"],
    href: "https://www.qatechlabs.com/blog/ai-will-not-replace-testers",
    publishedOn: "2026-10-05",
  },
  {
    slug: "flaky-tests-checklist",
    title: "The Flaky Test Checklist: 10 Causes and Their Fixes",
    status: "published",
    summary: "Every flaky Playwright test we have debugged came down to one of these ten causes.",
    topics: ["Playwright", "Flaky tests"],
    href: "https://www.qatechlabs.com/blog/flaky-tests-checklist",
    publishedOn: "2026-09-18",
  },
  {
    slug: "tenant-aware-automation",
    title: "Designing tenant-aware automation for global enterprise platforms",
    status: "planned",
    summary: "Moving country and tenant variation out of test code and into configuration.",
    topics: ["Framework architecture", "Workday"],
  },
  {
    slug: "testing-event-streams",
    title: "Testing event streams without sleeping",
    status: "planned",
    summary: "Asserting on asynchronous Kafka events with polling, correlation IDs, and observability evidence.",
    topics: ["Kafka", "Event-driven systems"],
  },
  {
    slug: "quality-gates-teams-trust",
    title: "Quality gates that teams trust",
    status: "planned",
    summary: "What makes an automated release signal credible enough that people stop overriding it.",
    topics: ["CI/CD", "Quality governance"],
  },
  {
    slug: "ai-in-deterministic-suites",
    title: "Where AI belongs in a deterministic test suite",
    status: "planned",
    summary: "Using AI for generation and triage while keeping pass or fail decisions deterministic.",
    topics: ["AI-assisted QE", "Playwright"],
  },
];
