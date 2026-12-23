import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

type Params = Record<string, unknown>;
interface Reply {
  id?: number;
  method?: string;
  params?: {
    entry?: { level: string; text: string; url?: string };
    exceptionDetails?: { text: string };
  };
  result?: unknown;
  error?: { message: string };
}
interface Evaluation {
  result: { value?: unknown };
  exceptionDetails?: { text: string; exception?: { description?: string } };
}

/** One browser tab, controlled through the Chrome DevTools Protocol. */
export interface Tab {
  /** Runs a function in the page. It cannot use variables from outside, except its arguments. */
  run<T, A extends unknown[]>(inPage: (...args: A) => T | Promise<T>, ...args: A): Promise<T>;
  /** Repeats a function in the page until it returns something truthy. */
  waitFor<T, A extends unknown[]>(
    label: string,
    inPage: (...args: A) => T,
    ...args: A
  ): Promise<NonNullable<T>>;
  send(method: string, params?: Params): Promise<unknown>;
  /** Errors from the console, the network and the security policy. */
  errors: string[];
}

/** Starts Chrome with an empty profile, passes one tab to `use`, and always cleans up. */
export async function withChrome(executable: string, use: (tab: Tab) => Promise<void>) {
  const profile = await mkdtemp(join(tmpdir(), "von-falk-"));
  const chrome = spawn(
    executable,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--remote-allow-origins=*",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let socket: WebSocket | undefined;
  try {
    let port = 0;
    for (let attempt = 0; attempt < 300 && !port; attempt++) {
      if (chrome.exitCode !== null) throw new Error("Chrome stopped while starting");
      const file = await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "");
      port = Number(file.split("\n")[0]);
      if (!port) await delay(100);
    }
    const response = await fetch(`http://127.0.0.1:${port}/json/list`);
    const targets = (await response.json()) as { type: string; webSocketDebuggerUrl: string }[];
    const target = targets.find(({ type }) => type === "page");
    if (!target) throw new Error("Chrome opened no page");
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await use(await connect(socket));
  } finally {
    socket?.close();
    chrome.kill();
    await delay(200);
    await rm(profile, { recursive: true, force: true, maxRetries: 6, retryDelay: 300 });
  }
}

async function connect(socket: WebSocket): Promise<Tab> {
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  const waiting = new Map<number, (reply: Reply) => void>();
  const errors: string[] = [];
  socket.addEventListener("message", ({ data }) => {
    const reply = JSON.parse(String(data)) as Reply;
    if (reply.id !== undefined) waiting.get(reply.id)?.(reply);
    const { entry, exceptionDetails } = reply.params ?? {};
    if (entry?.level === "error") errors.push(`${entry.text} ${entry.url ?? ""}`);
    if (reply.method === "Runtime.exceptionThrown" && exceptionDetails)
      errors.push(exceptionDetails.text);
  });

  let sequence = 0;
  const send: Tab["send"] = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++sequence;
      waiting.set(id, ({ result, error }) => {
        waiting.delete(id);
        if (error) reject(new Error(`${method}: ${error.message}`));
        else resolve(result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });

  const run: Tab["run"] = async <T, A extends unknown[]>(
    inPage: (...args: A) => T | Promise<T>,
    ...args: A
  ) => {
    const { result, exceptionDetails } = (await send("Runtime.evaluate", {
      expression: `(${inPage.toString()})(...${JSON.stringify(args)})`,
      awaitPromise: true,
      returnByValue: true,
    })) as Evaluation;
    if (exceptionDetails)
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value as T;
  };

  const waitFor: Tab["waitFor"] = async <T, A extends unknown[]>(
    label: string,
    inPage: (...args: A) => T,
    ...args: A
  ) => {
    for (let attempt = 0; attempt < 80; attempt++) {
      // A navigation can replace the page while the function runs.
      const value = await run(inPage, ...args).catch(() => undefined);
      if (value) return value;
      await delay(100);
    }
    throw new Error(`Timed out: ${label}`);
  };

  for (const domain of ["Page", "Runtime", "Log"]) await send(`${domain}.enable`);
  return { run, waitFor, send, errors };
}
