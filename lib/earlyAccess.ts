/**
 * Early-access requests are collected by Formspree.
 *
 * The /early-access form posts here, and the marketing CTAs show
 * "Join the waitlist" while this is set. Set it to '' to close the waitlist:
 * the page then explains that requests aren't open, and the CTAs fall back
 * to the existing sign-up flow.
 */
export const FORM_ENDPOINT: string = 'https://formspree.io/f/xqpklprd';

/** Kept for existing imports. */
export const FORMSPREE_ENDPOINT = FORM_ENDPOINT;

export const WAITLIST_ENABLED = FORM_ENDPOINT !== '';

export const EARLY_ACCESS_PATH = '/early-access';

/** Where people can ask for help getting set up. */
export const SETUP_HELP_EMAIL = 'info@aethyl.com';
