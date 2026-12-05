"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FlaskConical, MessageSquareText, Scale, KeyRound } from "lucide-react";
import { forgetKey, useApiKey } from "@/lib/apiKey";

const NAV = [
  { href: "/", label: "Check-in", icon: MessageSquareText },
  { href: "/notebook", label: "Notebook", icon: BookOpen },
  { href: "/review", label: "Blind review", icon: Scale },
  { href: "/evals", label: "Evals", icon: FlaskConical },
];

export default function Rail() {
  const path = usePathname();
  const key = useApiKey();
  return (
    <nav className="rail" aria-label="Main">
      <Link href="/" className="brand">
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden>
          <rect x="3" y="3" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <path d="M9 21 L14 11 L18 17 L23 9" fill="none" stroke="#9fa3ff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>
          Candor
          <small>an honest coach for founders</small>
        </span>
      </Link>
      <ul>
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined}>
                <Icon size={17} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="railkey">
        <KeyRound size={14} aria-hidden />
        {key ? (
          <p>
            Gemini key <span className="num">····{key.slice(-4)}</span>
            <br />
            Goes from this browser to Google only.{" "}
            <button type="button" className="raillink" onClick={forgetKey}>
              Forget key
            </button>
          </p>
        ) : (
          <p>No Gemini key yet. Candor has no AI key of its own; you bring yours.</p>
        )}
      </div>
    </nav>
  );
}
