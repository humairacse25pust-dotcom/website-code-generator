import { Check, Copy, Download } from "lucide-react";
import { useState, type ReactNode } from "react";

import { downloadTextFile } from "@/lib/assigntrack/assignment-utils";
import { SQL_SCHEMA } from "@/lib/assigntrack/source-pack";
import type { ToastType } from "@/lib/assigntrack/types";

type EntityName = "users" | "assignments";

interface Column {
  key: "PK" | "FK" | "UQ" | "";
  name: string;
  type: string;
}

const USER_COLUMNS: Column[] = [
  { key: "PK", name: "id", type: "INT UNSIGNED" },
  { key: "", name: "full_name", type: "VARCHAR(120)" },
  { key: "UQ", name: "email", type: "VARCHAR(160)" },
  { key: "", name: "student_id", type: "VARCHAR(40)" },
  { key: "", name: "department", type: "VARCHAR(120)" },
  { key: "", name: "semester", type: "VARCHAR(40)" },
  { key: "", name: "password_hash", type: "VARCHAR(255)" },
  { key: "", name: "created_at", type: "TIMESTAMP" },
  { key: "", name: "updated_at", type: "TIMESTAMP" },
];

const ASSIGNMENT_COLUMNS: Column[] = [
  { key: "PK", name: "id", type: "INT UNSIGNED" },
  { key: "FK", name: "user_id", type: "INT UNSIGNED" },
  { key: "", name: "title", type: "VARCHAR(180)" },
  { key: "", name: "subject", type: "VARCHAR(100)" },
  { key: "", name: "description", type: "TEXT" },
  { key: "", name: "deadline", type: "DATETIME" },
  { key: "", name: "status", type: "ENUM(...)" },
  { key: "", name: "priority", type: "ENUM(...)" },
  { key: "", name: "created_at", type: "TIMESTAMP" },
  { key: "", name: "updated_at", type: "TIMESTAMP" },
];

const MONO = "IBM Plex Mono, monospace";
const SANS = "Plus Jakarta Sans, sans-serif";

const KEY_COLORS: Record<Column["key"], string> = {
  PK: "#1d4ed8",
  FK: "#15803d",
  UQ: "#b45309",
  "": "#94a3b8",
};

interface EntityBoxProps {
  name: EntityName;
  role: string;
  columns: Column[];
  x: number;
  width: number;
  height: number;
  selected: boolean;
  onSelect: (name: EntityName) => void;
}

