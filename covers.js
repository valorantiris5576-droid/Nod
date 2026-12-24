const KINDS = ['race', 'puzzle', 'sim', 'grow', 'action'];

export const coverFor = genre => `art/g-${KINDS.includes(genre) ? genre : 'etc'}.webp`;
