import { chromium } from "playwright";

let browser;

export const getBrowser = async () => {

  if (!browser) {

    browser = await chromium.launch({

      headless: true,

      args: [
        "--disable-blink-features=AutomationControlled",
        "--no-sandbox",
        "--disable-setuid-sandbox",
      ],
    });
  }

  return browser;
};