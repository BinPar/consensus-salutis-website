"use client";

import { ArrowLeft, ArrowRight, FlaskConical } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  previewJobApplication,
  type JobApplicationPreview,
} from "./jobs-actions";
import { jobsCopy } from "./jobs-copy";
import { JobsFileField } from "./jobs-file-field";
import { wizardSteps, type JobOffer, type JobQuestion } from "./jobs-model";
import {
  fileMimeType,
  formatBytes,
  otherFieldKey,
  PRIVACY_FIELD,
  validateApplication,
  type JobApplicationValues,
  type JobFieldErrors,
} from "./jobs-validation";
import { Eyebrow } from "~/app/_components/eyebrow";
import { SelectMenu } from "~/app/_components/select-menu";

import {
  jobsError,
  jobsField,
  jobsFieldLabel,
  jobsFormCard,
  jobsPrimaryButton,
  jobsSecondaryButton,
  jobsSuccessCard,
  jobsTextLink,
} from "./jobs-ui";

/** `autocomplete` de los campos personales, por nombre de la pregunta en Directus. */
const AUTOCOMPLETE: Record<string, string> = {
  name: "given-name",
  surname: "family-name",
  email: "email",
  phone: "tel",
  Residence: "address-level2",
  Linkedin: "url",
  GitHub: "url",
  Portafolio: "url",
};

/** Preguntas que ocupan las dos columnas. */
const isWide = (question: JobQuestion) =>
  question.type === "file" ||
  question.type === "dropdown" ||
  (question.type === "text" && (question.max ?? 0) > 200);

/**
 * Preguntas a ancho completo: las anchas y las que quedarían solas en su fila
 * (antes de una ancha o al final del paso), para no dejar media fila vacía.
 */
function fullWidthIds(questions: JobQuestion[]) {
  const ids = new Set<string>();
  let column = 0;
  questions.forEach((question, index) => {
    const next = questions[index + 1];
    if (isWide(question) || (column === 0 && (!next || isWide(next)))) {
      ids.add(question.id);
      column = 0;
    } else {
      column = column === 0 ? 1 : 0;
    }
  });
  return ids;
}

type Status = "idle" | "submitting" | "success";

