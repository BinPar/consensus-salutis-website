/**
 * Contrato de `POST /api/empleo`, compartido por la ruta y el formulario.
 */
import type { JobFieldErrors } from "./validation";

/** Campo del `multipart` con el archivo de cada pregunta: `file:<id>`. */
export const FILE_FIELD_PREFIX = "file:";

export type JobApplicationResponse =
  | { ok: true }
  | { ok: false; error: "fieldErrors"; fieldErrors: JobFieldErrors }
  | {
      ok: false;
      error:
        | "offerNotFound"
        | "unavailable"
        | "invalid"
        | "tooLarge"
        | "forbidden"
        | "tooMany";
    };
