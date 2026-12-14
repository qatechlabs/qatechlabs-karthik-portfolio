import { expect, test } from "./fixtures";
import { confidenceStack } from "../../src/content/home";
import { guide } from "../../src/content/guide";
import { walkthrough } from "../../src/content/walkthrough";

/** The homepage walkthrough starts after the stack, which the first screen already builds. */
const scenes = walkthrough.filter((scene) => scene.id !== "stack");

/**
 * Headless Chromium has speech synthesis but no voices, so `onend` may never
 * fire. Stub it with an engine that ends each utterance after a short delay,
 * which also keeps the tests fast and deterministic.
 */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    class FakeUtterance {
      text: string;
      voice: unknown = null;
      rate = 1;
      pitch = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    const spoken: string[] = [];
    const synth = {
      spoken,
      speaking: false,
      getVoices: () => [],
      cancel: () => undefined,
      speak: (u: FakeUtterance) => {
        spoken.push(u.text);
        setTimeout(() => u.onend?.(), 1500);
      },
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: FakeUtterance, configurable: true });
    // Recorded lines: play() ends each clip after a short delay and records what was played.
    const played: string[] = [];
    Object.defineProperty(window, "__played", { value: played });
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      played.push(this.src);
      setTimeout(() => this.onended?.(new Event("ended")), 1500);
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = () => undefined;
  });
});

test.describe("confidence stack executes in order", () => {
  test("layers land L01 to L06 in order, then the release is shown", async ({ page }) => {
    await page.goto("/");
    const stack = page.getByTestId("confidence-stack");
    const figure = stack.locator("xpath=ancestor::figure");
    // The stack builds in a loop; start a fresh run so the order can be followed from L01.
    await expect(page.getByTestId("stack-replay")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("stack-replay").click();
    await page.mouse.move(0, 0);
    await expect(figure).toHaveAttribute("data-sequencing", "true");

    const order = [...confidenceStack].reverse(); // L01 first
    for (const layer of order) {
      await expect(stack.getByRole("button", { name: new RegExp(layer.name) })).toHaveAttribute("aria-pressed", "true", { timeout: 4000 });
    }
    await expect(figure).not.toHaveAttribute("data-sequencing", "true", { timeout: 4000 });
    await expect(figure).toHaveAttribute("data-phase", "release");
    await expect(page.getByTestId("stack-replay")).toBeVisible();
  });

  test("replay restarts from L01", async ({ page }) => {
    await page.goto("/");
    const stack = page.getByTestId("confidence-stack");
    await stack.scrollIntoViewIfNeeded();
    await expect(page.getByTestId("stack-replay")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("stack-replay").click();
    await page.mouse.move(0, 0);
    const first = [...confidenceStack].reverse()[0];
    await expect(stack.getByRole("button", { name: new RegExp(first.name) })).toHaveAttribute("aria-pressed", "true", { timeout: 3000 });
  });

  test("reduced motion shows the stack complete, no sequence", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const figure = page.getByTestId("confidence-stack").locator("xpath=ancestor::figure");
    await expect(figure).not.toHaveAttribute("data-sequencing", "true");
    await expect(page.getByTestId("stack-replay")).toBeVisible();
    await context.close();
  });
});

test.describe("spoken guide", () => {
  test("hero button opens the guide and speaks the introduction with captions", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("cta-intro").click();
    await expect(page.getByTestId("guide-panel")).toBeVisible();
    await expect(page.getByTestId("guide-caption")).toHaveText(guide.intro[0].text);
    await expect(page.getByTestId("guide-character")).toHaveAttribute("data-speaking", "true");
    await expect(page.getByTestId("guide-caption")).toHaveText(guide.intro[1].text, { timeout: 4000 });
    await page.getByTestId("guide-stop").click();
    await expect(page.getByTestId("guide-character")).not.toHaveAttribute("data-speaking", "true");
    const played = await page.evaluate(() => (window as unknown as { __played: string[] }).__played);
    expect(played[0]).toContain(guide.intro[0].audio);
  });

  test("launcher opens the panel and the guide can be closed", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("guide-open").click();
    await expect(page.getByTestId("guide-panel")).toBeVisible();
    await expect(page.getByTestId("guide-caption")).toHaveText(guide.prompts.idle);
    await page.getByRole("button", { name: guide.prompts.close }).click();
    await expect(page.getByTestId("guide-open")).toBeVisible();
  });

  test("narration follows the walkthrough scenes", async ({ page }) => {
    await page.goto("/");
    const section = page.getByTestId("walkthrough");
    await section.scrollIntoViewIfNeeded();
    await page.getByTestId("walkthrough-voice").click();
    await expect(page.getByTestId("walkthrough-voice")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("guide-caption")).toHaveText(scenes[0].spoken[0].text);

    await page.getByRole("button", { name: `Scene 3: ${scenes[2].kicker}` }).click();
    await expect(section).toHaveAttribute("data-scene", scenes[2].id);
    await expect(page.getByTestId("guide-caption")).toHaveText(scenes[2].spoken[0].text, { timeout: 4000 });

    await page.getByTestId("guide-narrate").click();
    await expect(page.getByTestId("walkthrough-voice")).toHaveAttribute("aria-pressed", "false");
  });

});
