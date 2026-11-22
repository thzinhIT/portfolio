"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button, ButtonLink } from "@/components/ui/button";
import { navigationLinks } from "@/data/portfolio";
import { Icon } from "./icons";

export function Header() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = "light";
    localStorage.setItem("vinh-theme", "light");
    window.dispatchEvent(new Event("portfolio-theme-change"));
  }, []);

  function toggleTheme() {
    const nextTheme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("vinh-theme", nextTheme);
    window.dispatchEvent(new Event("portfolio-theme-change"));
    setDark(!dark);
  }

  return (
    <header
      className="sticky top-0 z-[9999] isolate flex h-[66px] items-center justify-between border-b border-slate-200/70 bg-white sm:h-[76px] dark:border-slate-800/70 dark:bg-[#11131b]"
      style={{
        backgroundColor: dark ? "#11131b" : "#ffffff",
        opacity: 1,
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      }}
    >
      <a
        className="inline-flex items-center gap-2.5 text-[17px] font-extrabold tracking-tight"
        href="#top"
        aria-label="Vinh Dev home"
      >
        <Image
          src={dark ? "/logo-dark.webp" : "/logo.webp"}
          alt=""
          width={44}
          height={44}
          priority
          className="size-11 rounded-full object-cover"
        />
        <span>Vinh.Dev</span>
      </a>
      <nav
        className={`${menuOpen ? "flex" : "hidden"} absolute left-[-20px] right-[-20px] top-full flex-col border-b border-slate-200 bg-white px-5 pb-4 shadow-lg dark:border-slate-800 dark:bg-[#11131b] sm:static sm:ml-auto sm:mr-8 sm:flex sm:flex-row sm:items-center sm:gap-5 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none lg:mr-16 lg:gap-9`}
        aria-label="Main navigation"
      >
        {navigationLinks.map((link) => (
          <a
            className="border-b border-slate-100 py-3 text-sm font-semibold hover:text-blue-600 dark:border-slate-800 sm:border-0 sm:py-0 "
            key={link}
            href={`#${link.toLowerCase()}`}
            onClick={() => setMenuOpen(false)}
          >
            {link}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2.5">
        <Button
          variant="outline"
          size="icon"
          className="rounded-full"
          onClick={toggleTheme}
          aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
        >
          <Icon name={dark ? "sun" : "moon"} />
        </Button>
        <ButtonLink
          size="sm"
          className="bg-[#171a2c] text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900"
          href="/cv-nguyen-thanh-vinh.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="eye" />{" "}
          <span className="hidden sm:inline">View CV</span>
        </ButtonLink>
        <Button
          variant="ghost"
          size="icon"
          className="flex flex-col gap-1.5 sm:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span className="h-0.5 w-5 bg-current" />
          <span className="h-0.5 w-5 bg-current" />
        </Button>
      </div>
    </header>
  );
}

