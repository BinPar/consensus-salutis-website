import { SideLinkedInLink } from "~/app/_components/side-linkedin-link";
import type { JobOffersResult } from "~/lib/jobs/model";

import { JobsList } from "./jobs-list";

/** Portada y ofertas abiertas, con el header y el footer de producción en PageShell. */
export function JobsIndexView(props: JobOffersResult) {
  return (
    <main className="font-body relative bg-[#fbfdff] text-slate-700 dark:bg-[#06111f] dark:text-slate-300">
      <SideLinkedInLink />
      <JobsList {...props} />
    </main>
  );
}
