import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { JobsIndexView } from "~/app/_components/jobs/jobs-index-view";
import { PageShell } from "~/app/_components/site";
import { localizedMetadata } from "~/i18n/metadata";
import { resolveLocale, type LocaleParams } from "~/i18n/server";
import { getJobOffers } from "~/lib/jobs/directus";

/* Las ofertas salen de Directus: la página se rehace cada 5 minutos como mucho. */
export const revalidate = 300;

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "jobs.meta" });

  return {
    title: t("title"),
    description: t("description"),
    ...localizedMetadata(locale, "/empleo"),
  };
}

export default async function EmpleoPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const result = await getJobOffers(locale);

  return (
    <PageShell>
      <JobsIndexView {...result} />
    </PageShell>
  );
}
