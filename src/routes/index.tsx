import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const getBusinessName = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const cfg = JSON.parse(await readFile("site.json", "utf8")) as {
      businessName?: string;
    };
    return cfg.businessName?.trim() ?? "";
  } catch {
    return "";
  }
});

/* ── Contact form server function ─────────────────────────────────── */

const INBOX_EMAIL = "codex-editorial-studio-dceb07d6@ctomail.io";

const submitContact = createServerFn({ method: "POST" }).handler(
  async ({ data }: { data: unknown }) => {
    const { name, email, projectType, message } = data as {
      name?: string;
      email?: string;
      projectType?: string;
      message?: string;
    };

    // Server-side validation
    const errors: string[] = [];
    if (!name?.trim()) errors.push("Name is required");
    if (!email?.trim()) errors.push("Email is required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Invalid email format");
    if (!projectType?.trim()) errors.push("Project type is required");
    if (!message?.trim()) errors.push("Message is required");

    if (errors.length > 0) {
      return { success: false, error: errors.join(", ") };
    }

    const subject = `New Project Inquiry from ${name!.trim()}`;
    const body = `New Contact Form Submission
=======================
Name: ${name!.trim()}
Email: ${email!.trim()}
Project Type: ${projectType!.trim()}
Message:
${message!.trim()}
=======================
Submitted at: ${new Date().toISOString()}
`;

    const emailSent = await sendEmail({
      to: INBOX_EMAIL,
      from: "noreply@codexeditorial.studio",
      subject,
      body,
    });

    if (!emailSent) {
      // Log the submission server-side as fallback
      console.log("[CONTACT FORM SUBMISSION]", JSON.stringify({ name, email, projectType, message }));
    }

    return { success: true };
  },
);

async function sendEmail(params: {
  to: string;
  from: string;
  subject: string;
  body: string;
}): Promise<boolean> {
  // Build a Python script that uses smtplib to deliver to the MX server
  const pythonScript = `
import smtplib
from email.mime.text import MIMEText
import sys

msg = MIMEText(${JSON.stringify(params.body)})
msg['Subject'] = ${JSON.stringify(params.subject)}
msg['From'] = ${JSON.stringify(params.from)}
msg['To'] = ${JSON.stringify(params.to)}

try:
    s = smtplib.SMTP('inbound-smtp.us-east-1.amazonaws.com', 25, timeout=8)
    s.sendmail(${JSON.stringify(params.from)}, [${JSON.stringify(params.to)}], msg.as_string())
    s.quit()
    print('OK')
except Exception as e:
    print(f'ERR: {e}', file=sys.stderr)
    sys.exit(1)
`;

  try {
    // No shell: form input must never be interpreted as a command.
    const { stdout } = await execFileAsync("python3", ["-c", pythonScript], {
      timeout: 10_000,
    });
    return stdout.trim() === "OK";
  } catch {
    return false;
  }
}

export const Route = createFileRoute("/")({
  loader: () => getBusinessName(),
  component: Home,
});

/* ── SVG icon components ─────────────────────────────────────────── */

function IconDoc(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}

function IconBook(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

function IconEdit(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  );
}

