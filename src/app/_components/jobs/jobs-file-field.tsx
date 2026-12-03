"use client";

import { FileText, Upload, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type DragEvent } from "react";

import type { JobQuestion } from "~/lib/jobs/model";
import {
  acceptAttribute,
  acceptLabels,
  formatBytes,
} from "~/lib/jobs/validation";

/**
 * Campo de archivo con zona para soltar. El `input` real queda accesible (oculto
 * a la vista, no al teclado ni al lector): la zona entera es su etiqueta.
 */
export function JobsFileField({
  question,
  file,
  disabled,
  invalid,
  describedBy,
  onChange,
}: {
  question: JobQuestion;
  file: File | null;
  disabled: boolean;
  invalid: boolean;
  describedBy: string;
  onChange: (file: File | null) => void;
}) {
  const t = useTranslations("jobs.form");
  const locale = useLocale();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const types = acceptLabels(question.accept).join(", ");
  const size = question.maxBytes
    ? formatBytes(question.maxBytes, locale)
    : null;
  const hintId = `${question.id}-hint`;

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files[0];
    if (!dropped) return;
    if (input.current) {
      const transfer = new DataTransfer();
      transfer.items.add(dropped);
      input.current.files = transfer.files;
    }
    onChange(dropped);
  };

  const clear = () => {
    if (input.current) input.current.value = "";
    onChange(null);
    input.current?.focus();
  };

  return (
    <div>
      <label
        htmlFor={question.id}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`font-body flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-7 text-center transition focus-within:ring-2 ${
          invalid
            ? "border-rose-600/60 focus-within:ring-rose-600/15 dark:border-rose-400/60"
            : dragging
              ? "border-primary-light bg-primary-light/5 dark:border-primary-dark dark:bg-primary-dark/5"
              : "hover:border-primary-light/50 focus-within:border-primary-light/60 focus-within:ring-primary-light/10 dark:hover:border-primary-dark/50 dark:focus-within:border-primary-dark/60 dark:focus-within:ring-primary-dark/10 dark:border-primary-dark/20 border-cyan-800/25 bg-white/60 dark:bg-[#04111e]/68"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <span className="bg-primary-light/10 text-primary-light dark:bg-primary-dark/10 dark:text-primary-dark grid size-10 place-items-center rounded-full">
          {file ? (
            <FileText aria-hidden="true" size={16} strokeWidth={1.8} />
          ) : (
            <Upload aria-hidden="true" size={16} strokeWidth={1.8} />
          )}
        </span>
        {file ? (
          <span className="text-sm text-slate-700 dark:text-slate-200">
            <span className="font-semibold break-all">{file.name}</span>{" "}
            <span className="text-slate-500 tabular-nums dark:text-slate-400">
              · {formatBytes(file.size, locale)}
            </span>
            <span className="text-primary-light dark:text-primary-dark mt-1 block text-xs font-semibold">
              {t("fileReplace")}
            </span>
          </span>
        ) : (
          <span className="text-sm text-slate-700 dark:text-slate-200">
            {t("fileDrop")}{" "}
            <span className="text-primary-light dark:text-primary-dark font-semibold underline underline-offset-4">
              {t("fileChoose")}
            </span>
          </span>
        )}
        <span
          id={hintId}
          className="text-xs text-slate-500 dark:text-slate-400"
        >
          {size ? t("fileHint", { types, size }) : types}
        </span>
        <input
          ref={input}
          id={question.id}
          name={question.id}
          type="file"
          accept={acceptAttribute(question.accept)}
          disabled={disabled}
          aria-invalid={invalid}
          aria-required={question.required}
          aria-describedby={`${hintId} ${describedBy}`.trim()}
          className="sr-only"
          onChange={(event) => onChange(event.currentTarget.files?.[0] ?? null)}
        />
      </label>
      {file && !disabled ? (
        <button
          type="button"
          onClick={clear}
          className="focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-slate-500 transition hover:text-rose-700 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-rose-300"
        >
          <X aria-hidden="true" size={14} strokeWidth={1.8} />
          {t("fileRemove")}
        </button>
      ) : null}
    </div>
  );
}
