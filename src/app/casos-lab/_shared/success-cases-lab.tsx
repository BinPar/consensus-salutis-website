"use client";

import { BlogPageLab } from "../_features/blog-page/blog-page-lab";
import { EmailSignaturesLab } from "../_features/email-signatures/email-signatures-lab";
import {
  emailSignaturesDirections,
  parseEmailSignaturesDirection,
  type EmailSignaturesDirection,
} from "../_features/email-signatures/email-signatures-directions";
import { JobsLab, type JobsLabData } from "../_features/jobs/jobs-lab";
import {
  jobsDirections,
  parseJobsDirection,
  type JobsDirection,
  type JobsLabLocale,
} from "../_features/jobs/jobs-directions";
import { ArticleLab } from "../_features/article/article-lab";
import {
  articleDirections,
  parseArticleDirection,
  type ArticleDirection,
} from "../_features/article/article-directions";
import {
  blogPageDirections,
  parseBlogPageDirection,
  type BlogPageDirection,
} from "../_features/blog-page/blog-page-directions";
import { BlogImagesLab } from "../_features/blog-images/blog-images-lab";
import {
  blogImagesDirections,
  parseBlogImagesDirection,
  type BlogImagesDirection,
} from "../_features/blog-images/blog-images-directions";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Check, Layers2, RotateCcw } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ThemeToggle } from "~/app/_components/theme-toggle";
import { Mark } from "~/app/_components/clinical-process-visuals";
import { ClinicalProcessShowcase } from "~/app/_components/clinical-process-showcase";
import { HomeMotionBackground } from "~/app/_components/motion-system";
import {
  FixedSignalLayer,
  HeroPanel,
  MobileHeroContent,
} from "~/app/_components/horizontal-home";
import { ProductSignalLeft } from "~/app/_components/product-signal-left";
import {
  CasesBackground,
  ProcessBackground,
} from "~/app/_components/success-cases/success-cases-surfaces";
import { SuccessCasesProposal } from "../_features/cases/success-cases-proposals";
import {
  caseDirections,
  type CaseDirection,
} from "../_features/cases/case-directions";
import { ProductLab } from "../_features/product/product-lab";
import { PlatformLab } from "../_features/platform/platform-lab";
import {
  platformDirections,
  parsePlatformDirection,
  type PlatformDirection,
} from "../_features/platform/platform-directions";
import { PlatformClaudeLab } from "../_features/platform-claude/platform-claude-lab";
import {
  platformClaudeDirections,
  parsePlatformClaudeDirection,
  type PlatformClaudeDirection,
} from "../_features/platform-claude/platform-claude-directions";
import { HomeLab } from "../_features/home/home-lab";
import { BlogCardsLab } from "../_features/blog-cards/blog-cards-lab";
import {
  blogCardsDirections,
  parseBlogCardsDirection,
  type BlogCardsDirection,
} from "../_features/blog-cards/blog-cards-directions";
import type { BlogPost, BlogTag } from "~/lib/blog";
import { VolumeLab } from "../_features/volume/volume-lab";
import { ContactLab } from "../_features/contact/contact-lab";
import { FooterLab } from "../_features/footer/footer-lab";
import { TeamLab } from "../_features/team-astra/team-lab";
import { TeamSol61Lab } from "../_features/team-sol61/team-sol61-lab";
import {
  parseTeamSol61State,
  type TeamSol61View,
} from "../_features/team-sol61/team-sol61-state";
import {
  teamSol61Directions,
  type TeamSol61Direction,
} from "../_features/team-sol61/team-sol61-directions";
import {
  teamDirections,
  type TeamDirection,
} from "../_features/team-astra/team-directions";
import {
  footerDirections,
  type FooterDirection,
} from "../_features/footer/footer-directions";
import {
  contactDirections,
  type ContactDirection,
} from "../_features/contact/contact-directions";
import {
  homeDirections,
  type HomeDirection,
} from "../_features/home/home-directions";
import {
  productDirections,
  type ProductDirection,
} from "../_features/product/product-directions";
import {
  volumeDirections,
  type VolumeDirection,
} from "../_features/volume/volume-directions";

