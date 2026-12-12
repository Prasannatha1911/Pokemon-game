/**
 * Editable birthday configuration.
 * Change the recipient name, envelope title, exact letter body, or signatures here.
 */
export interface BirthdayConfig {
  recipientName: string;
  envelopeTitle: string;
  highlightLine: string;
  /** Exact paragraphs shown line by line in the handwritten birthday letter. */
  letterParagraphs: string[];
  photoPlaceholderLabel: string;
  photoPlaceholderHint: string;
  /** Optional photo URL — leave empty to display the keepsake photo frame placeholder. */
  photoUrl: string;
  signaturesHeading: string;
  defaultSignatures: string[];
}

export const BIRTHDAY_CONFIG: BirthdayConfig = {
  recipientName: 'Iru',
  envelopeTitle: 'A LETTER FROM MISFITS ',
  highlightLine: 'Happy birthday Iru',
  letterParagraphs: [
    "Happy bday to the most beloved intellectual nerd of beyond. We know that your brain isn't just an organ it's like ohara library. Hope you loved our surprise even though it's late. You ain't ordinary and so are we. You are never lost in ur path. Hope u remember us whenever you feel lonely so we can make you feel less lonely.",
    'Happy birthday Iru',
  ],
  photoPlaceholderLabel: 'Our Memory Frame',
  photoPlaceholderHint: 'Drop a favorite group photo here in src/config/birthdayConfig.ts',
  photoUrl: '',
  signaturesHeading: 'With love from the Misfits',
  defaultSignatures: ['Your Misfits Crew', 'Always on your team', 'Beyond the last question'],
};
