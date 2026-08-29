"use client";

import { useEffect, useRef, useState } from "react";
import { type Folder } from "@/lib/schema";
import { FOLDER_ORDER, type OSProject } from "@/lib/osData";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/content/links";

const PROMPT = "raha@rahatoon";

type Line = { kind: "input" | "output"; text: string };

/** A small window, matching the menu bar mark. */
const NEOFETCH_ART = [
  "   +--------------------+   ",
  "   |  o  o  o           |   ",
  "   +--------------------+   ",
  "   |                    |   ",
  "   |     R A H A        |   ",
  "   |     T O O N        |   ",
  "   |                    |   ",
  "   +--------------------+   ",
];

type Props = {
  projects: OSProject[];
  onOpen: (project: OSProject) => void;
};

export function Terminal({ projects, onOpen }: Props) {
  const [cwd, setCwd] = useState<Folder | null>(null);
  const [lines, setLines] = useState<Line[]>([
    { kind: "output", text: "Rahatoon shell. Type help to get started." },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const path = cwd ? `~/${cwd}` : "~";

  const run = (raw: string) => {
    const input = raw.trim();
    const out: string[] = [];
    const [command, ...args] = input.split(/\s+/);
    const arg = args.join(" ");

    switch (command) {
      case "":
        break;
      case "help":
        out.push(
          "Available commands:",
          "  ls                list this folder",
          "  cd <folder>       change folder, cd .. to go up",
          "  open <slug>       open a project window",
          "  whoami            who this is",
          "  cv                open the CV",
          "  contact           how to get in touch",
          "  neofetch          system information",
          "  clear             clear the screen",
        );
        break;
      case "ls": {
        if (cwd) {
          const inFolder = projects.filter(
            (p) => p.folder === cwd || p.secondaryFolders?.includes(cwd),
          );
          out.push(...inFolder.map((p) => p.slug));
        } else {
          out.push(...FOLDER_ORDER.map((f) => `${f}/`));
        }
        break;
      }
      case "cd": {
        if (!arg || arg === "~" || arg === "/") {
          setCwd(null);
          break;
        }
        if (arg === "..") {
          setCwd(null);
          break;
        }
        const target = arg.replace(/\/$/, "") as Folder;
        if (FOLDER_ORDER.includes(target)) setCwd(target);
        else out.push(`cd: no such folder: ${arg}`);
        break;
      }
      case "open": {
        const project = projects.find((p) => p.slug === arg);
        if (!project) {
          out.push(`open: no project with slug: ${arg || "(none given)"}`);
          break;
        }
        onOpen(project);
        out.push(`Opening ${project.title}`);
        break;
      }
      case "whoami":
        out.push(
          "Raha Khodabakhshi",
          "Experience and Immersive Environments Designer, Amsterdam.",
          "Communication and Multimedia Design at Hogeschool van Amsterdam.",
          "Project Coordinator at SESI.",
          "Immersive installation, creative technology, graphic design, costume.",
        );
        break;
      case "cv":
        out.push("Opening /cv");
        window.open("/cv", "_blank", "noopener");
        break;
      case "contact":
        out.push(
          CONTACT_EMAIL,
          ...SOCIAL_LINKS.map((link) => `${link.label}: ${link.url}`),
        );
        break;
      case "clear":
        setLines([]);
        return;
      case "neofetch": {
        const stats = [
          `${PROMPT}`,
          "-----------------------",
          "OS: Rahatoon (portfolio simulation)",
          "Shell: rahatoon-zsh",
          `Projects: ${projects.length}`,
          `Folders: ${FOLDER_ORDER.length}`,
          `Hero projects: ${projects.filter((p) => p.isHero).length}`,
          `Exhibited: ${projects.filter((p) => p.status === "exhibited").length}`,
        ];
        const rows = Math.max(NEOFETCH_ART.length, stats.length);
        for (let i = 0; i < rows; i++) {
          out.push(`${(NEOFETCH_ART[i] ?? "").padEnd(30)}${stats[i] ?? ""}`);
        }
        break;
      }
      case "sudo":
        out.push("Nice try. This portfolio has exactly one superuser and she is busy building.");
        break;
      case "pwd":
        out.push(path);
        break;
      default:
        out.push(`zsh: command not found: ${command}`);
    }

    setLines((prev) => [
      ...prev,
      { kind: "input", text: `${PROMPT} ${path} % ${input}` },
      ...out.map((text) => ({ kind: "output" as const, text })),
    ]);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      run(value);
      if (value.trim()) setHistory((prev) => [...prev, value.trim()]);
      setHistoryIndex(null);
      setValue("");
      return;
    }
    // Up and down walk the command history.
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next] ?? "");
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setValue("");
        return;
      }
      setHistoryIndex(next);
      setValue(history[next] ?? "");
    }
  };

  return (
    <div
      ref={scrollRef}
      onClick={() => inputRef.current?.focus()}
      className="h-full overflow-auto bg-[#121212] p-3 font-mono text-2xs leading-[1.5] text-[#e6e6e6]"
    >
      <div role="log" aria-label="Terminal output">
        {lines.map((line, index) => (
          <pre
            key={index}
            className={`whitespace-pre-wrap break-words ${
              line.kind === "input" ? "text-[#8fb0f5]" : ""
            }`}
          >
            {line.text}
          </pre>
        ))}
      </div>

      <div className="flex gap-1.5">
        <label htmlFor="terminal-input" className="shrink-0 text-[#7fd6c4]">
          {PROMPT} {path} %
        </label>
        <input
          id="terminal-input"
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent font-mono text-2xs text-[#e6e6e6] outline-none"
          aria-label="Terminal input"
        />
      </div>
    </div>
  );
}