const control =
  "font-body inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-cyan-800/15 px-3 text-xs font-medium text-slate-600 transition hover:border-primary-light/35 hover:bg-primary-light/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-light dark:border-cyan-300/15 dark:text-slate-300 dark:hover:border-primary-dark/35 dark:hover:bg-primary-dark/5 dark:focus-visible:outline-primary-dark";

type Lab =
  | "cases"
  | "platform"
  | "platform-claude"
  | "product"
  | "home"
  | "volume"
  | "contact"
  | "footer"
  | "team"
  | "blog-page"
  | "article"
  | "blog-images"
  | "blog-cards"
  | "email-signatures"
  | "jobs"
  | "team-sol6-1";

function scrollToPreview(lab: Lab, behavior: ScrollBehavior = "instant") {
  const section =
    (lab === "platform" ? document.getElementById("platform-tools") : null) ??
    (lab === "platform-claude"
      ? document.getElementById("platform-claude-features")
      : null) ??
    document.getElementById(`${lab}-preview`);
  const toolbar = document.querySelector("[data-cases-lab-header]");
  const extraToolbar =
    lab === "team-sol6-1"
      ? (document
          .querySelector("[data-team-sol61-toolbar]")
          ?.getBoundingClientRect().height ?? 0)
      : 0;
  if (!section || !toolbar) return;
  window.scrollTo({
    top:
      window.scrollY +
      section.getBoundingClientRect().top -
      toolbar.getBoundingClientRect().height -
      extraToolbar -
      24,
    behavior,
  });
}

