import { Page } from '@playwright/test';

export interface Credentials {
  username: string;
  password: string;
}


export async function getStandardUserCredentials(page: Page): Promise<Credentials> {
  const envUser = process.env.SAUCE_USERNAME;
  const envPassword = process.env.SAUCE_PASSWORD;
  if (envUser && envPassword) {
    return { username: envUser, password: envPassword };
  }

  // data-test attributes first, legacy id/class as a fallback.
  const usernamesBlock = page.locator('[data-test="login-credentials"], #login_credentials').first();
  const passwordBlock = page.locator('[data-test="login-password"], .login_password').first();
  await usernamesBlock.waitFor();

  const usernames = splitLines(await usernamesBlock.innerText()).filter(
    (line) => !/accepted usernames/i.test(line),
  );
  const standardUser = usernames.find((name) => /^standard/i.test(name));
  if (!standardUser) {
    throw new Error(`No standard user found on the login page. Saw: ${usernames.join(', ')}`);
  }

  const passwordLines = splitLines(await passwordBlock.innerText()).filter(
    (line) => !/password for all users/i.test(line),
  );
  const password = passwordLines[0];
  if (!password) {
    throw new Error('Could not read the shared password from the login page');
  }

  return { username: standardUser, password };
}

function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
