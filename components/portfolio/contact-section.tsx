import { ButtonLink } from "@/components/ui/button";
import { Icon } from "./icons";
import { FaGithub } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa6";

export function ContactSection() {
  return (
    <section
      className="flex flex-col gap-4 rounded-2xl bg-[#171a2c] p-5 text-white shadow-lg sm:p-6 lg:flex-row lg:items-center lg:gap-5"
      id="contact"
    >
      <div className="flex items-center gap-3 lg:min-w-[300px]">
        <span className="grid size-10 shrink-0 place-items-center text-blue-300">
          <Icon name="mail" className="size-6" />
        </span>
        <div>
          <h2 className="text-base font-bold">Let’s work together.</h2>
          <p className="text-xs text-slate-300">
            Have a project or opportunity? Feel free to get in touch.
          </p>
        </div>
      </div>
      <span
        className="hidden h-10 w-px shrink-0 bg-white/25 lg:block"
        aria-hidden="true"
      />
      <div className="grid gap-3 border-t border-white/20 pt-4 text-[11px] text-slate-200 sm:grid-cols-2 lg:flex lg:flex-1 lg:flex-wrap lg:items-center lg:gap-x-5 lg:gap-y-2 lg:border-0 lg:pt-0">
        <a
          className="inline-flex items-center gap-2"
          href="mailto:vinhthanhnguyen12122004@gmail.com"
          title="vinhthanhnguyen12122004@gmail.com"
        >
          <Icon name="mail" className="size-4 shrink-0" />
          <span className="truncate">vinhthanhnguyen12122004@gmail.com</span>
        </a>
        <a
          className="inline-flex items-center gap-2"
          href="https://github.com/thzinhIT"
          target="_blank"
          rel="noreferrer"
        >
          <FaGithub
            className="size-4 shrink-0"
            color="currentColor"
            title="GitHub"
          />
          github.com/thzinhIT
        </a>
        <a
          className="inline-flex items-center gap-2"
          href="https://www.linkedin.com/in/thanh-vinh-dev/"
          target="_blank"
          rel="noreferrer"
        >
          <FaLinkedin
            className="size-4 shrink-0"
            color="currentColor"
            title="LinkedIn"
          />
          linkedin.com/in/thanh-vinh-dev
        </a>
      </div>
      <ButtonLink
        className="self-end whitespace-nowrap bg-blue-600 text-white hover:bg-blue-500 lg:ml-0 lg:self-auto"
        href="mailto:vinhthanhnguyen12122004@gmail.com?subject=Let%E2%80%99s%20work%20together"
      >
        Send Message <Icon name="arrow" />
      </ButtonLink>
    </section>
  );
}
