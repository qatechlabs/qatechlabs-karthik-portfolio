/**
 * Script for the spoken guide.
 *
 * The guide is a narrator, not Karthik: it speaks in the third person so a
 * synthetic voice never impersonates him. Every fact comes from his brief and résumé.
 *
 * Voice: lines with `audio` play a recorded file from /public/audio
 * (ElevenLabs voice "Sourav", eleven_v4, Dec 2026). If the text of a line
 * changes, record it again, or remove `audio` so the browser's own speech
 * synthesis reads it.
 */
export type SpokenLine = { text: string; audio?: string };

export const guide = {
  name: "Guide",
  /** Spoken when the visitor asks for an introduction. About 40 seconds. */
  intro: [
    { text: "Welcome. This is the portfolio of Karthik Kodati, a Quality Engineering Architect and Senior SDET based in Hyderabad, India.", audio: "/audio/intro-1.mp3" },
    { text: "Karthik has more than nine years of experience in enterprise test automation: framework architecture, API and integration validation, event-driven systems, CI/CD quality gates, and mobile.", audio: "/audio/intro-2.mp3" },
    { text: "At Zensar Technologies he built a Playwright and TypeScript framework of six hundred and fifty tests across six countries and eight tenants, and cut full regression from two hours to forty minutes.", audio: "/audio/intro-3.mp3" },
    { text: "With Mphasis, at JPMorgan Chase, he led QA on financial systems built on Kafka event streams, using Splunk and Dynatrace evidence and automated quality gates.", audio: "/audio/intro-4.mp3" },
    { text: "At Exaze he automated eighty-five percent of regression across web and mobile, and at SMARTnCODE he took QA from manual-first to automated, cutting test execution time by forty percent.", audio: "/audio/intro-5.mp3" },
    { text: "Today he combines deterministic automation with responsible AI. Scroll down, and I will walk you through how he builds release confidence, layer by layer.", audio: "/audio/intro-6.mp3" },
  ] satisfies SpokenLine[],
  /** Short prompts used by the guide's interface. */
  prompts: {
    open: "Meet the guide",
    introduce: "Introduce Karthik",
    narrateOn: "Narrate the walkthrough",
    narrateOff: "Stop narrating",
    stop: "Stop",
    close: "Close the guide",
    idle: "I can introduce Karthik, or narrate the walkthrough scene by scene.",
    unsupported: "Speech is not available in this browser, so I will show captions instead.",
  },
};
