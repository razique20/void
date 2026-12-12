/**
 * Early-access requests are collected by Formspree.
 *
 * Set NEXT_PUBLIC_FORMSPREE_FORM_ID to the form's ID (the part after
 * https://formspree.io/f/). Until it is set, the /early-access page explains
 * that requests are not open yet, and the marketing CTAs keep pointing at
 * the existing sign-up flow instead of "Join the waitlist".
 */
export const FORMSPREE_FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID?.trim() || '';

export const FORMSPREE_ENDPOINT = FORMSPREE_FORM_ID
  ? `https://formspree.io/f/${FORMSPREE_FORM_ID}`
  : '';

export const WAITLIST_ENABLED = FORMSPREE_ENDPOINT !== '';

export const EARLY_ACCESS_PATH = '/early-access';

/** Where people can ask for help getting set up. */
export const SETUP_HELP_EMAIL = 'info@aethyl.com';
