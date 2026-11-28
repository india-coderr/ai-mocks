"use client";

import { SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs";
import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", activePath: "/dashboard" },
  { href: "/about", label: "Questions", activePath: "/about" },
  { href: "/dashboard/pricing", label: "Pricing", activePath: "/dashboard/pricing" },
  { href: "#", label: "How it works?", activePath: "/how" },
];

function NavLinks({ path = "" }) {
  return (
    <ul className="flex items-center gap-12 justify-between p-2">
      {navItems.map((item) => (
        <li
          key={item.label}
          className={`cursor-pointer hover:text-blue-600 hover:font-bold transition-all duration-300 dark:hover:text-blue-300 ${path === item.activePath ? "text-blue-600 font-bold" : ""
            }`}
        >
          <Link href={item.href}>{item.label}</Link>
        </li>
      ))}
    </ul>
  );
}

function HeaderNav() {
  const path = usePathname();

  useEffect(() => {
    console.log(path);
  }, [path]);

  return <NavLinks path={path} />;
}

export default function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-zinc-900 dark:text-zinc-100 hover:opacity-90 transition">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="26"
          height="26"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          className="text-[#4845d2] shrink-0"
        >
          <defs>
            <mask id="SVGU1VKibWi">
              <g fill="none">
                <path
                  fill="#fff"
                  stroke="#fff"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="4"
                  d="m9 14l-5 6.07S5.85 27.035 11 32c9.89 9.533 24.334 3.303 30-1c5.357-4.37 2.717-5.332 1-5l-5 1c9.065-14.301 6.575-15.828 4-15l-9 4c-5.769 3.177-8.5 1.5-10 0l-3-3c-4.5-4-8.97-.16-10 1"
                />
                <circle cx="14" cy="20" r="2" fill="#000" />
              </g>
            </mask>
          </defs>
          <path fill="currentColor" d="M0 0h48v48H0z" mask="url(#SVGU1VKibWi)" />
        </svg>
        <span>AI Mock-Bird</span>
      </Link>

      <Suspense fallback={<NavLinks />}>
        <HeaderNav />
      </Suspense>

      <Suspense fallback={<div className="h-8 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />}>
        <div className="flex items-center gap-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="px-4 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white transition">
                Sign In
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition shadow-sm cursor-pointer">
                Sign Up
              </button>
            </SignUpButton>
          </Show>

          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </Suspense>
    </header>
  );
}
