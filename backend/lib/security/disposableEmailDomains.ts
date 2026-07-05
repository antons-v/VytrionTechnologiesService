/**
 * Blocklist of known disposable / throwaway email providers.
 *
 * This is a pragmatic subset of the most common services. Email *ownership* is
 * still proven via the verification link sent on registration — this list is an
 * extra, fast first line of defence that rejects obvious throwaway domains up
 * front (better UX than letting them register and never verify).
 */
const DISPOSABLE_EMAIL_DOMAINS = new Set<string>([
  '0clock.net',
  '10minutemail.com',
  '10minutemail.net',
  '20minutemail.com',
  '33mail.com',
  'anonbox.net',
  'anonymbox.com',
  'binkmail.com',
  'bobmail.info',
  'bugmenot.com',
  'burnermail.io',
  'byom.de',
  'cock.li',
  'dispostable.com',
  'discard.email',
  'discardmail.com',
  'dropmail.me',
  'einrot.com',
  'emailondeck.com',
  'emailtemporario.com.br',
  'fakeinbox.com',
  'fakemail.net',
  'fakemailgenerator.com',
  'gerztelad.com',
  'getairmail.com',
  'getnada.com',
  'guerrillamail.com',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamail.biz',
  'guerrillamailblock.com',
  'harakirimail.com',
  'inboxalias.com',
  'inboxbear.com',
  'incognitomail.com',
  'jetable.org',
  'mail-temporaire.fr',
  'mail.tm',
  'mail7.io',
  'mailcatch.com',
  'maildrop.cc',
  'maileater.com',
  'mailexpire.com',
  'mailforspam.com',
  'mailinator.com',
  'mailinator.net',
  'mailnesia.com',
  'mailnull.com',
  'mailsac.com',
  'mailtemp.info',
  'mintemail.com',
  'mohmal.com',
  'moakt.com',
  'mytemp.email',
  'mytrashmail.com',
  'nada.email',
  'no-spam.ws',
  'nowmymail.com',
  'objectmail.com',
  'obobbo.com',
  'odaymail.com',
  'sharklasers.com',
  'spam4.me',
  'spamavert.com',
  'spambog.com',
  'spambox.us',
  'spamfree24.org',
  'spamgourmet.com',
  'spamhole.com',
  'tempail.com',
  'temp-mail.io',
  'temp-mail.org',
  'tempinbox.com',
  'tempmail.com',
  'tempmail.net',
  'tempmail.plus',
  'tempmailaddress.com',
  'tempmailo.com',
  'tempr.email',
  'throwawaymail.com',
  'trashmail.com',
  'trashmail.de',
  'trashmail.net',
  'trbvm.com',
  'tutuapp.bid',
  'vomoto.com',
  'wegwerfmail.de',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
  'zetmail.com',
])

/**
 * Returns true when the email's domain is a known disposable provider.
 * Defensive: malformed input returns false (the zod .email() check handles format).
 */
export function isDisposableEmail(email: string): boolean {
  const at = email.lastIndexOf('@')
  if (at === -1) return false
  const domain = email.slice(at + 1).trim().toLowerCase()
  return DISPOSABLE_EMAIL_DOMAINS.has(domain)
}

export { DISPOSABLE_EMAIL_DOMAINS }
