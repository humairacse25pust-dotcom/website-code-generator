import { Check, Copy, Download, FileCode2, Folder } from "lucide-react";
import { useState } from "react";

import { downloadTextFile } from "@/lib/assigntrack/assignment-utils";
import { SETUP_STEPS, SOURCE_FILES, type SourceFile } from "@/lib/assigntrack/source-pack";
import type { ToastType } from "@/lib/assigntrack/types";

const FOLDERS = Array.from(new Set(SOURCE_FILES.map((file) => file.folder)));

/** Every file of the pack joined into one text file, each under a banner with its path. */
function bundleAllFiles(files: SourceFile[]): string {
  return files
    .map(
      (file) => `/* =========================================================
   FILE: ${file.path}
   ========================================================= */

${file.content}`,
    )
    .join("\n\n");
}

interface SourcePackViewProps {
  onNotify: (type: ToastType, text: string) => void;
}

export function SourcePackView({ onNotify }: SourcePackViewProps) {
  const [selectedPath, setSelectedPath] = useState(SOURCE_FILES[0]?.path ?? "");
  const [copied, setCopied] = useState(false);
  const file = SOURCE_FILES.find((candidate) => candidate.path === selectedPath) ?? SOURCE_FILES[0];

  if (!file) return null;

  async function copyFile(target: SourceFile) {
    try {
      await navigator.clipboard.writeText(target.content);
      setCopied(true);
      onNotify("success", `Copied ${target.path}.`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify("error", "Clipboard copy failed. Use Download File instead.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            PHP, MySQL &amp; XAMPP Source Pack
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete university course deliverables organized into the required folder structure.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            downloadTextFile(
              "student-task-management-php-bundle.txt",
              bundleAllFiles(SOURCE_FILES),
            );
            onNotify("success", "Downloaded complete PHP & MySQL source bundle.");
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 px-3.5 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Download All Files (.txt)</span>
        </button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 p-4 overflow-y-auto clean-scroll max-h-[320px] lg:max-h-[620px]">
          <p className="text-xs font-medium text-slate-500 mb-3 px-2">Project Folder Structure</p>
          <div className="space-y-4">
            {FOLDERS.map((folder) => (
              <div key={folder}>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 px-2 mb-1">
                  <Folder className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">
                    {folder === "root" ? "student-task-management/" : folder}
                  </span>
                </div>
                <div className="space-y-0.5 pl-3">
                  {SOURCE_FILES.filter((candidate) => candidate.folder === folder).map(
                    (candidate) => {
                      const active = candidate.path === file.path;
                      return (
                        <button
                          key={candidate.path}
                          type="button"
                          onClick={() => setSelectedPath(candidate.path)}
                          aria-current={active ? "true" : undefined}
                          className={`w-full flex items-center gap-2 text-left rounded-md px-2.5 py-1.5 text-xs font-mono transition-colors ${
                            active
                              ? "bg-blue-50 text-blue-700 font-medium"
                              : "text-slate-700 hover:bg-slate-200/60"
                          }`}
                        >
                          <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-70" />
                          <span className="truncate">{candidate.name}</span>
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <div className="lg:col-span-8 xl:col-span-9 flex flex-col min-w-0">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <p className="text-sm font-semibold font-mono text-slate-900 truncate">{file.path}</p>
              <p className="text-xs text-slate-500 mt-0.5">{file.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copyFile(file)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile(file.name, file.content);
                  onNotify("success", `Downloaded ${file.name}.`);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
          <pre className="flex-1 p-5 bg-slate-950 text-slate-100 text-xs font-mono leading-relaxed overflow-auto max-h-[540px] clean-scroll m-0">
            <code>{file.content}</code>
          </pre>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Step-by-Step XAMPP &amp; phpMyAdmin Setup Guide
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Run the PHP + MySQL version locally for your Web Engineering course submission.
          </p>
        </div>
        <ol className="divide-y divide-slate-100">
          {SETUP_STEPS.map((step) => (
            <li key={step.title} className="px-6 py-4">
              <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-3">
          Included Security Safeguards
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
          <p>· Parameterized PDO prepared statements block SQL injection.</p>
          <p>
            · Password hashing uses PHP <span className="font-mono text-xs">password_hash()</span>{" "}
            and <span className="font-mono text-xs">password_verify()</span>.
          </p>
          <p>
            · Every query checks <span className="font-mono text-xs">AND user_id = :user_id</span>{" "}
            for strict ownership isolation.
          </p>
          <p>
            · Output escaping via <span className="font-mono text-xs">htmlspecialchars()</span>{" "}
            prevents cross-site scripting.
          </p>
          <p>
            · CSRF tokens protect registration, login, create, update, and POST-only delete forms.
          </p>
          <p>· Session regeneration on login prevents session fixation attacks.</p>
        </div>
      </section>
    </div>
  );
}
