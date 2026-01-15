/**
 * StagehandWrapper - Simplified wrapper for Stagehand automation
 *
 * Provides simple API:
 * - goto(url): Navigate to URL
 * - prompt(instruction): Execute natural language instruction
 * - getUrl(): Get current URL
 */

import { Stagehand } from "@browserbasehq/stagehand";
import type { Page } from "@browserbasehq/stagehand";
import dotenv from "dotenv";

dotenv.config();

export interface StagehandConfig {
  model?: string;
  headless?: boolean;
  verbose?: number;
}

export interface PromptResult {
  success: boolean;
  message?: string;
  completed: boolean;
}

export class StagehandWrapper {
  private stagehand: Stagehand | null = null;
  private config: StagehandConfig;

  constructor(config: StagehandConfig = {}) {
    this.config = {
      // Mặc định dùng Google Gemini, có thể override bằng config.model
      model: config.model || "google/gemini-2.0-flash-latest",
      headless: config.headless ?? process.env.HEADLESS === "true",
      verbose: config.verbose ?? 1,
    };
  }

  /**
   * Internal helper: get current active page
   */
  private getActivePage(): Page {
    if (!this.stagehand) throw new Error("Stagehand not initialized. Call init() first.");
    return this.stagehand.context.pages()[0];
  }

  /**
   * Initialize Stagehand browser
   */
  async init(): Promise<void> {
    this.stagehand = new Stagehand({
      env: "LOCAL",
      model: this.config.model as any,
      verbose: this.config.verbose as 0 | 1 | 2,
      localBrowserLaunchOptions: {
        headless: this.config.headless,
      },
    });
    await this.stagehand.init();
  }

  /**
   * Navigate to URL
   */
  async goto(url: string): Promise<void> {
    if (!this.stagehand) throw new Error("Stagehand not initialized. Call init() first.");
    const page = this.stagehand.context.pages()[0];
    await page.goto(url, { waitUntil: "networkidle", timeoutMs: 30000 });
  }

  /**
   * Execute natural language instruction (PROMPT)
   * @param instruction - Natural language description of what to do
   * @param maxSteps - Maximum steps for agent (default: 15)
   */
  async prompt(instruction: string, maxSteps: number = 15): Promise<PromptResult> {
    if (!this.stagehand) throw new Error("Stagehand not initialized. Call init() first.");

    const agent = this.stagehand.agent({
      model: this.config.model as any,
    });

    const result = await agent.execute({
      instruction,
      maxSteps,
    });

    return {
      success: result.success,
      message: result.message,
      completed: result.completed,
    };
  }

  /**
   * Get current page URL
   */
  getUrl(): string {
    if (!this.stagehand) throw new Error("Stagehand not initialized. Call init() first.");
    return this.stagehand.context.pages()[0].url();
  }

  /**
   * Get current page instance (Stagehand Page)
   */
  getPage(): Page {
    return this.getActivePage();
  }

  /**
   * Check if element with text exists on page
   */
  async expectText(text: string): Promise<boolean> {
    if (!this.stagehand) throw new Error("Stagehand not initialized. Call init() first.");
    const page = this.stagehand.context.pages()[0] as any;

    // Use evaluate to check if text exists in DOM
    const found = await page.evaluate((searchText: string) => {
      return document.body.innerText.includes(searchText);
    }, text);

    return found;
  }

  /**
   * Get page HTML content
   */
  async getPageContent(): Promise<string> {
    if (!this.stagehand) throw new Error("Stagehand not initialized. Call init() first.");
    const page = this.stagehand.context.pages()[0] as any;
    return await page.content();
  }

  /**
   * Check if text exists on page using AI extract
   */
  async hasText(text: string): Promise<boolean> {
    try {
      const page = this.getActivePage() as any;
      const result = await page.extract({
        instruction: `Check if the text "${text}" is visible on the page. Return true if found, false otherwise.`,
        schema: {
          type: "object",
          properties: {
            found: { type: "boolean" },
          },
          required: ["found"],
        },
      });
      return (result as any).found === true;
    } catch {
      return false;
    }
  }

  /**
   * Click vào phần tử theo CSS selector
   */
  async click(selector: string, timeoutMs: number = 10000): Promise<void> {
    const page = this.getActivePage() as any;
    await page.click(selector, { timeout: timeoutMs });
  }

  /**
   * Điền giá trị vào input theo CSS selector
   */
  async fill(selector: string, value: string, timeoutMs: number = 10000): Promise<void> {
    const page = this.getActivePage() as any;
    await page.fill(selector, value, { timeout: timeoutMs });
  }

  /**
   * Gõ text (khác với fill là mô phỏng gõ từng ký tự)
   */
  async type(selector: string, text: string, timeoutMs: number = 10000): Promise<void> {
    const page = this.getActivePage() as any;
    await page.click(selector, { timeout: timeoutMs });
    await page.type(selector, text, { timeout: timeoutMs });
  }

  /**
   * Nhấn phím trên phần tử (ví dụ: Enter, Tab, ArrowDown, ...)
   */
  async press(selector: string, key: string, timeoutMs: number = 10000): Promise<void> {
    const page = this.getActivePage() as any;
    await page.press(selector, key, { timeout: timeoutMs });
  }

  /**
   * Chờ phần tử xuất hiện trong DOM (polling với evaluate)
   */
  async waitForSelector(selector: string, timeoutMs: number = 10000): Promise<void> {
    const page = this.getActivePage() as any;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const found = await page.evaluate((sel: string) => {
        return document.querySelector(sel) !== null;
      }, selector);

      if (found) {
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    throw new Error(`Timeout waiting for selector: ${selector}`);
  }

  /**
   * Chờ đến khi text xuất hiện trong body (dò DOM thuần)
   */
  async waitForText(text: string, timeoutMs: number = 10000): Promise<void> {
    const page = this.getActivePage() as any;
    await page.waitForFunction(
      (searchText: string) => document.body.innerText.includes(searchText),
      text,
      { timeout: timeoutMs }
    );
  }

  /**
   * Chờ đến khi URL chứa một đoạn string nào đó
   */
  async waitForUrlContains(partialUrl: string, timeoutMs: number = 10000): Promise<void> {
    const page = this.getActivePage() as any;
    await page.waitForFunction(
      (expected: string) => window.location.href.includes(expected),
      partialUrl,
      { timeout: timeoutMs }
    );
  }

  /**
   * Chụp screenshot hiện tại
   */
  async screenshot(path: string, fullPage: boolean = true): Promise<void> {
    const page = this.getActivePage() as any;
    await page.screenshot({ path, fullPage });
  }

  /**
   * Scroll xuống cuối trang
   */
  async scrollToBottom(): Promise<void> {
    const page = this.getActivePage() as any;
    await page.evaluate(async () => {
      await new Promise<void>((resolve) => {
        const distance = 500;
        const delay = 100;
        const timer = setInterval(() => {
          const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
          if (scrollTop + clientHeight >= scrollHeight) {
            clearInterval(timer);
            resolve();
          } else {
            window.scrollBy(0, distance);
          }
        }, delay);
      });
    });
  }

  /**
   * Scroll lên đầu trang
   */
  async scrollToTop(): Promise<void> {
    const page = this.getActivePage() as any;
    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /**
   * Close browser
   */
  async close(): Promise<void> {
    if (this.stagehand) {
      await this.stagehand.close();
      this.stagehand = null;
    }
  }
}

// Export default instance creator
export function createStagehand(config?: StagehandConfig): StagehandWrapper {
  return new StagehandWrapper(config);
}
