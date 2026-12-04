"use client";

import emailjs from "@emailjs/browser";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { sectionTitleImageClassName } from "@/lib/section-title-image";
import { emailJsConfig, buildEmailJsTemplateParams, emailJsTemplateFields } from "@/config/email";
import type { SiteMeta } from "@/lib/types";

type ContactSectionProps = {
  site: SiteMeta;
};

function toMailtoHref(args: { to: string; subject: string; body: string }) {
  const params = new URLSearchParams({
    subject: args.subject,
    body: args.body,
  });
  return `mailto:${args.to}?${params.toString()}`;
}

type FormStatus = "idle" | "sending" | "success" | "error";

/** Technical detail for the console only; visitors see a plain message. */
function emailJsErrorText(err: unknown): string {
  if (err && typeof err === "object" && "text" in err) {
    return String((err as { text: string }).text);
  }
  if (err instanceof Error) return err.message;
  return String(err);
}

export function ContactSection({ site }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");

  const successRef = useRef<HTMLParagraphElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    emailjs.init(emailJsConfig.publicKey);
  }, []);

  const mailtoHref = useMemo(() => {
    const trimmedName = name.trim() || "Anonymous";
    const trimmedEmail = email.trim() || "Not provided";
    const trimmedMessage = message.trim();

    return toMailtoHref({
      to: site.email,
      subject: `Portfolio inquiry — ${trimmedName}`,
      body: [
        `Name: ${trimmedName}`,
        `Email: ${trimmedEmail}`,
        "",
        trimmedMessage || "(No message)",
      ].join("\n"),
    });
  }, [email, message, name, site.email]);

  const scrollToRef = useCallback((el: HTMLElement | null) => {
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);

  const onSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setStatus("sending");

    const templateParams = buildEmailJsTemplateParams({
      name,
      email,
      message,
    });

    try {
      await emailjs.send(
        emailJsConfig.serviceId,
        emailJsConfig.templateId,
        templateParams,
        { publicKey: emailJsConfig.publicKey },
      );
      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
      requestAnimationFrame(() => scrollToRef(successRef.current));
    } catch (err) {
      // Fields stay filled, so the email fallback below carries the visitor's message.
      console.error("Contact form failed to send:", emailJsErrorText(err));
      setStatus("error");
      requestAnimationFrame(() => scrollToRef(errorRef.current));
    }
  };

  return (
    <Section id="contact" ariaLabelledby="contact-title" tone="light">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div>
            <h2
              id="contact-title"
              data-reveal
              className="relative m-0 mb-4 p-0 font-[inherit] font-normal leading-none"
            >
              <Image
                src="/images/contact.png"
                alt="Contact"
                width={640}
                height={128}
                sizes="(min-width: 1024px) 40vw, 90vw"
                className={`block ${sectionTitleImageClassName}`}
              />
            </h2>
            <p className="text-balance text-3xl font-semibold text-foreground sm:text-4xl">
              Got footage that needs editing?
            </p>
            <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
              Tell me what the video is for, where it will be posted and when
              you need it. I’ll reply by email with how I would edit it.
            </p>

            <div className="mt-8 flex flex-col gap-2 text-sm text-muted sm:text-base">
              <a
                className="w-fit underline-offset-4 hover:underline"
                href={`mailto:${site.email}`}
              >
                {site.email}
              </a>
              <a
                className="w-fit underline-offset-4 hover:underline"
                href={`tel:${site.phoneHref}`}
              >
                {site.phoneDisplay}
              </a>
              <a
                className="w-fit underline-offset-4 hover:underline"
                href={site.linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              <p>{site.location}, on-site or remote</p>
            </div>
          </div>

          <form
            id="contact-form"
            onSubmit={onSubmit}
            className="flex flex-col gap-4"
          >
            <p
              ref={successRef}
              role="status"
              aria-live="polite"
              className={[
                "status-in rounded border border-foreground/20 bg-surface px-4 py-3 text-sm text-foreground",
                status === "success" ? "" : "hidden",
              ].join(" ")}
            >
              Message sent. I’ll reply to the email you gave.
            </p>

            <div
              ref={errorRef}
              role="alert"
              aria-live="assertive"
              className={[
                "status-in flex flex-col gap-3 rounded border border-red-600/40 bg-surface px-4 py-3 text-sm text-red-700",
                status === "error" ? "" : "hidden",
              ].join(" ")}
            >
              <p>
                The form couldn’t send your message. Your text is still here:
                send it by email instead and it reaches me the same way.
              </p>
              <a
                href={mailtoHref}
                className="inline-flex w-fit items-center justify-center bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
              >
                Send it by email
              </a>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-foreground">Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                name={emailJsTemplateFields.name}
                autoComplete="name"
                placeholder="Your name"
                className="w-full border border-foreground/15 bg-surface px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-foreground focus-visible:ring-2 focus-visible:ring-foreground/25"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-foreground">Email</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                name={emailJsTemplateFields.email}
                autoComplete="email"
                required
                placeholder="you@example.com"
                className="w-full border border-foreground/15 bg-surface px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-foreground focus-visible:ring-2 focus-visible:ring-foreground/25"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-foreground">
                Message
              </span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                name={emailJsTemplateFields.message}
                required
                rows={6}
                placeholder="Example: 5 UGC ads for a perfume launch, from raw phone footage, needed in two weeks"
                className="w-full resize-none border border-foreground/15 bg-surface px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-foreground focus-visible:ring-2 focus-visible:ring-foreground/25"
              />
            </label>

            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex min-h-13 min-w-[min(100%,16rem)] items-center justify-center border border-foreground/35 px-10 py-4 text-center text-sm font-medium text-foreground transition-colors enabled:hover:bg-foreground enabled:hover:text-background disabled:cursor-not-allowed disabled:opacity-70"
              >
                {status === "sending" ? (
                  <span className="inline-flex items-center gap-2">
                    <svg
                      className="size-4 shrink-0 animate-spin text-current"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      aria-hidden
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Sending…
                  </span>
                ) : (
                  "Send my project"
                )}
              </button>
              <a
                href={mailtoHref}
                className="text-sm text-muted underline-offset-4 hover:underline"
              >
                Email me directly
              </a>
            </div>
          </form>
        </div>
      </Container>
    </Section>
  );
}
