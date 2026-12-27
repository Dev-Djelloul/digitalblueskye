import '../scripts/answer-languages.js';

// Code → nom dans la langue : seuls ces codes sont acceptés et entrent dans le prompt.
export const ANSWER_LANGUAGES = new Map(
  globalThis.DBS_ANSWER_LANGUAGES.flatMap(([, list]) => list.map(([code, native]) => [code, native]))
);

// Nom donné au modèle : « inuktitut (ᐃᓄᒃᑎᑐᑦ) ».
export function answerLanguageName(code, lang) {
  const native = ANSWER_LANGUAGES.get(code);
  const localized = new Intl.DisplayNames([lang], { type: 'language', fallback: 'none' }).of(code)
    || globalThis.DBS_ANSWER_LANGUAGE_NAMES[code]?.[lang === 'en' ? 1 : 0];
  return localized && localized !== native ? `${localized} (${native})` : native;
}
