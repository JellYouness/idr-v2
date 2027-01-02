import type { Lang } from "./i18n";
import * as en from "./portfolio-content";
import * as fr from "./portfolio-content.fr";
import { cases, projects } from "./projects";
import { casesFr, factsFr, labelsFr, projectsFr, type Translation } from "./projects.fr";
import type { Project } from "./types";

/** The texts of the home page, in the given language */
export const contentFor = (lang: Lang) => (lang === "fr" ? fr : en);

function toFrench<P extends Project>(project: P, text: Translation | undefined): P {
  if (!text) return project; // not translated yet: shown in English
  return {
    ...project,
    title: text.title ?? project.title,
    about: text.about,
    notes: text.notes.map(([title, body]) => ({ title, text: body })),
    info: project.info.map(({ label, value }) => ({
      label: labelsFr[label] ?? label,
      value: factsFr[value] ?? value.replace(/^(\d+) seconds$/, "$1 secondes").replace(/^(\d+)-second excerpt$/, "Extrait de $1 secondes"),
    })),
  };
}

const english = { projects, cases };
const french = {
  projects: projects.map((p) => toFrench(p, projectsFr[p.slug])),
  cases: cases.map((c) => toFrench(c, casesFr[c.slug])),
};

/** Every project and case, in the given language */
export const workFor = (lang: Lang) => (lang === "fr" ? french : english);
