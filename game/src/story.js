// Story data: items, objectives, tiered hints and journal beats.
export const ITEMS = {
  letter: { icon: '✉️', name: 'Dawn letter', look: 'Sealed with red wax. Addressed, in careful ink: “Wren, before first light.”' },
  watch: { icon: '🕰️', name: 'Pocket watch', look: 'Four minutes to dawn by harbour time. It ticks like it is enjoying this.' },
  twine: { icon: '🧵', name: 'Twine', look: 'Strong harbour twine. It wants a hook and a purpose.' },
  hook: { icon: '🪝', name: 'Bent hook', look: 'A bent brass hook, polished by somebody else’s bad luck.' },
  line: { icon: '🎣', name: 'Fishing line', look: 'Twine plus hook: now officially a rescue device for small shiny things.' },
  token: { icon: '🪙', name: 'Market token', look: 'A star-stamped token. Lina’s bakery takes exactly one for a warm bun.' },
  bun: { icon: '🥐', name: 'Warm bun', look: 'Still warm, glazed, and morally impossible for a gull to refuse.' },
  clapper: { icon: '🔔', name: 'Bell clapper', look: 'The ferry bell’s missing voice, faintly smelling of gull.' },
  key: { icon: '🗝️', name: 'Keeper key', look: 'A heavy key with a sun stamped on its bow.' },
};
export function stageOf(state) {
  const f = state.flags;
  if (f.letterDelivered) return 'done';
  if (state.scene === 'dawn') return 'deliver';
  if (f.keyTaken) return 'unlock';
  if (state.scene === 'lighthouse') return 'lens';
  if (f.clapperFitted) return 'ferry';
  if (f.clapperTaken) return 'fitClapper';
  if (f.clapperDropped) return 'takeClapper';
  if (f.bunTaken) return 'feedGull';
  if (f.tokenTaken) return 'buyBun';
  if (state.inventory.includes('line')) return 'fishToken';
  if (f.twineTaken && f.hookTaken) return 'combine';
  return 'gather';
}
export const OBJECTIVES = {
  gather: 'Find a way to recover the ferry bell’s clapper.',
  combine: 'Combine the twine and hook in your inventory.',
  fishToken: 'Fish something useful from the market drain.',
  buyBun: 'Trade the token at Lina’s bakery.',
  feedGull: 'Offer breakfast to the gull holding the clapper.',
  takeClapper: 'Pick up the dropped bell clapper.',
  fitClapper: 'Give the clapper to Bram at the ferry bell.',
  ferry: 'Board the Tidewing with Bram.',
  lens: 'Open the lighthouse keeper’s compartment.',
  unlock: 'Unlock the lighthouse door.',
  deliver: 'Give Wren the dawn letter.',
  done: 'Delivered before dawn. The tide can turn now.',
};
export const HINTS = {
  gather: ['Bram and the painted sign agree: a gull has the clapper, and gulls trade shiny things for breakfast.',
    'You need a bun. Lina sells one for a token, and something star-stamped glints in the market drain.',
    'Take the twine by the crates and the hook by the bucket, combine them, then fish the market drain.'],
  combine: ['Select the twine, then click the hook. Or the other way round; Mara is flexible.'],
  fishToken: ['The old fountain drain in the market has a star-stamped token under its grate. Use the fishing line there.'],
  buyBun: ['Give the token to Lina at the bakery stall.'],
  feedGull: ['Use the warm bun on the gull above the ferry bell in the harbour.'],
  takeClapper: ['The clapper is on the pier under the bell. Pick it up.'],
  fitClapper: ['Give the clapper to Bram, or use it on the ferry bell.'],
  ferry: ['Click the Tidewing ferry to cross to the lighthouse.'],
  lens: ['Read the lens chart, then press the mirror shutters in its order: amber, teal, rose.'],
  unlock: ['Use the keeper key on the lighthouse door.'],
  deliver: ['Talk to Wren, or use the dawn letter on Wren or the post slot.'],
  done: ['You finished. Restart any time; the gull remembers nothing, unlike everyone else.'],
};
export const JOURNAL_START = [
  '04:56 — One sealed letter for Wren at Dawn Light. Deliver before first light, no excuses, especially not gulls.',
];
