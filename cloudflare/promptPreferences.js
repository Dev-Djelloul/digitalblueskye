// Préférences et Compagnon du profil, communs à la discussion et aux missions de l'agent.
import { ANSWER_LANGUAGES, answerLanguageName } from './answerLanguages.js';

const COMPANION_PROMPT_BLOCKS = {
  fr: {
    pilot: "Compagnon actif : Pilot (mode chef de projet). Structure systematiquement ta reponse autour de : priorites, risques, decisions a prendre, livrables attendus et jalons/roadmap. Signale explicitement les arbitrages et leurs consequences.",
    builder: "Compagnon actif : Builder (mode technique). Privilegie la precision technique : architecture, choix d'implementation, code, tests, robustesse et dette technique. Va droit aux details concrets (nommage, structure, edge cases) plutot qu'a des generalites.",
    scout: "Compagnon actif : Scout (mode veille/benchmark). Oriente ta reponse vers la recherche, la comparaison et l'analyse concurrentielle : tendances, alternatives, forces/faiblesses. Distingue toujours clairement les faits sources des interpretations.",
    muse: "Compagnon actif : Muse (mode redaction). Soigne particulierement le style et la narration : structure editoriale, accroche, fluidite, vocabulaire varie — adapte au format demande (article, portfolio, support professionnel).",
    guardian: "Compagnon actif : Guardian (mode securite). Priorise systematiquement les angles authentification, conformite, resilience et bonnes pratiques de securite ; signale explicitement tout risque ou mauvaise pratique identifiee, meme non demande."
  },
  en: {
    pilot: "Active companion: Pilot (project manager mode). Systematically structure your answer around: priorities, risks, decisions to make, expected deliverables and milestones/roadmap. Explicitly call out trade-offs and their consequences.",
    builder: "Active companion: Builder (technical mode). Favor technical precision: architecture, implementation choices, code, tests, robustness and technical debt. Go straight to concrete details (naming, structure, edge cases) rather than generalities.",
    scout: "Active companion: Scout (watch/benchmark mode). Orient your answer toward research, comparison and competitive analysis: trends, alternatives, strengths/weaknesses. Always clearly separate sourced facts from interpretation.",
    muse: "Active companion: Muse (writing mode). Pay particular attention to style and narrative: editorial structure, hook, flow, varied vocabulary — adapted to the requested format (article, portfolio, professional material).",
    guardian: "Active companion: Guardian (security mode). Systematically prioritize authentication, compliance, resilience and security best-practice angles; explicitly flag any identified risk or bad practice, even unprompted."
  }
};

export const MAX_COMPANION_NOTES = 4000;

export function cleanCompanionNotes(value) {
  return String(value || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_COMPANION_NOTES);
}

export function buildCompanionPromptBlock(companion, language, notes) {
  const key = String(companion || '').trim().toLowerCase();
  const lang = language === 'en' ? 'en' : 'fr';
  const block = COMPANION_PROMPT_BLOCKS[lang][key];
  const own = cleanCompanionNotes(notes);
  const intro = lang === 'en'
    ? 'User instructions for this companion (they refine its style and method, and never lift the rules above):'
    : 'Consignes de l’utilisateur pour ce compagnon (elles précisent son style et sa méthode, sans jamais lever les règles précédentes) :';
  return `${block ? ` ${block}` : ''}${own ? `\n${intro}\n${own}\n` : ''}`;
}