export function JobsApplicationForm({
  offer,
  locale,
}: {
  offer: JobOffer;
  locale: string;
}) {
  const copy = jobsCopy(locale);
  const formId = useId();
  const successRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<JobFieldErrors>({});
  const [attempted, setAttempted] = useState(false);
  /* Pasos que el candidato intentó cerrar con algo pendiente: se marcan en rojo hasta completarlos. */
  const [failedSteps, setFailedSteps] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [step, setStep] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<JobApplicationPreview | null>(null);
  const [, startTransition] = useTransition();
  const busy = status === "submitting";
  const groups = wizardSteps(
    offer.groups,
    copy.form.steps,
    copy.form.stepLabels,
  );
  const total = groups.length;
  const isLast = step >= total - 1;
  const group = groups[Math.min(step, total - 1)];

  /* Campos de un paso: sus preguntas, el «otro» de los desplegables y, al final, la privacidad. */
  const stepKeys = (index: number) => {
    const keys = new Set(
      (groups[index]?.questions ?? []).flatMap((question) => [
        question.id,
        otherFieldKey(question.id),
      ]),
    );
    if (index >= total - 1) keys.add(PRIVACY_FIELD);
    return keys;
  };
  const onlyStep = (found: JobFieldErrors, index: number) => {
    const keys = stepKeys(index);
    return Object.fromEntries<string>(
      Object.entries(found).filter(([key]) => keys.has(key)),
    );
  };

  const goTo = (index: number) => {
    setStep(index);
    setErrors({});
    setAttempted(false);
    setFormError(null);
    window.requestAnimationFrame(() => {
      stepBodyRef.current?.scrollTo({ top: 0 });
      /* Fijo en escritorio, el formulario ya está a la vista: la página no se mueve.
         Solo se sube hasta él cuando su inicio ha quedado por encima (móvil). */
      const form = formRef.current;
      if (form && form.getBoundingClientRect().top < 0)
        form.scrollIntoView({ block: "start", behavior: "smooth" });
      const first = formRef.current?.querySelector<HTMLElement>(
        "[data-step-field] input, [data-step-field] button",
      );
      first?.focus({ preventScroll: true });
    });
  };

  const snapshot = (
    nextValues = values,
    nextFiles = files,
    nextPrivacy = privacyAccepted,
  ): JobApplicationValues => ({
    values: nextValues,
    files: Object.fromEntries(
      Object.entries(nextFiles).map(([key, file]) => [
        key,
        file
          ? { name: file.name, size: file.size, type: fileMimeType(file) }
          : null,
      ]),
    ),
    privacyAccepted: nextPrivacy,
  });

  /* Tras el primer intento, cada cambio revalida y los errores desaparecen al corregir. */
  const revalidate = (input: JobApplicationValues) => {
    if (attempted)
      setErrors(onlyStep(validateApplication(offer, input, locale), step));
  };

  const setValue = (key: string, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    revalidate(snapshot(next));
  };

  const setFile = (key: string, file: File | null) => {
    const next = { ...files, [key]: file };
    setFiles(next);
    // El archivo se comprueba en cuanto se elige: formato y tamaño no esperan al envío.
    const input = snapshot(values, next);
    const all = validateApplication(offer, input, locale);
    setErrors((current) => {
      const updated = attempted ? onlyStep(all, step) : { ...current };
      if (!attempted) {
        if (file && all[key]) updated[key] = all[key];
        else delete updated[key];
      }
      return updated;
    });
  };

  /* Un paso está completo cuando sus campos pasan la validación, se haya visitado o no. */
  const currentErrors = validateApplication(offer, snapshot(), locale);
  const completeSteps = groups.map(
    (_, index) => Object.keys(onlyStep(currentErrors, index)).length === 0,
  );

  const focusField = (key: string) => {
    const element = document.getElementById(
      key === PRIVACY_FIELD ? `${formId}-privacy` : key,
    );
    element?.focus({ preventScroll: true });
    /* «nearest» desplaza lo justo: la zona de preguntas y, solo si hace falta, la página. */
    element?.scrollIntoView({ block: "nearest" });
  };

  /* Sin caja de resumen: el foco va al primer campo con error y cada aviso se borra al corregirlo. */
  const focusFirst = (found: JobFieldErrors) => {
    const first = Object.keys(found)[0];
    if (first) window.requestAnimationFrame(() => focusField(first));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setAttempted(true);
    setFormError(null);
    const input = snapshot();
    const all = validateApplication(offer, input, locale);
    const found = onlyStep(all, step);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      /* Al enviar se marcan todos los pasos pendientes; al avanzar, solo el actual. */
      const pendingSteps = isLast
        ? groups
            .map((_, index) => index)
            .filter((index) => Object.keys(onlyStep(all, index)).length > 0)
        : [step];
      setFailedSteps((current) => [...new Set([...current, ...pendingSteps])]);
      focusFirst(found);
      return;
    }
    if (!isLast) {
      goTo(step + 1);
      return;
    }
    /* Si algo de un paso anterior quedó mal, se vuelve a él. */
    const pending = groups.findIndex(
      (_, index) => Object.keys(onlyStep(all, index)).length > 0,
    );
    if (pending !== -1) {
      setFailedSteps(
        groups
          .map((_, index) => index)
          .filter((index) => Object.keys(onlyStep(all, index)).length > 0),
      );
      setStep(pending);
      setErrors(onlyStep(all, pending));
      focusFirst(onlyStep(all, pending));
      return;
    }

    setStatus("submitting");
    startTransition(async () => {
      try {
        const result = await previewJobApplication(offer.id, locale, {
          ...input,
          website,
        });
        if (result.ok) {
          setPreview(result.preview);
          setStatus("success");
          window.requestAnimationFrame(() => successRef.current?.focus());
          return;
        }
        setStatus("idle");
        if (result.error === "fieldErrors") {
          const pending = groups.findIndex(
            (_, index) =>
              Object.keys(onlyStep(result.fieldErrors, index)).length > 0,
          );
          const target = pending === -1 ? step : pending;
          setStep(target);
          setErrors(onlyStep(result.fieldErrors, target));
          focusFirst(onlyStep(result.fieldErrors, target));
        } else {
          setFormError(
            result.error === "offerNotFound"
              ? copy.form.offerNotFound
              : copy.form.unavailable,
          );
        }
      } catch {
        setStatus("idle");
        setFormError(copy.form.unavailable);
      }
    });
  };

  if (status === "success" && preview) {
    return (
      <JobsApplicationSuccess
        refEl={successRef}
        offer={offer}
        locale={locale}
        preview={preview}
        onBack={() => {
          setStatus("idle");
          setPreview(null);
        }}
      />
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      className={`${jobsFormCard} relative flex scroll-mt-28 flex-col gap-7 p-5 sm:p-7 lg:max-h-[calc(100svh-8rem)]`}
      aria-label={copy.form.title}
      aria-describedby={`${formId}-lede`}
    >
      <span id={`${formId}-lede`} className="sr-only">
        {copy.form.lede}
      </span>

      <nav
        aria-label={copy.form.title}
        className="dark:border-primary-dark/15 shrink-0 border-b border-cyan-800/15 pb-7"
      >
        <p className="sr-only" aria-live="polite">
          {copy.form.step(step + 1, total)}
          {group ? ` · ${group.title}` : ""}
        </p>
        <ol
          className="grid"
          style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
        >
          {groups.map((item, index) => {
            const complete = completeSteps[index] ?? false;
            const current = index === step;
            const failed = !complete && failedSteps.includes(index);
            const reached = index <= step;
            const tone = complete
              ? "border-primary-light bg-primary-light dark:border-primary-dark dark:bg-primary-dark text-white dark:text-[#04111e]"
              : failed
                ? "border-rose-600/60 bg-white text-rose-700 dark:border-rose-400/60 dark:bg-[#152230] dark:text-rose-300"
                : reached
                  ? "border-primary-light text-primary-light dark:border-primary-dark dark:text-primary-dark bg-white dark:bg-[#152230]"
                  : "border-cyan-800/12 bg-white text-slate-400 dark:border-cyan-300/12 dark:bg-[#152230] dark:text-slate-500";
            const ring = current
              ? failed
                ? "ring-4 ring-rose-600/10 dark:ring-rose-400/15"
                : "ring-primary-light/12 dark:ring-primary-dark/15 ring-4"
              : "";
            const bullet = `font-display relative z-10 flex size-9 items-center justify-center rounded-full border text-xs font-bold transition-colors duration-300 group-hover:border-primary-light dark:group-hover:border-primary-dark ${tone} ${ring}`;
            const label = `font-body mt-2.5 line-clamp-2 px-1 text-[11px] leading-4 font-semibold transition-colors duration-300 ${
              failed
                ? "text-rose-700 dark:text-rose-300"
                : current
                  ? "text-navy dark:text-slate-50"
                  : complete || reached
                    ? "text-primary-light dark:text-primary-dark"
                    : "group-hover:text-primary-light dark:group-hover:text-primary-dark text-slate-400 dark:text-slate-500"
            }`;
            return (
              <li
                key={item.id}
                className="relative flex flex-col items-center text-center"
              >
                {index < total - 1 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-[18px] right-[calc(-50%+18px)] left-[calc(50%+18px)] h-px overflow-hidden rounded-full bg-cyan-800/12 dark:bg-cyan-300/12"
                  >
                    <span
                      className={`bg-primary-light dark:bg-primary-dark block h-full transition-[width] duration-500 ease-out ${complete ? "w-full" : "w-0"}`}
                    />
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => (current ? undefined : goTo(index))}
                  disabled={busy}
                  aria-current={current ? "step" : undefined}
                  aria-label={`${copy.form.goToStep(item.title)}${complete ? ` (${copy.form.stepComplete})` : failed ? ` (${copy.form.stepPending})` : ""}`}
                  className="group focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark flex cursor-pointer flex-col items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait"
                >
                  <span className={bullet}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={label}>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* En escritorio solo las preguntas hacen scroll: nodos y botones quedan siempre a la vista.
          La barra va en el margen de la tarjeta, con su hueco reservado. */}
      <div
        ref={stepBodyRef}
        className="-mx-1 grid min-h-0 gap-7 overscroll-contain px-1 py-1 lg:-my-1 lg:-mr-4 lg:flex-1 lg:[scrollbar-gutter:stable] lg:overflow-y-auto lg:pr-2.5"
      >
        {group ? (
          <fieldset key={group.id} disabled={busy} className="grid gap-5">
            <legend className="font-display text-navy float-left w-full text-2xl font-extrabold tracking-tight dark:text-slate-50">
              {group.title}
            </legend>
            {group.content ? (
              <p className="font-body -mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {group.content}
              </p>
            ) : null}
            {/* Entre 1024 y 1440 el formulario se estrecha (384 px) y las preguntas van a una columna. */}
            <div className="grid gap-x-5 gap-y-5 min-[1440px]:grid-cols-2 md:max-lg:grid-cols-2">
              {group.questions.map((question, _, questions) => (
                <div
                  key={question.id}
                  data-step-field=""
                  className={`md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-0 ${fullWidthIds(questions).has(question.id) ? "min-[1440px]:col-span-2 md:max-lg:col-span-2" : ""}`}
                >
                  <QuestionField
                    question={question}
                    locale={locale}
                    value={values[question.id] ?? ""}
                    otherValue={values[otherFieldKey(question.id)] ?? ""}
                    file={files[question.id] ?? null}
                    error={errors[question.id]}
                    otherError={errors[otherFieldKey(question.id)]}
                    disabled={busy}
                    onValue={setValue}
                    onFile={setFile}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        ) : null}

        {isLast ? (
          <div className="dark:border-primary-dark/15 grid gap-2 border-t border-cyan-800/15 pt-6">
            <label className="font-body flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
              <input
                id={`${formId}-privacy`}
                type="checkbox"
                checked={privacyAccepted}
                disabled={busy}
                aria-invalid={Boolean(errors[PRIVACY_FIELD])}
                aria-required="true"
                aria-describedby={`${formId}-privacy-help${errors[PRIVACY_FIELD] ? ` ${formId}-privacy-error` : ""}`}
                onChange={(event) => {
                  const next = event.currentTarget.checked;
                  setPrivacyAccepted(next);
                  revalidate(snapshot(values, files, next));
                }}
                className="accent-primary-light mt-1 size-4 shrink-0 dark:accent-cyan-300"
              />
              <span>
                {renderWithLink(
                  copy.form.privacy,
                  <a
                    href="/privacidad"
                    target="_blank"
                    rel="noreferrer"
                    className={jobsTextLink}
                  >
                    {copy.form.privacyLink}
                  </a>,
                )}{" "}
                <span aria-hidden="true">*</span>
              </span>
            </label>
            <p
              id={`${formId}-privacy-help`}
              className="font-body pl-7 text-xs leading-5 text-slate-500 dark:text-slate-400"
            >
              {copy.form.privacyHelp}
            </p>
            {errors[PRIVACY_FIELD] ? (
              <p id={`${formId}-privacy-error`} className={`${jobsError} pl-7`}>
                {errors[PRIVACY_FIELD]}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Trampa para bots, como en contacto: invisible y fuera del orden de tabulación. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] size-px overflow-hidden"
      >
        <label htmlFor={`${formId}-website`}>{copy.form.honeypot}</label>
        <input
          id={`${formId}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.currentTarget.value)}
        />
      </div>

      <div aria-live="polite" className="empty:hidden">
        {formError ? (
          <p className="font-body text-sm text-rose-700 dark:text-rose-300">
            {formError}
          </p>
        ) : null}
      </div>

      {/* Dos huecos iguales: «Anterior» y «Siguiente» miden siempre lo mismo. En móvil se apilan, con el principal arriba. */}
      <div className="dark:border-primary-dark/15 grid shrink-0 gap-3 border-t border-cyan-800/15 pt-6">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            disabled={busy}
            className="font-body text-primary-light dark:text-primary-dark border-primary-light/30 hover:border-primary-light dark:border-primary-dark/30 dark:hover:border-primary-dark focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border bg-white/70 px-6 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-60 lg:max-[1440px]:px-3 dark:bg-[#152230]/60"
          >
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.8} />
            {copy.form.previous}
          </button>
        ) : (
          <span className="hidden sm:block" />
        )}
        <button
          type="submit"
          disabled={busy}
          className={`${jobsPrimaryButton} w-full gap-2 whitespace-nowrap max-sm:order-first sm:col-start-2 lg:max-[1440px]:px-3`}
        >
          {busy
            ? copy.form.submitting
            : isLast
              ? copy.form.submit
              : copy.form.next}
          {!isLast ? (
            <ArrowRight aria-hidden="true" size={16} strokeWidth={1.8} />
          ) : null}
        </button>
      </div>
    </form>
  );
}

function renderWithLink(text: string, link: ReactNode) {
  const [before, after] = text.split("{link}");
  return (
    <>
      {before}
      {link}
      {after}
    </>
  );
}

function QuestionField({
  question,
  locale,
  value,
  otherValue,
  file,
  error,
  otherError,
  disabled,
  onValue,
  onFile,
}: {
  question: JobQuestion;
  locale: string;
  value: string;
  otherValue: string;
  file: File | null;
  error?: string;
  otherError?: string;
  disabled: boolean;
  onValue: (key: string, value: string) => void;
  onFile: (key: string, file: File | null) => void;
}) {
  const copy = jobsCopy(locale);
  const errorId = `${question.id}-error`;
  const describedBy = error ? errorId : "";
  const common = {
    id: question.id,
    name: question.id,
    disabled,
    "aria-invalid": Boolean(error),
    "aria-required": question.required,
    "aria-describedby": describedBy || undefined,
  };

  const label = (
    <label htmlFor={question.id} className={jobsFieldLabel}>
      {question.label}
      {question.required ? (
        <>
          {" "}
          <span aria-hidden="true">*</span>
          <span className="sr-only"> ({copy.form.required})</span>
        </>
      ) : null}
    </label>
  );

  const errorText = error ? (
    <p id={errorId} className={jobsError}>
      {error}
    </p>
  ) : null;

  if (question.type === "file") {
    return (
      <>
        {label}
        <div>
          {" "}
          <JobsFileField
            question={question}
            locale={locale}
            file={file}
            disabled={disabled}
            invalid={Boolean(error)}
            describedBy={describedBy}
            onChange={(next) => onFile(question.id, next)}
          />
          {errorText}
        </div>
      </>
    );
  }

  if (question.type === "dropdown") {
    const options = question.otherOption
      ? [...question.options, question.otherOption]
      : question.options;
    const isOther =
      question.otherOption !== null && value === question.otherOption;
    const otherId = otherFieldKey(question.id);
    return (
      <>
        {label}
        <div>
          {" "}
          <SelectMenu
            id={question.id}
            value={value}
            onChange={(next) => onValue(question.id, next)}
            options={[
              { value: "", label: question.placeholder || copy.form.select },
              ...options.map((option) => ({ value: option, label: option })),
            ]}
            label={question.label}
            invalid={Boolean(error)}
            describedBy={describedBy || undefined}
            className="w-full"
            menuClassName="left-0 max-h-72 overflow-y-auto"
            triggerClassName={`${jobsField} flex cursor-pointer items-center justify-between gap-3 text-left data-[invalid=true]:border-rose-600/50 dark:data-[invalid=true]:border-rose-400/50 ${disabled ? "pointer-events-none opacity-60" : ""}`}
            triggerContent={
              <span
                className={`min-w-0 truncate ${value ? "" : "text-slate-500"}`}
              >
                {value || question.placeholder || copy.form.select}
              </span>
            }
          />
          {errorText}
          {isOther ? (
            <div className="mt-4">
              <label htmlFor={otherId} className={jobsFieldLabel}>
                {question.otherLabel ?? copy.form.other}
              </label>
              <input
                id={otherId}
                name={otherId}
                type="text"
                value={otherValue}
                disabled={disabled}
                maxLength={question.max ?? undefined}
                aria-invalid={Boolean(otherError)}
                aria-describedby={otherError ? `${otherId}-error` : undefined}
                onChange={(event) =>
                  onValue(otherId, event.currentTarget.value)
                }
                className={jobsField}
              />
              {otherError ? (
                <p id={`${otherId}-error`} className={jobsError}>
                  {otherError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </>
    );
  }

  const inputType =
    question.type === "number"
      ? "number"
      : question.type === "email"
        ? "email"
        : question.type === "tel"
          ? "tel"
          : AUTOCOMPLETE[question.name] === "url"
            ? "url"
            : "text";

  return (
    <>
      {label}
      <div>
        {" "}
        <input
          {...common}
          type={inputType}
          value={value}
          placeholder={question.placeholder || undefined}
          autoComplete={AUTOCOMPLETE[question.name] ?? "off"}
          inputMode={question.type === "number" ? "decimal" : undefined}
          min={
            question.type === "number" && question.min !== null
              ? question.min
              : undefined
          }
          max={
            question.type === "number" && question.max !== null
              ? question.max
              : undefined
          }
          step={question.type === "number" ? "any" : undefined}
          onChange={(event) => onValue(question.id, event.currentTarget.value)}
          className={jobsField}
        />
        {errorText}
      </div>
    </>
  );
}

function JobsApplicationSuccess({
  refEl,
  offer,
  locale,
  preview,
  onBack,
}: {
  refEl: React.RefObject<HTMLDivElement | null>;
  offer: JobOffer;
  locale: string;
  preview: JobApplicationPreview;
  onBack: () => void;
}) {
  const copy = jobsCopy(locale);
  return (
    <div className="grid gap-6">
      <div
        ref={refEl}
        tabIndex={-1}
        role="status"
        className={`${jobsSuccessCard} p-7 focus:outline-none`}
      >
        <Eyebrow>{copy.success.eyebrow}</Eyebrow>
        <h3 className="font-display text-navy mt-4 text-2xl font-semibold dark:text-slate-50">
          {copy.success.title(preview.candidacy.name)}
        </h3>
        <p className="font-body mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {copy.success.body(offer.title)}
        </p>
        <button
          type="button"
          onClick={onBack}
          className={`${jobsSecondaryButton} mt-6`}
        >
          <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.8} />
          {copy.success.again}
        </button>
      </div>

      <section
        aria-label={copy.lab.previewTitle}
        className="font-body rounded-2xl border border-dashed border-amber-500/40 bg-amber-50/60 p-6 text-sm leading-6 text-slate-700 dark:border-amber-300/25 dark:bg-amber-300/[0.04] dark:text-slate-300"
      >
        <p className="flex items-center gap-2 font-semibold text-amber-900 dark:text-amber-200">
          <FlaskConical aria-hidden="true" size={16} strokeWidth={1.8} />
          {copy.lab.previewTitle}
        </p>
        <p className="mt-2">{copy.lab.previewBody}</p>

        <PreviewBlock title={copy.lab.candidacy}>
          <PreviewRows
            rows={[
              ["offer", preview.candidacy.offer],
              ["name", preview.candidacy.name],
              ["surname", preview.candidacy.surname],
              ["email", preview.candidacy.email],
              ["phone", preview.candidacy.phone],
              ["status", preview.candidacy.status],
            ]}
          />
        </PreviewBlock>

        <PreviewBlock title={copy.lab.answers(preview.answers.length)}>
          <PreviewRows
            rows={preview.answers.map((answer) => [
              answer.name,
              answer.file
                ? `${answer.value} (${copy.lab.file}, ${answer.file.type || "?"}, ${formatBytes(answer.file.size, locale)})`
                : answer.value,
            ])}
          />
        </PreviewBlock>

        <PreviewBlock title={copy.lab.discord}>
          {preview.discord ? (
            <>
              <p className="font-semibold">{preview.discord.title}</p>
              <PreviewRows
                rows={preview.discord.fields.map((field) => [
                  field.name,
                  field.value || "—",
                ])}
              />
            </>
          ) : (
            <p>{copy.lab.discordSkipped}</p>
          )}
        </PreviewBlock>

        <PreviewBlock title={copy.lab.email}>
          <PreviewRows
            rows={[
              ["from", preview.email.from],
              ["to", preview.email.to],
              ["subject", preview.email.subject],
            ]}
          />
        </PreviewBlock>
      </section>
    </div>
  );
}

function PreviewBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-6 border-t border-amber-500/20 pt-4 dark:border-amber-300/15">
      <p className="font-display text-xs font-bold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
        {title}
      </p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function PreviewRows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
      {rows.map(([key, value], index) => (
        <div key={`${key}-${index}`} className="contents">
          <dt className="truncate font-mono text-xs leading-6 text-slate-500 dark:text-slate-400">
            {key}
          </dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
