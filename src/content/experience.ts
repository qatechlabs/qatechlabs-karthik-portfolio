import { type Role, type SkillGroup } from "./types";

/**
 * Career history, newest first, taken from Karthik's résumé (Dec 2026).
 */
export const roles: Role[] = [
  {
    slug: "zensar",
    organisation: "Zensar Technologies",
    client: "Old Mutual",
    title: "Technical Specialist (Senior SDET, Test Automation)",
    period: "Oct 2025 – Sep 2026",
    summary:
      "Wrote and maintained a Playwright and TypeScript framework for a multi-tenant enterprise SaaS (Workday): 650 tests across 180 spec files, 6 countries and 8 tenants from one configuration-driven codebase.",
    highlights: [
      "Cut full regression from 120 to 40 minutes (67%) with 6 local and 4 CI workers across Chromium, Firefox and WebKit projects.",
      "Coded locale-aware page objects, grid-scoped locators, web-first assertions and parallel-safe test data; replaced hard waits with trace-driven triage.",
      "Global auth setup with storageState reuse and automatic session regeneration, removing UI login from every test.",
      "Built a custom Playwright reporter that attaches annotated screenshot evidence to every run for audit and UAT sign-off.",
      "Automated REST and SOAP integration checks: JSON schema, field-level assertions, record reconciliation and business rules.",
      "Owned the GitHub Actions pipeline: smoke on every PR, nightly regression on Docker agents, merges blocked unless smoke and the SonarQube gate pass.",
      "Reviewed every automation pull request for 8 engineers across 5 squads and mentored 4 of them to independent framework ownership.",
    ],
    stack: ["Playwright", "TypeScript", "Workday", "REST", "SOAP", "GitHub Actions", "Docker", "SonarQube"],
    caseStudy: "workday-automation-framework",
  },
  {
    slug: "exaze",
    organisation: "Exaze",
    client: "Sumitomo Life Insurance (Vitality)",
    title: "Senior QA Automation Engineer (Automation Lead, web and mobile)",
    period: "Jun 2024 – Sep 2025",
    summary:
      "Led web and mobile automation for an insurance wellness product, automating 510 of 600 regression cases (85%), all running in CI.",
    highlights: [
      "350 cases in AccelQ and 160 in Playwright plus Appium mobile tests.",
      "Playwright and TypeScript web suites on a Page Object Model with reusable components.",
      "Android and iOS automation on HeadSpin and LambdaTest real devices.",
      "Designed low-code and hybrid framework patterns that let manual testers add automated coverage without breaking the suite.",
    ],
    stack: ["Playwright", "TypeScript", "Appium", "AccelQ", "HeadSpin", "LambdaTest", "CI"],
    caseStudy: "mobile-release-quality",
  },
  {
    slug: "smartncode",
    organisation: "SMARTnCODE Technologies",
    title: "Senior QA Lead",
    period: "Mar 2023 – May 2024",
    summary:
      "Moved QA on in-house products from manual-first to automated, building the company's first maintainable automation suite.",
    highlights: [
      "Wrote 200 automated cases in Playwright and TypeScript, Selenium and Cypress.",
      "Cut test execution time 40% with hybrid and keyword-driven framework design and reusable components.",
      "Set up JMeter load tests (100 concurrent users, 1.4 s observed against a 3 s SLA) and SonarQube analysis on the automation code.",
    ],
    stack: ["Playwright", "TypeScript", "Selenium", "Cypress", "JMeter", "SonarQube"],
    caseStudy: "automation-transformation",
  },
  {
    slug: "mphasis",
    organisation: "Mphasis",
    client: "JPMorgan Chase",
    title: "Lead Automation Test Engineer",
    period: "Apr 2022 – Feb 2023",
    summary:
      "Tested event-driven banking systems: Kafka event flows, backend data and logs, under regulatory controls.",
    highlights: [
      "Validated Kafka event flows for message ordering, payload correctness and downstream processing, isolating defects from event logs.",
      "Verified backend data in Cassandra and used Splunk and Dynatrace for log analysis and defect detection.",
      "Built a Selenium Java and Cucumber BDD framework with SonarQube gates, producing living documentation for business stakeholders.",
    ],
    stack: ["Kafka", "Cassandra", "Splunk", "Dynatrace", "Selenium", "Java", "Cucumber", "SonarQube"],
    caseStudy: "financial-event-stream-validation",
  },
  {
    slug: "progment",
    organisation: "Progment Software Technologies",
    title: "Test Lead (progressed from Test Engineer)",
    period: "Apr 2017 – Apr 2022",
    summary:
      "Grew from Test Engineer to Test Lead on in-house products and government-sector platforms.",
    highlights: [
      "Built the Selenium Java and TestNG automation foundation, plus Postman and REST Assured API suites, for regulated public-sector systems.",
      "Owned test strategy, data-integrity testing, the defect lifecycle and UAT sign-off.",
      "Ran OWASP Top 10 checks on authentication, authorisation and injection.",
    ],
    stack: ["Selenium", "Java", "TestNG", "Postman", "REST Assured", "OWASP Top 10"],
  },
  {
    slug: "qatechlabs",
    organisation: "QA Tech Labs",
    title: "Mentor and Trainer (alongside full-time roles)",
    period: "Jul 2020 – Present",
    summary:
      "Outside work hours, trained 3,000+ QA engineers across India, the Middle East and Europe.",
    highlights: [
      "Playwright, Selenium, API and mobile automation, and framework design.",
    ],
    stack: ["Playwright", "Selenium", "API testing", "Mobile automation"],
  },
];

export const skills: SkillGroup[] = [
  {
    area: "Automation",
    items: ["Playwright", "TypeScript", "JavaScript", "Selenium", "Mobile automation (Android, iOS)"],
  },
  {
    area: "APIs and integration",
    items: ["REST APIs", "SOAP integrations", "Workday Integrations", "Kafka"],
  },
  {
    area: "Delivery and quality signals",
    items: ["GitHub", "CI/CD", "SonarQube", "Splunk", "Dynatrace"],
  },
  {
    area: "Enterprise domains",
    items: ["Workday HCM", "Payroll", "Finance", "Financial services", "Public sector"],
  },
  {
    area: "Current direction",
    items: ["AI-assisted test generation", "API testing workflows", "Engineering tooling"],
  },
];

export type Credential = { year: string; name: string; issuer: string };

export const education = {
  degree: "Bachelor of Engineering (B.E.), Computer Science",
  school: "University College of Engineering Narasaraopet · JNTUK",
  period: "2008 – 2012",
};

export const credentials: Credential[] = [
  { year: "2026", name: "Artificial Intelligence & Machine Learning", issuer: "Skillsoft" },
  { year: "2025", name: "LambdaTest Test Automation Professional", issuer: "LambdaTest" },
  { year: "2025", name: "Java SE 8 Programmer I", issuer: "HackerRank" },
  { year: "2024", name: "ACCELQ Automation Expert", issuer: "ACCELQ" },
  { year: "2024", name: "ACCELQ Automation Engineer", issuer: "ACCELQ" },
];