export function SuccessCasesLab({
  initialDirection,
  initialLab = "cases",
  initialPlatformDirection = "reference",
  initialPlatformClaudeDirection = "reference",
  initialProductDirection = "convergence",
  initialHomeDirection = "corpus",
  initialVolumeDirection = "editorial",
  initialContactDirection = "assistant",
  initialFooterDirection = "reference",
  initialTeamDirection = "indice",
  initialTeamMember,
  initialTeamSol61Direction = "editorial",
  initialTeamSol61View = "team",
  initialTeamSol61Member = "adrian-rodriguez",
  initialBlogImagesDirection = "compare",
  initialBlogCardsDirection = "open",
  initialBlogPageDirection = "base",
  initialArticleDirection = "reference",
  initialEmailSignaturesDirection = "night",
  initialJobsDirection = "index",
  initialJobsOffer,
  initialJobsLocale = "es",
  jobsData,
  blogPosts,
  blogPagePosts,
  blogPageTags,
  articlePost,
  articleBody,
}: {
  initialDirection: CaseDirection;
  initialLab?: Lab;
  initialPlatformDirection?: PlatformDirection;
  initialPlatformClaudeDirection?: PlatformClaudeDirection;
  initialProductDirection?: ProductDirection;
  initialHomeDirection?: HomeDirection;
  initialVolumeDirection?: VolumeDirection;
  initialContactDirection?: ContactDirection;
  initialFooterDirection?: FooterDirection;
  initialTeamDirection?: TeamDirection;
  initialTeamMember?: string;
  initialTeamSol61Direction?: TeamSol61Direction;
  initialTeamSol61View?: TeamSol61View;
  initialTeamSol61Member?: string;
  initialBlogImagesDirection?: BlogImagesDirection;
  initialBlogCardsDirection?: BlogCardsDirection;
  initialBlogPageDirection?: BlogPageDirection;
  initialArticleDirection?: ArticleDirection;
  initialEmailSignaturesDirection?: EmailSignaturesDirection;
  initialJobsDirection?: JobsDirection;
  initialJobsOffer?: string;
  initialJobsLocale?: JobsLabLocale;
  jobsData?: JobsLabData;
  blogPosts: BlogPost[];
  blogPagePosts: BlogPost[];
  blogPageTags: BlogTag[];
  articlePost?: BlogPost;
  articleBody?: ReactNode;
}) {
  const [articleDirection, setArticleDirection] = useState(
    initialArticleDirection,
  );
  const [emailSignaturesDirection, setEmailSignaturesDirection] = useState(
    initialEmailSignaturesDirection,
  );
  const [jobsDirection, setJobsDirection] = useState(initialJobsDirection);
  const [blogPageDirection, setBlogPageDirection] = useState(
    initialBlogPageDirection,
  );
  const [blogImagesDirection, setBlogImagesDirection] = useState(
    initialBlogImagesDirection,
  );
  const [lab, setLab] = useState<Lab>(initialLab);
  const [platformDirection, setPlatformDirection] = useState(
    initialPlatformDirection,
  );
  const [platformClaudeDirection, setPlatformClaudeDirection] = useState(
    initialPlatformClaudeDirection,
  );
  const [blogCardsDirection, setBlogCardsDirection] = useState(
    initialBlogCardsDirection,
  );
  const [direction, setDirection] = useState(initialDirection);
  const [productDirection, setProductDirection] = useState(
    initialProductDirection,
  );
  const [context, setContext] = useState(true);
  const [homeDirection, setHomeDirection] = useState(initialHomeDirection);
  const [volumeDirection, setVolumeDirection] = useState(
    initialVolumeDirection,
  );
  const [replay, setReplay] = useState(0);
  const [contactDirection, setContactDirection] = useState(
    initialContactDirection,
  );
  const [footerDirection, setFooterDirection] = useState(
    initialFooterDirection,
  );
  const [teamDirection, setTeamDirection] = useState(initialTeamDirection);
  const [teamSol61Direction, setTeamSol61Direction] = useState(
    initialTeamSol61Direction,
  );
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const proposals = useRef<HTMLDivElement>(null);
  const current = caseDirections.find((item) => item.id === direction)!;
  const activeDirection = {
    platform: platformDirection,
    "platform-claude": platformClaudeDirection,
    cases: direction,
    product: productDirection,
    home: homeDirection,
    volume: volumeDirection,
    contact: contactDirection,
    footer: footerDirection,
    team: teamDirection,
    "team-sol6-1": teamSol61Direction,
    "blog-cards": blogCardsDirection,
    "blog-images": blogImagesDirection,
    "blog-page": blogPageDirection,
    article: articleDirection,
    "email-signatures": emailSignaturesDirection,
    jobs: jobsDirection,
  }[lab];
  const availableDirections = {
    platform: platformDirections,
    "platform-claude": platformClaudeDirections,
    cases: caseDirections,
    product: productDirections,
    home: homeDirections,
    volume: volumeDirections,
    contact: contactDirections,
    footer: footerDirections,
    team: teamDirections,
    "team-sol6-1": teamSol61Directions,
    "blog-cards": blogCardsDirections,
    "blog-images": blogImagesDirections,
    "blog-page": blogPageDirections,
    article: articleDirections,
    "email-signatures": emailSignaturesDirections,
    jobs: jobsDirections,
  }[lab];

  useEffect(() => {
    const container = proposals.current;
    const active = container?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!container || !active) return;
    container.scrollTo({
      left:
        active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2,
      behavior: "instant",
    });
  }, [
    lab,
    platformDirection,
    platformClaudeDirection,
    direction,
    productDirection,
    homeDirection,
    volumeDirection,
    contactDirection,
    footerDirection,
    teamDirection,
    teamSol61Direction,
    blogCardsDirection,
    blogImagesDirection,
    blogPageDirection,
    articleDirection,
    emailSignaturesDirection,
  ]);

  useEffect(() => {
    if (
      window.location.hash !== `#${initialLab}-preview` &&
      !(
        initialLab === "platform" && window.location.hash === "#platform-tools"
      ) &&
      !(
        initialLab === "platform-claude" &&
        window.location.hash === "#platform-claude-features"
      )
    )
      return;
    let cancelled = false;
    void document.fonts.ready.then(() => {
      window.requestAnimationFrame(() => {
        if (!cancelled) scrollToPreview(initialLab);
      });
    });
    return () => {
      cancelled = true;
    };
  }, [initialLab]);

  useLayoutEffect(() => {
    const element = header.current;
    if (!element) return;
    const measure = () =>
      root.current?.style.setProperty(
        "--lab-toolbar-height",
        `${element.getBoundingClientRect().height}px`,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sync = () => {
      const params = new URL(window.location.href).searchParams;
      const variant = params.get("variant");
      const requestedLab = params.get("lab");
      setPlatformDirection(
        parsePlatformDirection(params.get("platformVariant")),
      );
      setPlatformClaudeDirection(
        parsePlatformClaudeDirection(params.get("platformClaudeVariant")),
      );
      setArticleDirection(parseArticleDirection(params.get("articleVariant")));
      setEmailSignaturesDirection(
        parseEmailSignaturesDirection(params.get("emailSignaturesVariant")),
      );
      setBlogPageDirection(
        parseBlogPageDirection(params.get("blogPageVariant")),
      );
      setJobsDirection(parseJobsDirection(params.get("jobsVariant")));
      setBlogImagesDirection(
        parseBlogImagesDirection(params.get("blogImagesVariant")),
      );
      setBlogCardsDirection(
        parseBlogCardsDirection(params.get("blogCardsVariant")),
      );
      setLab(
        requestedLab === "platform"
          ? "platform"
          : requestedLab === "platform-claude"
            ? "platform-claude"
            : requestedLab === "home"
              ? "home"
              : requestedLab === "product"
                ? "product"
                : requestedLab === "volume"
                  ? "volume"
                  : requestedLab === "contact"
                    ? "contact"
                    : requestedLab === "footer"
                      ? "footer"
                      : requestedLab === "team"
                        ? "team"
                        : requestedLab === "team-sol6-1"
                          ? "team-sol6-1"
                          : requestedLab === "blog-cards"
                            ? "blog-cards"
                            : requestedLab === "blog-images"
                              ? "blog-images"
                              : requestedLab === "blog-page"
                                ? "blog-page"
                                : requestedLab === "article"
                                  ? "article"
                                  : requestedLab === "email-signatures"
                                    ? "email-signatures"
                                    : requestedLab === "jobs"
                                      ? "jobs"
                                      : "cases",
      );
      setProductDirection(
        productDirections.find(
          (item) => item.id === params.get("productVariant"),
        )?.id ?? "convergence",
      );
      setHomeDirection(
        homeDirections.find((item) => item.id === params.get("homeVariant"))
          ?.id ?? "corpus",
      );
      setVolumeDirection(
        volumeDirections.find((item) => item.id === params.get("volumeVariant"))
          ?.id ?? "editorial",
      );
      setContactDirection(
        contactDirections.find(
          (item) => item.id === params.get("contactVariant"),
        )?.id ?? "assistant",
      );
      setFooterDirection(
        footerDirections.find((item) => item.id === params.get("footerVariant"))
          ?.id ?? "reference",
      );
      setTeamDirection(
        teamDirections.find((item) => item.id === params.get("teamVariant"))
          ?.id ?? "indice",
      );
      setTeamSol61Direction(parseTeamSol61State(params).direction);
      setDirection(
        caseDirections.find((item) => item.id === variant)?.id ??
          "trace-balanced",
      );
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const selectLab = (next: Lab) => {
    if (next === lab) return;
    setLab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("variant", direction);
    if (next === "cases") url.searchParams.delete("lab");
    else url.searchParams.set("lab", next);
    url.searchParams.set("productVariant", productDirection);
    url.searchParams.set("platformVariant", platformDirection);
    url.searchParams.set("platformClaudeVariant", platformClaudeDirection);
    url.searchParams.set("homeVariant", homeDirection);
    url.searchParams.set("volumeVariant", volumeDirection);
    url.searchParams.set("contactVariant", contactDirection);
    url.searchParams.set("footerVariant", footerDirection);
    url.searchParams.set("teamVariant", teamDirection);
    url.searchParams.set("teamSol61Variant", teamSol61Direction);
    url.searchParams.set("blogCardsVariant", blogCardsDirection);
    url.searchParams.set("blogImagesVariant", blogImagesDirection);
    url.searchParams.set("blogPageVariant", blogPageDirection);
    url.searchParams.set("articleVariant", articleDirection);
    url.searchParams.set("emailSignaturesVariant", emailSignaturesDirection);
    url.searchParams.set("jobsVariant", jobsDirection);
    url.hash = `${next}-preview`;
    // Las ofertas se leen de Directus en el servidor: si no vinieron, se recarga.
    if (next === "jobs" && !jobsData) {
      window.location.assign(url);
      return;
    }
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => {
      scrollToPreview(next);
    });
  };

  const select = (next: CaseDirection) => {
    if (next === direction) return;
    setDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("variant", next);
    url.hash = "cases-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("cases"));
  };

  const selectProduct = (next: ProductDirection) => {
    if (next === productDirection) return;
    setProductDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("productVariant", next);
    url.hash = "product-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("product"));
  };

  const selectHome = (next: HomeDirection) => {
    if (next === homeDirection) return;
    setHomeDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("homeVariant", next);
    url.hash = "home-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("home"));
  };

  const selectVolume = (next: VolumeDirection) => {
    if (next === volumeDirection) return;
    setVolumeDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("volumeVariant", next);
    url.hash = "volume-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("volume"));
  };

  const selectContact = (next: ContactDirection) => {
    if (next === contactDirection) return;
    setContactDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("contactVariant", next);
    url.hash = "contact-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("contact"));
  };

  const selectFooter = (next: FooterDirection) => {
    if (next === footerDirection) return;
    setFooterDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("footerVariant", next);
    url.hash = "footer-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("footer"));
  };

  const selectTeam = (next: TeamDirection) => {
    if (next === teamDirection) return;
    setTeamDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("teamVariant", next);
    url.hash = "team-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("team"));
  };

  const selectTeamSol61 = (next: TeamSol61Direction) => {
    if (next === teamSol61Direction) return;
    setTeamSol61Direction(next);
    const url = new URL(window.location.href);
    url.searchParams.set("teamSol61Variant", next);
    url.hash = "team-sol6-1-preview";
    window.history.pushState(null, "", url);
    window.requestAnimationFrame(() => scrollToPreview("team-sol6-1"));
  };

  const selectProposal = (id: string) => {
    switch (lab) {
      case "platform": {
        const next = parsePlatformDirection(id);
        if (next === platformDirection) return;
        setPlatformDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("platformVariant", next);
        url.hash = next === "reference" ? "platform-preview" : "platform-tools";
        window.history.pushState(null, "", url);
        window.requestAnimationFrame(() => scrollToPreview("platform"));
        break;
      }
      case "platform-claude": {
        const next = parsePlatformClaudeDirection(id);
        if (next === platformClaudeDirection) return;
        setPlatformClaudeDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("platformClaudeVariant", next);
        url.hash =
          next === "reference"
            ? "platform-claude-preview"
            : "platform-claude-features";
        window.history.pushState(null, "", url);
        window.requestAnimationFrame(() => scrollToPreview("platform-claude"));
        break;
      }
      case "email-signatures": {
        const next = parseEmailSignaturesDirection(id);
        if (next === emailSignaturesDirection) return;
        setEmailSignaturesDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("emailSignaturesVariant", next);
        url.hash = "email-signatures-preview";
        window.history.pushState(null, "", url);
        window.requestAnimationFrame(() => scrollToPreview("email-signatures"));
        break;
      }
      case "jobs": {
        const next = parseJobsDirection(id);
        if (next === jobsDirection) return;
        setJobsDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("jobsVariant", next);
        url.searchParams.delete("jobsOffer");
        url.hash = "jobs-preview";
        window.history.pushState(null, "", url);
        window.dispatchEvent(new PopStateEvent("popstate"));
        window.requestAnimationFrame(() => scrollToPreview("jobs"));
        break;
      }
      case "article": {
        const next = parseArticleDirection(id);
        if (next === articleDirection) return;
        setArticleDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("articleVariant", next);
        url.hash = "article-preview";
        window.history.pushState(null, "", url);
        window.requestAnimationFrame(() => scrollToPreview("article"));
        break;
      }
      case "blog-page": {
        const next = parseBlogPageDirection(id);
        if (next === blogPageDirection) return;
        setBlogPageDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("blogPageVariant", next);
        url.hash = "blog-page-preview";
        window.history.pushState(null, "", url);
        window.requestAnimationFrame(() => scrollToPreview("blog-page"));
        break;
      }
      case "blog-images": {
        const next = parseBlogImagesDirection(id);
        if (next === blogImagesDirection) return;
        setBlogImagesDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("blogImagesVariant", next);
        url.hash = "blog-images-preview";
        window.history.pushState(null, "", url);
        window.requestAnimationFrame(() => scrollToPreview("blog-images"));
        break;
      }
      case "blog-cards": {
        const next = parseBlogCardsDirection(id);
        if (next === blogCardsDirection) return;
        setBlogCardsDirection(next);
        const url = new URL(window.location.href);
        url.searchParams.set("blogCardsVariant", next);
        url.hash = "blog-cards-preview";
        window.history.pushState(null, "", url);
        window.requestAnimationFrame(() => scrollToPreview("blog-cards"));
        break;
      }
      case "cases":
        select(id as CaseDirection);
        break;
      case "product":
        selectProduct(id as ProductDirection);
        break;
      case "home":
        selectHome(id as HomeDirection);
        break;
      case "volume":
        selectVolume(id as VolumeDirection);
        break;
      case "contact":
        selectContact(id as ContactDirection);
        break;
      case "footer":
        selectFooter(id as FooterDirection);
        break;
      case "team":
        selectTeam(id as TeamDirection);
        break;
      case "team-sol6-1":
        selectTeamSol61(id as TeamSol61Direction);
        break;
    }
  };

  return (
    <div
      ref={root}
      data-visual-lab=""
      data-email-signatures-lab={lab === "email-signatures" ? "" : undefined}
      className="relative isolate min-h-screen bg-[#fbfdff] dark:bg-[#06111f]"
    >
      {lab !== "blog-page" &&
        lab !== "article" &&
        lab !== "email-signatures" &&
        lab !== "jobs" &&
        (lab !== "cases" || context) && <HomeMotionBackground />}
      <header
        ref={header}
        data-cases-lab-header=""
        data-team-astra={lab === "team" ? "" : undefined}
        className="sticky top-0 z-40 [scrollbar-width:none] overflow-x-auto border-b border-cyan-800/10 bg-[#fbfdff]/95 backdrop-blur-xl dark:border-cyan-300/10 dark:bg-[#06111f]/95 [&::-webkit-scrollbar]:hidden"
      >
        <div className="mx-auto flex max-w-[1440px] min-w-[520px] items-center gap-3 px-3 py-4 sm:gap-5 sm:px-10">
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/"
              title="Volver a la home"
              aria-label="Volver a la home"
              className="focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <Mark className="size-7" />
            </Link>
            <div className="hidden lg:block">
              <p className="font-display text-xs font-semibold text-[#05215e] dark:text-slate-100">
                Laboratorio visual
              </p>
              <p className="font-body mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                {lab === "cases"
                  ? "Casos · Composición"
                  : lab === "platform"
                    ? "Plataforma"
                    : lab === "platform-claude"
                      ? "Plataforma Claude"
                      : lab === "home"
                        ? "Home"
                        : lab === "volume"
                          ? "Volumen"
                          : lab === "contact"
                            ? "Contacto"
                            : lab === "footer"
                              ? "Footer"
                              : lab === "team"
                                ? "Team Astra"
                                : lab === "team-sol6-1"
                                  ? "Team sol6.1"
                                  : lab === "blog-cards"
                                    ? "Fichas blog"
                                    : lab === "blog-images"
                                      ? "Imágenes blog"
                                      : lab === "blog-page"
                                        ? "Página de blog"
                                        : lab === "article"
                                          ? "Article"
                                          : lab === "email-signatures"
                                            ? "Firmas de correo"
                                            : lab === "jobs"
                                              ? "Empleo"
                                              : "Producto"}
              </p>
            </div>
          </div>
          <label className="flex shrink-0 items-center gap-2">
            <select
              aria-label="Elegir laboratorio"
              value={lab}
              onChange={(event) => selectLab(event.target.value as Lab)}
              className={`${control} bg-white pr-7 dark:bg-[#06111f]`}
            >
              <option value="cases">Casos</option>
              <option value="product">Producto</option>
              <option value="platform">Plataforma</option>
              <option value="platform-claude">Plataforma Claude</option>
              <option value="home">Home</option>
              <option value="volume">Volumen</option>
              <option value="contact">Contacto</option>
              <option value="footer">Footer</option>
              <option value="team">Team Astra</option>
              <option value="team-sol6-1">Team sol6.1</option>
              <option value="blog-cards">Fichas blog</option>
              <option value="blog-images">Imágenes blog</option>
              <option value="blog-page">Página de blog</option>
              <option value="article">Article</option>
              <option value="email-signatures">Firmas de correo</option>
              <option value="jobs">Empleo</option>
            </select>
          </label>
          <div
            ref={proposals}
            className="relative flex min-w-0 flex-1 [scrollbar-width:none] gap-1.5 overflow-x-auto py-1 [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Elegir propuesta"
          >
            {availableDirections.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectProposal(item.id)}
                aria-pressed={activeDirection === item.id}
                className={`font-body focus-visible:outline-primary-light dark:focus-visible:outline-primary-dark inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full px-3 text-xs font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 ${activeDirection === item.id ? "bg-primary-light dark:bg-primary-dark text-white dark:text-[#06111f]" : "bg-slate-100 text-slate-600 hover:bg-slate-200/75 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10"}`}
              >
                <span className="text-[10px] opacity-65">{item.number}</span>
                {item.label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                scrollToPreview(
                  lab,
                  window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "instant"
                    : "smooth",
                )
              }
              className={control}
              title="Ir a la propuesta"
              aria-label="Ir a la propuesta"
            >
              <ArrowDown size={14} strokeWidth={1.5} />
            </button>
            {lab !== "blog-images" &&
              lab !== "platform" &&
              lab !== "platform-claude" &&
              lab !== "blog-page" &&
              lab !== "article" &&
              lab !== "email-signatures" &&
              lab !== "jobs" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setContext(!context);
                      window.requestAnimationFrame(() => scrollToPreview(lab));
                    }}
                    aria-pressed={context}
                    className={control}
                    title="Ver la propuesta en la secuencia de la home"
                  >
                    {context ? (
                      <Check size={14} strokeWidth={1.5} />
                    ) : (
                      <Layers2 size={14} strokeWidth={1.5} />
                    )}
                    <span className="hidden lg:inline">Contexto</span>
                    <span className="sr-only lg:hidden">Vista de contexto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplay((value) => value + 1)}
                    className={control}
                    title="Repetir entrada"
                    aria-label="Repetir animación de entrada"
                  >
                    <RotateCcw size={14} strokeWidth={1.5} />
                  </button>
                </>
              )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {lab === "platform" ? (
        <PlatformLab direction={platformDirection} />
      ) : lab === "platform-claude" ? (
        <PlatformClaudeLab direction={platformClaudeDirection} />
      ) : lab === "email-signatures" ? (
        <EmailSignaturesLab direction={emailSignaturesDirection} />
      ) : lab === "jobs" ? (
        <JobsLab
          direction={jobsDirection}
          data={
            jobsData ?? { status: "unavailable", offers: { es: [], en: [] } }
          }
          initialOffer={initialJobsOffer}
          initialLocale={initialJobsLocale}
        />
      ) : lab === "article" ? (
        <ArticleLab
          post={articlePost}
          posts={blogPagePosts}
          direction={articleDirection}
        >
          {articleBody}
        </ArticleLab>
      ) : lab === "blog-page" ? (
        <BlogPageLab
          posts={blogPagePosts}
          tags={blogPageTags}
          direction={blogPageDirection}
        />
      ) : lab === "blog-images" ? (
        <BlogImagesLab direction={blogImagesDirection} />
      ) : lab === "blog-cards" ? (
        <BlogCardsLab
          direction={blogCardsDirection}
          context={context}
          replay={replay}
          posts={blogPosts}
        />
      ) : lab === "home" ? (
        <HomeLab
          direction={homeDirection}
          context={context}
          replay={replay}
          onExplore={() => setContext(true)}
        />
      ) : lab === "product" ? (
        <ProductLab
          direction={productDirection}
          context={context}
          replay={replay}
        />
      ) : lab === "volume" ? (
        <VolumeLab
          posts={blogPosts}
          direction={volumeDirection}
          context={context}
          replay={replay}
        />
      ) : lab === "footer" ? (
        <FooterLab
          context={context}
          replay={replay}
          direction={footerDirection}
          contactDirection={contactDirection}
        />
      ) : lab === "team" ? (
        <TeamLab
          context={context}
          replay={replay}
          direction={teamDirection}
          initialMember={initialTeamMember}
        />
      ) : lab === "team-sol6-1" ? (
        <TeamSol61Lab
          context={context}
          replay={replay}
          direction={teamSol61Direction}
          initialView={initialTeamSol61View}
          initialMember={initialTeamSol61Member}
        />
      ) : lab === "contact" ? (
        <ContactLab
          posts={blogPosts}
          context={context}
          replay={replay}
          direction={contactDirection}
        />
      ) : (
        <main className="relative z-10">
          {!context && (
            <div className="mx-auto flex max-w-[1440px] items-start justify-between gap-6 px-5 pt-7 sm:px-10">
              <div className="max-w-2xl">
                <p className="font-display text-primary-light dark:text-primary-dark text-[10px] font-bold tracking-[0.18em] uppercase">
                  {current.id === "territorial-trace"
                    ? "Referencia"
                    : `Dirección ${current.number}`}{" "}
                  · {current.label}
                </p>
                <p className="font-body mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {current.description}
                </p>
              </div>
              <span className="font-body hidden shrink-0 rounded-full border border-cyan-800/10 px-3 py-1.5 text-[10px] text-slate-400 sm:block dark:border-cyan-300/10">
                Home sin modificar
              </span>
            </div>
          )}

          <div className="relative [clip-path:inset(0)]">
            {context && (
              <>
                <FixedSignalLayer />
                <div className="hidden lg:block">
                  <HeroPanel
                    visible={true}
                    panelRef={() => undefined}
                    layout="vertical"
                  />
                </div>
                <section className="relative overflow-hidden border-b border-cyan-800/10 px-5 py-10 sm:px-10 sm:py-16 lg:hidden dark:border-cyan-300/10">
                  <ProductSignalLeft className="fixed -bottom-80 -left-200 w-250 rotate-20 sm:-left-155" />
                  <MobileHeroContent />
                </section>
              </>
            )}

            <div
              id="cases-preview"
              className={`relative [scroll-margin-top:calc(var(--lab-toolbar-height,80px)+24px)] overflow-hidden px-5 pb-20 sm:px-10 ${direction === "trace-definitive-2" ? "pt-28 sm:pt-32" : "bg-white pt-20 dark:bg-transparent dark:bg-linear-to-br dark:from-[#030916]/80 dark:to-[#030916]/40"}`}
            >
              {direction === "trace-definitive-2" && <CasesBackground />}
              <SuccessCasesProposal
                key={`${direction}-${replay}`}
                direction={direction}
              />
            </div>

            {context && (
              <section
                aria-label="Contexto: sección del proceso de consulta"
                className={`relative px-5 py-10 sm:px-10 sm:py-16 lg:py-20 ${direction === "trace-definitive-2" ? "" : "bg-linear-to-br from-[#deedf3]/90 to-[#edf6f9]/30 dark:from-[#030916]/70 dark:to-[#030916]/30"}`}
              >
                {direction === "trace-definitive-2" && <ProcessBackground />}
                <div className="relative z-10 mx-auto w-full max-w-7xl">
                  <ClinicalProcessShowcase />
                </div>
              </section>
            )}
          </div>

          <footer className="relative border-t border-cyan-800/10 bg-[#f4f9fc]/80 dark:border-cyan-300/10 dark:bg-[#081827]/70">
            <div className="mx-auto grid w-full max-w-7xl gap-5 px-5 py-7 sm:px-10 md:grid-cols-[1fr_auto] md:items-center">
              <p className="font-body max-w-3xl text-xs leading-6 text-slate-500 dark:text-slate-400">
                Siete variantes de Trazado dentro de la secuencia hero → casos →
                proceso. Se mantiene la composición elegida y se exploran la
                precisión del mapa, las llamadas de marca y la lectura de las
                instituciones. La referencia conserva el diseño anterior con los
                contornos corregidos.
              </p>
              <Link href="/" className={`${control} justify-self-start`}>
                <ArrowLeft size={14} strokeWidth={1.5} />
                Volver a la home
              </Link>
              <p className="font-body text-[10px] leading-5 text-slate-400 md:col-span-2">
                Cartografía: Instituto Geográfico Nacional ·{" "}
                <a
                  href="https://www.geoboundaries.org/api/current/gbOpen/ESP/ADM1/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-primary-light dark:hover:text-primary-dark underline decoration-slate-300 underline-offset-2 dark:decoration-slate-600"
                >
                  geoBoundaries, España ADM1 (2017)
                </a>{" "}
                · CC BY 4.0. Geometría simplificada.
              </p>
            </div>
          </footer>
        </main>
      )}
    </div>
  );
}