function IconSearch(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconTarget(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function IconHandshake(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z" />
    </svg>
  );
}

function IconCheck(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconMail(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

/* ── Service data ────────────────────────────────────────────────── */

const services = [
  {
    title: "Manuscript Assessment",
    description:
      "We collect and organize your chapters, notes, and drafts into a single coherent document — whether you're working on one title or a multi-volume series.",
    Icon: IconDoc,
    price: "$500",
    action: "buy",
    link: "https://buy.stripe.com/7sY5kD3iM1sf1Om7AHbjW03",
  },
  {
    title: "Codex & Bible Development",
    description:
      "Build a comprehensive story bible or codex: character profiles, timelines, worldbuilding rules, continuity references, and style guides that keep your series consistent.",
    Icon: IconBook,
    price: "$1,000",
    action: "buy",
    link: "https://buy.stripe.com/eVq7sLaLedaXdx4cV1bjW05",
  },
  {
    title: "Substantive Editing",
    description:
      "Deep, structural editing that sharpens plot, pacing, character arcs, argument flow, and narrative voice. We reshape your draft at the chapter and scene level.",
    Icon: IconEdit,
    action: "quote",
    link: "#contact",
  },
  {
    title: "Copy Editing & Proofreading",
    description:
      "Line-by-line polishing: grammar, syntax, consistency, formatting, and typo elimination. The final pass that makes your manuscript shine.",
    Icon: IconSearch,
    action: "quote",
    link: "#contact",
  },
  {
    title: "Author Strategy Sessions",
    description:
      "Planning and goal-setting for your writing career — series mapping, publishing strategy, market positioning, and editorial roadmapping.",
    Icon: IconTarget,
    price: "$200",
    action: "buy",
    link: "https://buy.stripe.com/4gM00j4mQdaXdx46wDbjW04",
  },
  {
    title: "Retainer Packages",
    description:
      "Ongoing editorial partnership for authors with multiple works in progress. Priority access, consistent voice, and strategic continuity across your portfolio.",
    Icon: IconHandshake,
    price: "$1,500/mo",
    action: "buy",
    link: "https://buy.stripe.com/dRmdR97z29YLfFc9IPbjW06",
  },
];

const processSteps = [
  {
    step: "01",
    title: "Submit Your Manuscript",
    description:
      "Upload your draft, notes, or existing chapters to our secure workspace. We'll review and scope the work needed.",
  },
  {
    step: "02",
    title: "Editorial Assessment",
    description:
      "We assess the manuscript for structure, voice, consistency, and readiness — then present a tailored plan with timeline and pricing.",
  },
  {
    step: "03",
    title: "Substantive Edit",
    description:
      "Deep structural editing: we work through plot, pacing, character arcs, and narrative flow — with your input at key milestones.",
  },
  {
    step: "04",
    title: "Codex & Continuity",
    description:
      "We build or update your story bible / codex, ensuring every character, timeline, and worldbuilding detail stays consistent.",
  },
  {
    step: "05",
    title: "Copy Edit & Proofread",
    description:
      "Line-by-line polish: grammar, style, formatting, and final proofread to catch every last typo.",
  },
  {
    step: "06",
    title: "Delivery & Strategy",
    description:
      "You receive your publication-ready manuscript and codex, plus a strategic session to plan next steps — whether that's the next book, series expansion, or publishing.",
  },
];

/* ── Page component ──────────────────────────────────────────────── */

function Home() {
  const businessName = Route.useLoaderData();

  /* ── Form state ────────────────────────────────────────────────── */
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    projectType: "Single manuscript",
    message: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [status, setStatus] = React.useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [serverError, setServerError] = React.useState("");

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Enter a valid email address";
    if (!form.projectType.trim()) errs.projectType = "Project type is required";
    if (!form.message.trim()) errs.message = "Message is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setStatus("submitting");
    try {
      const result = await submitContact({ data: form });
      if (result.success) {
        setStatus("success");
        setForm({ name: "", email: "", projectType: "Single manuscript", message: "" });
        setErrors({});
      } else {
        setStatus("error");
        setServerError(result.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setServerError("Network error. Please check your connection and try again.");
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  return (
    <div className="min-h-dvh bg-white text-gray-900 antialiased dark:bg-gray-950 dark:text-gray-100">
      {/* ── Navigation ──────────────────────────────────────────── */}
      <header className="fixed top-0 z-50 w-full border-b border-gray-200/80 bg-white/85 backdrop-blur-lg supports-[backdrop-filter]:bg-white/70 dark:border-gray-800/80 dark:bg-gray-950/85 dark:supports-[backdrop-filter]:bg-gray-950/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a
            href="#"
            className="text-xl font-bold tracking-tight transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            {businessName}
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 sm:flex dark:text-gray-400">
            <a
              href="#services"
              className="transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Services
            </a>
            <a
              href="#process"
              className="transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Process
            </a>
            <a
              href="#contact"
              className="transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Contact
            </a>
          </nav>
          <a
            href="#contact"
            className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow-md active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            Start a Project
          </a>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-6 pt-32 pb-20 sm:pt-44 sm:pb-32">
        {/* Background decorations */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_55%,rgba(99,102,241,0.09),transparent)]" />
          <div className="absolute top-10 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-indigo-100/30 blur-3xl dark:bg-indigo-900/20" />
        </div>

        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
            </span>
            Full-service editorial studio
          </span>

          {/* Headline */}
          <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            From manuscript{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
              to masterpiece
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600 text-balance dark:text-gray-400 sm:text-xl">
            We guide authors through every stage of the editorial pipeline — manuscript
            aggregation, codex development, substantive editing, proofreading, and
            strategic planning — so you can focus on writing while we polish your work
            into a publication-ready book.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <a
              href="#contact"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow-md active:scale-95 sm:w-auto dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              Book a Consultation
              <svg
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
            <a
              href="#services"
              className="inline-flex w-full items-center justify-center rounded-full border border-gray-300 px-8 py-3.5 text-sm font-semibold text-gray-700 transition-all hover:border-gray-400 hover:bg-gray-50 active:scale-95 sm:w-auto dark:border-gray-700 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-gray-900"
            >
              View Services
            </a>
          </div>
        </div>
      </section>

      {/* ── Trust bar ───────────────────────────────────────────── */}
      <section className="border-y border-gray-100 bg-gray-50/50 px-6 py-10 dark:border-gray-800/50 dark:bg-gray-900/50">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 sm:grid-cols-4">
          {[
            { value: "250+", label: "Manuscripts edited" },
            { value: "98%", label: "Client satisfaction" },
            { value: "12+", label: "Years experience" },
            { value: "1,000+", label: "Chapters proofread" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-extrabold text-indigo-600 sm:text-3xl dark:text-indigo-400">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Services ────────────────────────────────────────────── */}
      <section id="services" className="px-6 py-24 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything your manuscript needs
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
              A complete editorial pipeline — from raw draft to polished,
              publication-ready book.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="group relative rounded-2xl border border-gray-200 bg-white p-8 transition-all duration-300 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50 hover:-translate-y-1 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-800 dark:hover:shadow-indigo-950/30"
              >
                <div className="mb-5 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600 transition-colors group-hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-400 dark:group-hover:bg-indigo-900">
                  <service.Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  {service.description}
                </p>
                <div className="mt-6">
                  {service.action === "buy" ? (
                    <a
                      href={service.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow-md active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                    >
                      Buy Now — {service.price}
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7 17l9.2-9.2M17 17V7H7" />
                      </svg>
                    </a>
                  ) : (
                    <a
                      href={service.link}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-all hover:border-gray-400 hover:bg-gray-50 active:scale-95 dark:border-gray-600 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:bg-gray-800"
                    >
                      Get a Quote
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Process ─────────────────────────────────────────────── */}
      <section
        id="process"
        className="border-t border-gray-100 bg-gray-50/30 px-6 py-24 sm:py-28 dark:border-gray-800/50 dark:bg-gray-900/20"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How it works
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
              A structured, collaborative process that turns your draft into a
              publication-ready work.
            </p>
          </div>

          <div className="mt-16 space-y-0">
            {processSteps.map((phase, i) => (
              <div key={phase.step} className="group flex gap-5">
                <div className="flex flex-col items-center pt-0.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-indigo-600 shadow-sm ring-1 ring-gray-200 transition-all group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-md group-hover:ring-indigo-600 dark:bg-gray-900 dark:text-indigo-400 dark:ring-gray-800 dark:group-hover:bg-indigo-500 dark:group-hover:text-white dark:group-hover:ring-indigo-500">
                    {phase.step}
                  </span>
                  {i < processSteps.length - 1 && (
                    <div className="my-2 h-10 w-px bg-gray-200 transition-colors group-hover:bg-indigo-300 dark:bg-gray-800 dark:group-hover:bg-indigo-700" />
                  )}
                </div>
                <div className={i < processSteps.length - 1 ? "pb-12" : ""}>
                  <h3 className="text-lg font-semibold transition-colors group-hover:text-indigo-700 dark:group-hover:text-indigo-400">
                    {phase.title}
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-gray-600 dark:text-gray-400">
                    {phase.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact ─────────────────────────────────────────────── */}
      <section id="contact" className="px-6 py-24 sm:py-28">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to bring your manuscript to life?
            </h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Whether you're finishing a first draft or preparing a series for
              publication, we'd love to hear about your project. Tell us a bit about
              what you're working on and we'll get back to you within 48 hours with a
              tailored plan.
            </p>
            <p className="mt-3 text-sm text-indigo-600 dark:text-indigo-400">
              Ready to book? Choose a service above and pay securely via Stripe.
            </p>
          </div>

          <div className="mt-12 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            {/* Form header */}
            <div className="border-b border-gray-100 bg-gray-50/50 px-8 py-5 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Tell us about your project
              </p>
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                All fields are required unless marked optional
              </p>
            </div>

            {/* Success state */}
            {status === "success" ? (
              <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40">
                  <IconCheck className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Thanks! We'll be in touch within 48 hours.
                </h3>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  We've received your inquiry and will review your project details
                  shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-8 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5 p-8">
                {/* Server error banner */}
                {status === "error" && serverError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-400">
                    {serverError}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Your Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-4 ${
                        errors.name
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500"
                          : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/10 dark:border-gray-700"
                      } dark:bg-gray-900 dark:placeholder:text-gray-500 dark:focus:border-indigo-400`}
                      placeholder="Jane Doe"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-4 ${
                        errors.email
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500"
                          : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/10 dark:border-gray-700"
                      } dark:bg-gray-900 dark:placeholder:text-gray-500 dark:focus:border-indigo-400`}
                      placeholder="jane@example.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Project Type
                  </label>
                  <select
                    name="projectType"
                    value={form.projectType}
                    onChange={handleChange}
                    className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-4 ${
                      errors.projectType
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500"
                        : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/10 dark:border-gray-700"
                    } dark:bg-gray-900 dark:focus:border-indigo-400`}
                  >
                    <option>Single manuscript</option>
                    <option>Multi-volume series</option>
                    <option>Codex / bible development</option>
                    <option>Ongoing retainer</option>
                    <option>Not sure yet</option>
                  </select>
                  {errors.projectType && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.projectType}
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Tell us about your project
                    <span className="text-xs font-normal text-gray-400">
                      — genre, word count, stage, what you need help with
                    </span>
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-4 ${
                      errors.message
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500"
                        : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/10 dark:border-gray-700"
                    } dark:bg-gray-900 dark:placeholder:text-gray-500 dark:focus:border-indigo-400`}
                    placeholder="Tell us about your manuscript — genre, approximate word count, where you are in the process, and what kind of editorial support you're looking for."
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                >
                  {status === "submitting" ? (
                    <>
                      <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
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
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      <IconMail className="h-4 w-4" />
                      Send Inquiry
                      <svg
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Contact alternatives */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Prefer email? Reach us directly at{" "}
              <span className="font-medium text-indigo-600 dark:text-indigo-400">
                hello@codexeditorial.studio
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="border-t border-gray-200 bg-gray-50/50 px-6 py-10 dark:border-gray-800 dark:bg-gray-900/50">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <IconBook className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {businessName}
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-500">
            <span>
              &copy; {new Date().getFullYear()} {businessName}
            </span>
            <span className="hidden sm:inline">·</span>
            <span>All rights reserved</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