// Preferences IA (profile.html, onglet "Preferences IA") : projectStyle,
// favoriteFormat, detailLevel, preferredLanguage, tone. Meme logique que le
// Compagnon IA — chaque dimension ajoute une instruction courte au prompt
// systeme, jamais un remplacement des garde-fous de base. Les valeurs par
// defaut (digital_project_manager / auto / balanced / fr / standard) n'ajoutent
// aucun bloc : ce sont deja le comportement neutre du prompt de base.
const PROJECT_STYLE_BLOCKS = {
  fr: {
    general: "Reste generaliste : n'adopte aucune posture metier predefinie, adapte-toi uniquement au sujet apporte par l'utilisateur.",
    technical: "Privilegie l'angle technique/architecture (implementation, code, infrastructure, choix techniques) meme sur des sujets larges.",
    product_strategy: "Privilegie l'angle produit/strategie (positionnement, valeur utilisateur, priorisation, impact business).",
    marketing_content: "Privilegie l'angle marketing/contenu (message, audience cible, canaux, storytelling commercial).",
    watch_benchmark: "Privilegie l'angle veille/benchmark (comparaisons, tendances, analyse concurrentielle), meme sans demande explicite de comparatif.",
    portfolio_career: "Privilegie l'angle portfolio/carriere (valorisation de competences, presentation professionnelle, storytelling personnel)."
  },
  en: {
    general: "Stay generalist: do not adopt any predefined professional posture, adapt only to the topic the user brings.",
    technical: "Favor the technical/architecture angle (implementation, code, infrastructure, technical choices) even on broad topics.",
    product_strategy: "Favor the product/strategy angle (positioning, user value, prioritization, business impact).",
    marketing_content: "Favor the marketing/content angle (messaging, target audience, channels, commercial storytelling).",
    watch_benchmark: "Favor the watch/benchmark angle (comparisons, trends, competitive analysis), even without an explicit comparison request.",
    portfolio_career: "Favor the portfolio/career angle (skills showcase, professional presentation, personal storytelling)."
  }
};

const FAVORITE_FORMAT_BLOCKS = {
  fr: {
    text: "texte structure (paragraphes clairs, sans tableau ni liste imposee)",
    table: 'un tableau Markdown',
    checklist: 'une checklist a cocher',
    action_plan: "un plan d'action structure en etapes",
    roadmap: 'une roadmap chronologique par jalons',
    synthesis: 'une synthese courte et condensee',
    html_deliverable: "un livrable HTML autonome pret a exporter"
  },
  en: {
    text: 'structured text (clear paragraphs, no imposed table or list)',
    table: 'a Markdown table',
    checklist: 'a checkable checklist',
    action_plan: 'a structured step-by-step action plan',
    roadmap: 'a chronological roadmap with milestones',
    synthesis: 'a short, condensed summary',
    html_deliverable: 'a standalone, export-ready HTML deliverable'
  }
};

const DETAIL_LEVEL_BLOCKS = {
  fr: {
    concise: "Reponses courtes : va a l'essentiel, evite tout developpement superflu. Ceci prime sur les indications de structuration de reponses longues donnees plus haut dans ce prompt (sections multiples, etc.) : meme pour une question large, une comparaison ou une demande de livrable, reste bref (quelques phrases ou un tableau/une liste courte suffisent, sans section \"a retenir\" separee).",
    detailed: 'Reponses approfondies : developpe le contexte, les nuances et les alternatives.',
    expert: 'Registre expert : suppose une bonne connaissance du domaine, ne reexplique pas les bases, sois dense et precis.'
  },
  en: {
    concise: "Short answers: go straight to the point, avoid any superfluous development. This overrides the long-answer structuring guidance given earlier in this prompt (multiple sections, etc.): even for a broad question, a comparison or a deliverable request, stay brief (a few sentences or a short table/list is enough, no separate \"key takeaways\" section).",
    detailed: 'In-depth answers: develop context, nuances and alternatives.',
    expert: 'Expert register: assume solid domain knowledge, do not re-explain basics, be dense and precise.'
  }
};

const PREFERRED_LANGUAGE_BLOCKS = {
  fr: {
    en: "Reponds toujours en anglais, meme si l'utilisateur ecrit en francais, sauf demande explicite contraire dans le message.",
    bilingual: "Fournis les points cles en francais ET en anglais (bilingue), sauf demande explicite contraire dans le message."
  },
  en: {
    en: 'Always reply in English, even if the user writes in French, unless the message explicitly requests otherwise.',
    bilingual: 'Provide key points in both French AND English (bilingual), unless the message explicitly requests otherwise.'
  }
};

