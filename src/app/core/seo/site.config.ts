// Configuration du site : source unique, lue par Angular ET par les scripts Node
// (scripts/seo/generate-seo-files.mjs). Garder ce fichier en TypeScript « simple »
// (pas d'enum, pas d'import) pour que Node puisse l'exécuter directement.

export const SITE_NAME = 'Personality Lens';

/**
 * URL publique du site, sans « / » final.
 * TODO : remplacer par le vrai domaine dès qu'il est choisi (et l'ajouter à NG_ALLOWED_HOSTS).
 */
export const SITE_URL = 'https://personality-lens.vercel.app';

export const SITE_LANGUAGE = 'en';

export const DEFAULT_DESCRIPTION =
  'Everyday problems explained through MBTI and Objective Personality, written by a human editor-in-chief with the help of AI.';

/**
 * Robots d'entraînement des IA (GPTBot, ClaudeBot, Google-Extended, CCBot).
 * true : le site peut servir à entraîner les futurs modèles (meilleure notoriété à long terme).
 * false : on les bloque ; la présence dans les réponses de recherche IA n'est pas affectée.
 */
export const ALLOW_AI_TRAINING = true;
