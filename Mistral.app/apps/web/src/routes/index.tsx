import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";

import { useAppName } from "../app-name";
import { env } from "../env";
import { useRootScreens } from "../root-screens";
import type { StarterScreenProps } from "../root-screens";

const STARTER_PATHS = {
  // i18n-exempt: a path
  file: "apps/web/src/routes/index.tsx",
  // i18n-exempt: a path
  directory: "apps/web/src/routes/",
};

const ChatBox = () => {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");

  const send = async () => {
    if (!message.trim()) return;
    setState("sending");
    setReply("");
    try {
      const base = env.VITE_API_URL.replace(/\/+$/u, "");
      const res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { reply: string };
      setReply(data.reply);
      setState("idle");
    } catch (error) {
      setReply(String(error));
      setState("error");
    }
  };

  return (
    <section className="mt-6 flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Message the model…"
          className="w-full rounded border border-current px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={send}
          disabled={state === "sending"}
          className="w-fit rounded border border-current px-4 py-2 text-sm hover:bg-black/5 disabled:opacity-50"
        >
          {state === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
      {reply && (
        <p className="whitespace-pre-wrap rounded bg-black/5 p-3 text-sm">{reply}</p>
      )}
      {state === "error" && !reply && <p className="text-sm">Request failed.</p>}
    </section>
  );
};

const PlainStarter = ({ texts, appName, paths }: StarterScreenProps) => (
  <main className="mx-auto flex min-h-full max-w-2xl flex-col justify-center gap-2 p-8">
    <p className="text-sm">{texts.starterEyebrow}</p>
    <h1 className="text-3xl font-semibold">{appName}</h1>
    <p>
      {texts.starterHint({
        // Paths read left to right in any language.
        file: <code dir="ltr">{paths.file}</code>,
        directory: <code dir="ltr">{paths.directory}</code>,
      })}
    </p>
    <ChatBox />
  </main>
);

/** The starter page: the contributed screen when there is one (`root-screens.tsx`), else a plain one. */
const Home = () => {
  const appName = useAppName();
  const { screens, texts } = useRootScreens();
  const Screen = screens.Starter ?? PlainStarter;

  return <Screen texts={texts} appName={appName} paths={STARTER_PATHS} />;
};

export const Route = createFileRoute("/")({
  beforeLoad: ({ context }) => {
    const to = context.landingPath();

    if (to !== undefined && to !== "" && to !== "/") {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router's redirect is thrown, by design
      throw redirect({ href: to });
    }
  },
  component: Home,
});
