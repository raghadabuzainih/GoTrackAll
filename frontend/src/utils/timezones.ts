/** The time zone the browser is in, e.g. "Asia/Riyadh". */
export function getBrowserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

/** Every time zone name the browser knows (about 400), for the profile page's picker. */
export function getAllTimeZones(): string[] {
  const zones = Intl.supportedValuesOf('timeZone');
  // Some browsers leave out "UTC" from this list; make sure it's there
  return zones.includes('UTC') ? zones : ['UTC', ...zones];
}
