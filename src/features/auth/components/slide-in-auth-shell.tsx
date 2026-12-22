"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useActionState } from "react";

import { AuthFormProvider } from "@/features/auth/components/auth-form-context";
import { AuthFormState } from "@/features/auth/types/auth-form-state";
import { SubmitButton } from "@/features/lancamentos/components/submit-button";

type SlideInAuthShellProps = {
  title: string;
  description: string;
  footerText: string;
  footerHref: "/entrar" | "/cadastro";
  footerLinkLabel: string;
  action: (prevState: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  fields: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  initialState: AuthFormState;
};

const container = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
};

const slideIn = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

function BrandMark() {
  return (
    <svg
      width="50"
      height="39"
      viewBox="0 0 50 39"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="absolute left-[50%] top-4 -translate-x-[50%] fill-slate-950 md:left-4 md:-translate-x-0"
    >
      <path d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z" />
      <path d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z" />
    </svg>
  );
}

export function SlideInAuthShell({
  title,
  description,
  footerText,
  footerHref,
  footerLinkLabel,
  action,
  fields,
  submitLabel,
  pendingLabel,
  initialState,
}: SlideInAuthShellProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <motion.section
      variants={container}
      initial="hidden"
      animate="visible"
      className="grid min-h-screen grid-cols-1 bg-slate-50 md:grid-cols-[1fr_400px] lg:grid-cols-[1fr_600px]"
    >
      <BrandMark />

      <div className="flex items-center justify-center px-4 pb-4 pt-20 md:py-20">
        <div className="mx-auto my-auto w-full max-w-lg px-2 md:pr-4">
          <motion.h1
            variants={slideIn}
            className="mb-2 text-center text-4xl font-semibold tracking-tight text-slate-950"
          >
            {title}
          </motion.h1>
          <motion.p variants={slideIn} className="mb-8 text-center text-sm text-slate-600">
            {description}
          </motion.p>

          <AuthFormProvider value={state}>
            <form
              action={formAction}
              className="w-full space-y-2 [&_input]:rounded-lg [&_input]:border-slate-300 [&_input]:px-3 [&_input]:py-2 [&_input]:focus:border-indigo-600 [&_input]:focus:outline-indigo-600 [&_label>span]:text-sm [&_label>span]:font-medium"
            >
              {fields}

              {state.message ? (
                <motion.div
                  variants={slideIn}
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    state.success
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                  role="status"
                >
                  {state.message}
                </motion.div>
              ) : null}

              {state.debugResetUrl ? (
                <motion.div
                  variants={slideIn}
                  className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
                >
                  <p className="font-medium">Ambiente de desenvolvimento</p>
                  <p className="mt-1">Use este link apenas para teste local:</p>
                  <input
                    readOnly
                    value={state.debugResetUrl}
                    className="mt-3 w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-slate-700"
                  />
                </motion.div>
              ) : null}

              <motion.div variants={slideIn}>
                <SubmitButton
                  label={submitLabel}
                  pendingLabel={pendingLabel ?? "Entrando..."}
                  className="w-full"
                />
              </motion.div>
            </form>
          </AuthFormProvider>

          <motion.p variants={slideIn} className="mt-4 text-center text-xs text-slate-600">
            {footerText}{" "}
            <Link href={footerHref} className="font-medium text-brand-700 underline hover:text-brand-600">
              {footerLinkLabel}
            </Link>
          </motion.p>
        </div>
      </div>

      <motion.div
        variants={slideIn}
        className="group sticky top-4 m-4 h-80 overflow-hidden rounded-3xl rounded-tl-[4rem] bg-slate-950 md:h-[calc(100vh_-_2rem)]"
      >
        <div
          className="h-full w-full bg-white transition-all duration-500 group-hover:scale-105 group-hover:opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(circle at 22% 18%, rgba(31, 157, 107, 0.85), transparent 42%), radial-gradient(circle at 82% 72%, rgba(79, 70, 229, 0.75), transparent 48%), radial-gradient(circle at 55% 55%, rgba(14, 165, 233, 0.35), transparent 45%), linear-gradient(150deg, #020617 0%, #0f172a 55%, #064e3b 100%)",
          }}
        />

        <div className="absolute right-2 top-4 z-10">
          <svg
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            viewBox="0 0 24 24"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="rotate-45 text-6xl text-indigo-200 opacity-0 transition-all duration-500 group-hover:rotate-0 group-hover:opacity-100"
          >
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </div>

        <div className="absolute inset-0 flex flex-col items-start justify-end bg-gradient-to-t from-slate-950/90 to-slate-950/0 p-8">
          <motion.h2
            variants={slideIn}
            className="mb-2 text-3xl font-semibold leading-[1.25] text-white lg:text-4xl"
          >
            Seu dinheiro,
            <br />
            sob controle
          </motion.h2>
          <motion.p variants={slideIn} className="mb-6 max-w-md text-sm text-slate-300">
            Acompanhe o saldo disponível, as faturas dos cartões e os compromissos futuros em um só painel.
          </motion.p>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center">
              {["K", "I", "F", "M", "R"].map((initial, index) => (
                <motion.span
                  key={initial}
                  variants={slideIn}
                  className={cnAvatar(index)}
                >
                  {initial}
                </motion.span>
              ))}
            </div>

            <div>
              <motion.div variants={slideIn} className="flex gap-0.5 text-sm text-amber-300">
                {["Saldo real", "Faturas", "Parcelas"].map((item) => (
                  <span
                    key={item}
                    className="mr-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white"
                  >
                    {item}
                  </span>
                ))}
              </motion.div>
              <motion.p variants={slideIn} className="mt-2 text-xs text-slate-300">
                Feito para quem cuida de cada real.
              </motion.p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}

function cnAvatar(index: number) {
  const base =
    "grid h-8 w-8 place-content-center rounded-full border border-slate-100 bg-brand-700 text-xs font-semibold text-white shadow-inner";
  return index === 0 ? base : `-ml-4 ${base}`;
}