/** One table of the diagram: a dark header and one row per column. */
function EntityBox({ name, role, columns, x, width, height, selected, onSelect }: EntityBoxProps) {
  const right = x + width;
  return (
    <g
      onClick={() => onSelect(name)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(name);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Inspect the ${name} entity`}
      aria-pressed={selected}
      style={{ cursor: "pointer" }}
    >
      <rect
        x={x}
        y={42}
        width={width}
        height={height}
        rx={10}
        fill="#ffffff"
        stroke={selected ? "#1d4ed8" : "#cbd5e1"}
        strokeWidth={selected ? 2.5 : 1.5}
      />
      <path
        d={`M${x} 52 a10 10 0 0 1 10 -10 h${width - 20} a10 10 0 0 1 10 10 v38 h-${width} z`}
        fill={selected ? "#1e3a8a" : "#0f172a"}
      />
      <text x={x + 18} y={72} fontFamily={MONO} fontSize={14} fontWeight={600} fill="#ffffff">
        {name}
      </text>
      <text x={right - 18} y={72} textAnchor="end" fontFamily={SANS} fontSize={11} fill="#cbd5e1">
        {role}
      </text>
      {columns.map((column, index) => {
        const y = 114 + index * 25;
        return (
          <g key={column.name}>
            {index > 0 && (
              <line x1={x} y1={y - 16} x2={right} y2={y - 16} stroke="#f1f5f9" strokeWidth={1} />
            )}
            <text
              x={x + 18}
              y={y}
              fontFamily={MONO}
              fontSize={11}
              fontWeight={600}
              fill={KEY_COLORS[column.key]}
            >
              {column.key}
            </text>
            <text
              x={x + 46}
              y={y}
              fontFamily={MONO}
              fontSize={11.5}
              fontWeight={column.key ? 600 : 400}
              fill="#0f172a"
            >
              {column.name}
            </text>
            <text
              x={right - 18}
              y={y}
              textAnchor="end"
              fontFamily={MONO}
              fontSize={10.5}
              fill="#64748b"
            >
              {column.type}
            </text>
          </g>
        );
      })}
    </g>
  );
}

const Mono = ({ children }: { children: ReactNode }) => (
  <span className="font-mono">{children}</span>
);

interface ErDiagramViewProps {
  onNotify: (type: ToastType, text: string) => void;
}

export function ErDiagramView({ onNotify }: ErDiagramViewProps) {
  const [selected, setSelected] = useState<EntityName>("users");
  const [copied, setCopied] = useState(false);

  async function copySql() {
    try {
      await navigator.clipboard.writeText(SQL_SCHEMA);
      setCopied(true);
      onNotify("success", "SQL schema copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify("error", "Could not copy automatically. Use Download SQL instead.");
    }
  }

  function downloadSql() {
    downloadTextFile("student_task_management.sql", SQL_SCHEMA, "application/sql;charset=utf-8");
    onNotify("success", "Downloaded student_task_management.sql.");
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Database Design &amp; ER Diagram
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Relational schema for <Mono>student_task_management</Mono> showing entities, keys,
            normalization, and MySQL DDL.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={copySql}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied" : "Copy SQL"}</span>
          </button>
          <button
            type="button"
            onClick={downloadSql}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 px-3.5 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download .sql</span>
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Entity-Relationship Diagram (One-to-Many)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select an entity box to inspect its constraints below. One student owns zero or many
              assignments.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">1 : N · ON DELETE CASCADE</span>
        </div>
        <div className="p-4 sm:p-8 bg-slate-50/70 overflow-x-auto clean-scroll">
          <svg
            viewBox="0 0 880 390"
            className="w-full min-w-[680px] h-auto block mx-auto"
            role="group"
            aria-label="Entity Relationship Diagram linking users one-to-many with assignments"
          >
            <defs>
              <pattern id="erGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#e2e8f0" />
              </pattern>
            </defs>
            <rect width="880" height="390" fill="url(#erGrid)" rx="12" />

            {/* Relationship line: "exactly one" bars on the users side, crow's foot on assignments. */}
            <line x1="330" y1="112" x2="530" y2="112" stroke="#334155" strokeWidth="2" />
            <line x1="346" y1="100" x2="346" y2="124" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="354" y1="100" x2="354" y2="124" stroke="#1d4ed8" strokeWidth="2.2" />
            <circle cx="500" cy="112" r="6" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
            <line x1="506" y1="112" x2="530" y2="99" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="506" y1="112" x2="530" y2="112" stroke="#1d4ed8" strokeWidth="2.2" />
            <line x1="506" y1="112" x2="530" y2="125" stroke="#1d4ed8" strokeWidth="2.2" />
            <rect x="382" y="78" width="96" height="24" rx="6" fill="#ffffff" stroke="#cbd5e1" />
            <text
              x="430"
              y="94"
              textAnchor="middle"
              fontFamily={SANS}
              fontSize="12"
              fontWeight="600"
              fill="#0f172a"
            >
              owns (1 : N)
            </text>
            <text
              x="430"
              y="138"
              textAnchor="middle"
              fontFamily={MONO}
              fontSize="10.5"
              fill="#475569"
            >
              users.id = user_id
            </text>

            <EntityBox
              name="users"
              role="Parent Entity"
              columns={USER_COLUMNS}
              x={40}
              width={290}
              height={294}
              selected={selected === "users"}
              onSelect={setSelected}
            />
            <EntityBox
              name="assignments"
              role="Child Entity"
              columns={ASSIGNMENT_COLUMNS}
              x={530}
              width={310}
              height={319}
              selected={selected === "assignments"}
              onSelect={setSelected}
            />
          </svg>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Selected Entity: <span className="font-mono text-blue-700">{selected}</span>
          </h2>
          {selected === "users" ? (
            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <li>
                <strong>Primary Key:</strong> <Mono>id</Mono> uniquely identifies each registered
                student record.
              </li>
              <li>
                <strong>Unique Constraint:</strong> <Mono>email</Mono> prevents duplicate account
                registrations.
              </li>
              <li>
                <strong>Security:</strong> Stores only salted bcrypt hashes in{" "}
                <Mono>password_hash</Mono> (never plaintext passwords).
              </li>
              <li>
                <strong>Relationship:</strong> One row in <Mono>users</Mono> references zero, one,
                or many rows in <Mono>assignments</Mono>.
              </li>
            </ul>
          ) : (
            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <li>
                <strong>Primary Key:</strong> <Mono>id</Mono> uniquely identifies each academic task
                or submission.
              </li>
              <li>
                <strong>Foreign Key:</strong> <Mono>user_id</Mono> links strictly to{" "}
                <Mono>users.id</Mono> with <Mono>ON DELETE CASCADE</Mono>.
              </li>
              <li>
                <strong>Indexes:</strong> Composite index on <Mono>(user_id, deadline)</Mono> speeds
                up dashboard upcoming deadline queries.
              </li>
              <li>
                <strong>Domain Integrity:</strong> <Mono>ENUM</Mono> restricts status and priority
                values to valid academic states.
              </li>
            </ul>
          )}
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Database Normalization</h2>
          <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <li>
              <strong>1NF (Atomic Values):</strong> Every column stores a single indivisible value
              with no repeating assignment groups inside the student row.
            </li>
            <li>
              <strong>2NF (Full Functional Dependency):</strong> Both tables use single-column
              surrogate primary keys (<Mono>id</Mono>), eliminating partial dependencies.
            </li>
            <li>
              <strong>3NF (No Transitive Dependency):</strong> Student profile attributes live only
              in <Mono>users</Mono> rather than repeating inside each <Mono>assignments</Mono> row.
            </li>
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <span className="text-sm font-semibold text-slate-900 font-mono">
            database/student_task_management.sql
          </span>
          <span className="text-xs text-slate-500">MySQL 8 / MariaDB (XAMPP)</span>
        </div>
        <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-[420px] clean-scroll">
          <code>{SQL_SCHEMA}</code>
        </pre>
      </section>
    </div>
  );
}