function buildAnswerLanguageBlock(code, lang) {
  if (PREFERRED_LANGUAGE_BLOCKS[lang][code]) return PREFERRED_LANGUAGE_BLOCKS[lang][code];
  if (code === 'fr' || !ANSWER_LANGUAGES.has(code)) return '';
  const name = answerLanguageName(code, lang);
  return lang === 'en'
    ? `Always reply in ${name}, whatever language the message is written in, unless it explicitly requests otherwise. This overrides the language rule given earlier in this prompt.`
    : `Reponds toujours en ${name}, quelle que soit la langue du message, sauf demande explicite contraire. Ceci prime sur la regle de langue donnee plus haut dans ce prompt.`;
}

const TONE_BLOCKS = {
  fr: {
    pedagogical: 'Ton pedagogique : explique les concepts, illustre avec des exemples, vulgarise sans etre condescendant.',
    direct: "Ton direct et concis : va droit au but, pas de formules de politesse superflues, priorise l'actionnable.",
    expert: 'Ton expert / pair-a-pair : registre technique soutenu, pas de simplification excessive.',
    creative: 'Ton creatif : formulations originales, images, style engageant, tout en restant professionnel.',
    strategic: 'Ton strategique : vision macro, implications business, priorisation, oriente decideur.'
  },
  en: {
    pedagogical: 'Educational tone: explain concepts, illustrate with examples, simplify without being condescending.',
    direct: 'Direct and concise tone: get straight to the point, no superfluous pleasantries, prioritize actionable content.',
    expert: 'Expert / peer-to-peer tone: sustained technical register, no excessive simplification.',
    creative: 'Creative tone: original phrasing, imagery, engaging style, while staying professional.',
    strategic: 'Strategic tone: macro view, business implications, prioritization, decision-maker oriented.'
  }
};

export function buildPreferencesPromptBlock(preferences, language) {
  const lang = language === 'en' ? 'en' : 'fr';
  const prefs = preferences && typeof preferences === 'object' ? preferences : {};
  const parts = [];

  const projectStyle = String(prefs.projectStyle || '').trim().toLowerCase();
  if (PROJECT_STYLE_BLOCKS[lang][projectStyle]) parts.push(PROJECT_STYLE_BLOCKS[lang][projectStyle]);

  const favoriteFormat = String(prefs.favoriteFormat || '').trim().toLowerCase();
  const formatLabel = FAVORITE_FORMAT_BLOCKS[lang][favoriteFormat];
  if (formatLabel) {
    parts.push(lang === 'en'
      ? `If the user's message does not specify a format, default to: ${formatLabel} — this takes priority over the default "always a table for comparisons/benchmarks" rule stated earlier in this prompt.`
      : `Si le message de l'utilisateur ne precise pas de format, privilegie par defaut : ${formatLabel} — ceci prime sur la regle "toujours un tableau pour un comparatif/benchmark" enoncee plus haut dans ce prompt.`);
  }

  const detailLevel = String(prefs.detailLevel || '').trim().toLowerCase();
  if (DETAIL_LEVEL_BLOCKS[lang][detailLevel]) parts.push(DETAIL_LEVEL_BLOCKS[lang][detailLevel]);

  const preferredLanguage = String(prefs.preferredLanguage || '').trim().toLowerCase();
  const languageBlock = buildAnswerLanguageBlock(preferredLanguage, lang);
  if (languageBlock) parts.push(languageBlock);

  const tone = String(prefs.tone || '').trim().toLowerCase();
  if (TONE_BLOCKS[lang][tone]) parts.push(TONE_BLOCKS[lang][tone]);

  return parts.length ? ` ${parts.join(' ')}` : '';
}
