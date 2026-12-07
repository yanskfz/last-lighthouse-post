// Game engine: scenes, walking, hotspots, dialogue, inventory and puzzle state.
import { scenePainters } from './scenes.js';
import { maraSvg, npcForScene } from './characters.js';
import { ITEMS, OBJECTIVES, HINTS, JOURNAL_START, stageOf } from './story.js';
import { sounds } from './audio.js';

const $ = (id) => document.getElementById(id);
const freshState = () => ({
  scene: 'harbor', verb: 'use', selected: null, inventory: ['letter', 'watch'],
  flags: {}, lensStep: 0, hintCount: 0, actions: 0, startedAt: Date.now(),
  journal: [...JOURNAL_START], maraX: 43,
});
let state = freshState();
let dialogueQueue = [];
let walkingTimer = null;

const HOTSPOTS = {
  harbor: [
    { id: 'ferry', label: 'Tidewing ferry', x: 25, y: 48, w: 34, h: 38, walk: 42 },
    { id: 'bell', label: 'Ferry bell', x: 60, y: 40, w: 13, h: 34, walk: 62 },
    { id: 'bram', label: 'Bram the ferryman', x: 15, y: 52, w: 11, h: 34, walk: 28 },
    { id: 'gull', label: 'Gull with something shiny', x: 69, y: 36, w: 12, h: 14, walk: 66 },
    { id: 'sign', label: 'Painted sign', x: 85, y: 57, w: 11, h: 16, walk: 82 },
    { id: 'twine', label: 'Spool of twine', x: 15, y: 76, w: 10, h: 13, walk: 24 },
    { id: 'hook', label: 'Bucket and bent hook', x: 77, y: 73, w: 9, h: 16, walk: 74 },
    { id: 'marketExit', label: 'Lane to the night market →', x: 91, y: 28, w: 9, h: 28, walk: 88 },
    { id: 'lighthouseView', label: 'Dawn Light lighthouse', x: 78, y: 12, w: 14, h: 30, walk: 70 },
  ],
  market: [
    { id: 'lina', label: 'Lina’s bakery', x: 8, y: 45, w: 27, h: 42, walk: 34 },
    { id: 'drain', label: 'Old fountain drain', x: 39, y: 76, w: 22, h: 16, walk: 50 },
    { id: 'clock', label: 'Market clock tower', x: 42, y: 8, w: 15, h: 48, walk: 50 },
    { id: 'glass', label: 'Glass & Clocks stall', x: 65, y: 45, w: 27, h: 42, walk: 66 },
    { id: 'tree', label: 'Starfruit tree', x: 52, y: 36, w: 14, h: 38, walk: 58 },
    { id: 'harborExit', label: '← Lane to the harbour', x: 0, y: 28, w: 8, h: 30, walk: 12 },
  ],
  lighthouse: [
    { id: 'door', label: 'Lighthouse door', x: 44, y: 58, w: 11, h: 28, walk: 50 },
    { id: 'chart', label: 'Lens-order chart', x: 13, y: 52, w: 17, h: 22, walk: 30 },
    { id: 'shutterAmber', label: 'Amber mirror shutter', x: 32, y: 74, w: 7, h: 16, walk: 38 },
    { id: 'shutterTeal', label: 'Teal mirror shutter', x: 38, y: 74, w: 7, h: 16, walk: 44 },
    { id: 'shutterRose', label: 'Rose mirror shutter', x: 44, y: 74, w: 7, h: 16, walk: 50 },
    { id: 'sundial', label: 'Sundial', x: 68, y: 72, w: 16, h: 20, walk: 68 },
    { id: 'cottage', label: 'Keeper’s cottage', x: 66, y: 52, w: 19, h: 28, walk: 70 },
    { id: 'returnFerry', label: 'Ferry back to harbour', x: 2, y: 62, w: 15, h: 24, walk: 16 },
  ],
  dawn: [
    { id: 'wren', label: 'Wren the keeper', x: 66, y: 52, w: 11, h: 34, walk: 60 },
    { id: 'lens', label: 'Great lens', x: 37, y: 18, w: 26, h: 48, walk: 48 },
    { id: 'slot', label: 'Dawn post slot', x: 44, y: 61, w: 12, h: 14, walk: 50 },
    { id: 'town', label: 'Harbour town below', x: 3, y: 55, w: 24, h: 28, walk: 28 },
  ],
};

function say(speaker, line, choices = null) {
  dialogueQueue.push({ speaker, line, choices });
  showDialogue();
}
function sayMany(pairs, choices = null) {
  pairs.forEach(([speaker, line], i) => say(speaker, line, i === pairs.length - 1 ? choices : null));
}
function showDialogue() {
  const current = dialogueQueue[0];
  if (!current) return;
  $('speaker').textContent = current.speaker;
  $('speaker').style.background = { Mara: '#f4b860', Bram: '#8fe3d4', Lina: '#ff8fa3', Wren: '#c39bff', Hint: '#ffe89a', Journal: '#d9c49a' }[current.speaker] || '#f4b860';
  $('line').textContent = current.line;
  const box = $('choices'); box.innerHTML = '';
  (current.choices || []).forEach(([label, action]) => {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = label;
    button.onclick = () => { sounds.click(); dialogueQueue.shift(); action(); showDialogue(); };
    box.append(button);
  });
  $('next-btn').style.display = dialogueQueue.length > 1 ? 'block' : 'none';
}
$('next-btn').onclick = () => { dialogueQueue.shift(); showDialogue(); };
function journal(text) { if (!state.journal.includes(text)) state.journal.push(text); }
function addItem(id) { if (!state.inventory.includes(id)) state.inventory.push(id); renderInventory(); }
function removeItem(id) { state.inventory = state.inventory.filter((x) => x !== id); if (state.selected === id) state.selected = null; renderInventory(); }
function has(id) { return state.inventory.includes(id); }

function render() {
  $('scene').innerHTML = scenePainters[state.scene](state);
  $('objective').textContent = OBJECTIVES[stageOf(state)];
  const hotspots = $('hotspots'); hotspots.innerHTML = '';
  HOTSPOTS[state.scene].forEach((spot, index) => {
    const button = document.createElement('button');
    button.className = 'hotspot'; button.type = 'button'; button.dataset.id = spot.id;
    button.setAttribute('aria-label', spot.label);
    Object.assign(button.style, { left: spot.x + '%', top: spot.y + '%', width: spot.w + '%', height: spot.h + '%' });
    button.onmouseenter = (event) => showTooltip(spot.label, event);
    button.onmousemove = (event) => showTooltip(spot.label, event);
    button.onmouseleave = () => { $('tooltip').style.opacity = 0; };
    button.onclick = () => walkTo(spot.walk, () => interact(spot.id));
    button.dataset.index = index;
    hotspots.append(button);
  });
  const actors = $('actors'); actors.innerHTML = '';
  const npc = npcForScene[state.scene];
  if (npc && !(state.scene === 'harbor' && state.flags.ferryCrossed)) {
    const el = document.createElement('div');
    el.className = 'actor'; el.id = npc.id; el.innerHTML = npc.svg();
    Object.assign(el.style, { left: npc.left, bottom: npc.bottom, width: npc.width });
    actors.append(el);
  }
  const mara = document.createElement('div');
  mara.className = 'actor'; mara.id = 'mara'; mara.innerHTML = maraSvg();
  mara.style.left = state.maraX + '%';
  actors.append(mara);
  renderInventory();
}
function showTooltip(text, event) {
  const tip = $('tooltip');
  tip.textContent = (state.selected ? `Use ${ITEMS[state.selected].name} on ` : '') + text;
  tip.style.left = event.clientX + 'px'; tip.style.top = event.clientY + 'px'; tip.style.opacity = 1;
}
function renderInventory() {
  const box = $('inventory'); box.innerHTML = '';
  state.inventory.forEach((id) => {
    const button = document.createElement('button');
    button.className = 'item' + (state.selected === id ? ' selected' : '');
    button.type = 'button'; button.dataset.item = id;
    button.setAttribute('aria-label', ITEMS[id].name);
    button.innerHTML = `<span class="icon">${ITEMS[id].icon}</span><span class="name">${ITEMS[id].name}</span>`;
    button.onclick = () => clickItem(id);
    box.append(button);
  });
  $('selected-label').textContent = state.selected
    ? `${ITEMS[state.selected].name} selected — click a place or person to use it.`
    : 'Click a glowing place, or pick an object to use it.';
}
function clickItem(id) {
  sounds.click();
  if (state.verb === 'look') { say('Mara', ITEMS[id].look); return; }
  if (state.selected && state.selected !== id) {
    const pair = [state.selected, id].sort().join('+');
    if (pair === 'hook+twine') {
      removeItem('twine'); removeItem('hook'); addItem('line'); state.selected = 'line'; sounds.pickup();
      journal('Twine + bent hook = a fishing line. The market drain never stood a chance.');
      say('Mara', 'Twine, hook, optimism. A fishing line fit for rescuing small shiny things.');
      render(); return;
    }
    say('Mara', `The ${ITEMS[state.selected].name.toLowerCase()} and the ${ITEMS[id].name.toLowerCase()} refuse to become a third thing.`);
    state.selected = id; renderInventory(); return;
  }
  state.selected = state.selected === id ? null : id;
  renderInventory();
}
function walkTo(x, done) {
  $('tooltip').style.opacity = 0;
  const mara = $('mara');
  if (!mara) { done(); return; }
  const distance = Math.abs(x - state.maraX);
  mara.style.transform = x < state.maraX ? 'scaleX(-1)' : 'scaleX(1)';
  mara.classList.add('walking');
  state.maraX = x; mara.style.left = x + '%';
  clearTimeout(walkingTimer);
  walkingTimer = setTimeout(() => { mara.classList.remove('walking'); done(); }, Math.min(700, 180 + distance * 14));
}
function goScene(scene, x, line) {
  state.scene = scene; state.maraX = x; state.selected = null;
  dialogueQueue = []; render();
  if (line) say('Mara', line);
}

function talkBram() {
  if (state.flags.clapperFitted) {
    sayMany([['Bram', 'Bell’s got her voice back, thanks to you. Tidewing’s ready when you are.'],
      ['Mara', 'Then let’s not keep dawn waiting.']]);
    return;
  }
  const remembered = state.flags.metBram;
  state.flags.metBram = true;
  sayMany([
    ['Bram', remembered ? 'Still no clapper, Mara. That gull is holding my whole morning hostage.'
      : 'Morning, Mara. I’d ferry you to Dawn Light, but the fog bell lost its clapper.'],
    ['Mara', 'Lost it where, exactly?'],
    ['Bram', 'Ask the gull preening over my bell. It trades shiny things for breakfast, or so your sign says.'],
  ], [
    ['Ask about Wren', () => sayMany([['Bram', 'Wren’s kept that light forty years. Whatever’s in your letter, it matters.'],
      ['Mara', 'Then breakfast for a gull it is.']])],
    ['Ask about the market', () => say('Bram', 'Lina’s buns could negotiate peace. She takes market tokens, one apiece.')],
    ['Leave', () => say('Mara', 'Back in a moment, Bram. Guard the fog.')],
  ]);
  journal('Bram cannot sail in fog without the bell clapper. A gull has it and trades shiny things for breakfast.');
}
function talkLina() {
  if (has('token')) { giveTokenToLina(); return; }
  if (state.flags.bunTaken) {
    say('Lina', state.flags.gullFed ? 'Did my bun settle the gull dispute? You have the look of a woman who won.'
      : 'One warm bun, as promised. Mind the gull doesn’t unionise.');
    return;
  }
  const remembered = state.flags.metLina; state.flags.metLina = true;
  sayMany([
    ['Lina', remembered ? 'Still one token for one bun, Mara. Even dawn pays bakery prices.'
      : 'Mara! You’re up before the bread. One market token buys one warm bun.'],
    ['Mara', 'And if my token is at the bottom of the old fountain drain?'],
    ['Lina', 'Then I hope you brought twine, a hook, and a forgiving attitude.'],
  ]);
}
function giveTokenToLina() {
  removeItem('token'); addItem('bun'); state.flags.bunTaken = true; sounds.pickup();
  journal('Lina traded a warm bun for the drain token. She remembers every customer and every debt.');
  sayMany([['Lina', 'A star token! Found, fished, or heroically rescued?'],
    ['Mara', 'Fished. The drain sends its regards.'],
    ['Lina', 'Then take the warmest bun. Tell that gull Lina says breakfast is not a negotiation.']]);
  render();
}
function feedGull() {
  if (!has('bun')) {
    sounds.gull();
    sayMany([['Mara', 'Nice gull. Shiny clapper. Any chance of a loan?'],
      ['Mara', 'It looked at my empty hands, then at the bakery sign. Message received.']]);
    return;
  }
  removeItem('bun'); state.flags.gullFed = true; state.flags.clapperDropped = true; sounds.gull();
  journal('The gull accepted Lina’s bun and dropped the bell clapper on the pier.');
  sayMany([['Mara', 'One warm bun, straight from Lina. Trade?'],
    ['Mara', 'It took the bun, dropped the clapper, and left like a tiny feathered merchant.']]);
  render();
}
function fitClapper() {
  if (!has('clapper')) { say('Mara', 'The bell is all mouth and no voice. It needs its clapper back.'); return; }
  removeItem('clapper'); state.flags.clapperFitted = true; sounds.bell();
  journal('The ferry bell rings again. Bram can cross the fog to Dawn Light.');
  sayMany([['Bram', 'There she is! Listen to that. You’ve given the harbour its morning back.'],
    ['Mara', 'Then take me to Wren, Bram. The letter and I are both nearly late.']]);
  render();
}
function pressShutter(colour) {
  const order = ['amber', 'teal', 'rose'];
  if (state.flags.keyRevealed) { say('Mara', 'The compartment is open. The shutters can rest.'); return; }
  if (colour === order[state.lensStep]) {
    state.lensStep += 1; sounds.pickup();
    if (state.lensStep === 3) {
      state.flags.keyRevealed = true; sounds.success();
      journal('Amber, teal, rose: the mirror shutters opened the keeper’s compartment.');
      sayMany([['Mara', 'Amber… teal… rose.'],
        ['Mara', 'Something clicked inside the lighthouse wall — a compartment, and a key with a sun on it.']]);
    } else say('Mara', `${colour[0].toUpperCase() + colour.slice(1)}. One shutter turns toward the coming light.`);
  } else {
    state.lensStep = 0; sounds.click();
    say('Mara', 'Wrong order — all three shutters sigh shut. The chart said amber, teal, rose.');
  }
  render();
}
function deliverLetter() {
  if (state.flags.letterDelivered) { say('Wren', 'Delivered, read, and already changing the morning. Thank you, Mara.'); return; }
  removeItem('letter'); state.flags.letterDelivered = true; sounds.success();
  journal('Delivered Wren’s letter at the top of Dawn Light as the sun rose.');
  sayMany([
    ['Wren', 'Mara? Bram’s bell woke me — and is that my sister’s handwriting?'],
    ['Mara', 'Sealed, carried through fog, gull negotiations and one very smug drain. Before first light, as promised.'],
    ['Wren', 'She’s coming home on the spring tide. Forty years I kept this light; today it kept me.'],
  ], [
    ['“Then light it for her.”', () => finishEnding('Wren turned the great lens toward home, and Mara watched the harbour wake in gold.')],
    ['“Breakfast first. Lina insists.”', () => finishEnding('They ate Lina’s second bun at the top of the world while the sun signed the sea in gold.')],
  ]);
  render();
}
function finishEnding(text) {
  const minutes = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  $('ending-text').textContent = text;
  $('ending-stats').textContent = `${state.actions} actions · ${state.hintCount} hints · about ${minutes} minute${minutes === 1 ? '' : 's'} of play`;
  $('ending').hidden = false;
  say('Wren', 'Delivered before dawn. Now that is a proper morning.');
}

function interact(id) {
  state.actions += 1; sounds.click();
  const item = state.selected;
  const look = state.verb === 'look';
  const talk = state.verb === 'talk';
  // Item-on-hotspot solutions first: they are the heart of the puzzles.
  if (item === 'bun' && id === 'gull') { state.selected = null; feedGull(); return; }
  if (item === 'clapper' && (id === 'bell' || id === 'bram')) { state.selected = null; fitClapper(); return; }
  if (item === 'token' && id === 'lina') { state.selected = null; giveTokenToLina(); return; }
  if (item === 'line' && id === 'drain') { state.selected = null; fishDrain(); return; }
  if (item === 'key' && id === 'door') { state.selected = null; unlockDoor(); return; }
  if (item === 'letter' && (id === 'wren' || id === 'slot')) { state.selected = null; deliverLetter(); return; }
  if (item && ['marketExit', 'harborExit', 'ferry', 'returnFerry'].includes(id)) {
    state.selected = null; renderInventory();
  } else if (item && !['letter'].includes(item)) {
    say('Mara', `Using the ${ITEMS[item].name.toLowerCase()} there would make a story, but not progress.`);
    state.selected = null; renderInventory(); return;
  }

  switch (`${state.scene}:${id}`) {
    case 'harbor:bram': talkBram(); break;
    case 'harbor:gull':
      if (state.flags.clapperDropped && !state.flags.clapperTaken) takeClapper();
      else if (look) say('Mara', 'A harbour gull holding a brass bell clapper like it pays rent.');
      else feedGull();
      break;
    case 'harbor:bell':
      if (state.flags.clapperDropped && !state.flags.clapperTaken) takeClapper();
      else if (state.flags.clapperFitted) { sounds.bell(); say('Mara', 'The bell rings clear across the fog. Bram is grinning into his beard.'); }
      else say('Mara', 'The ferry bell hangs silent. Its clapper is missing — and currently being admired by a gull.');
      break;
    case 'harbor:ferry':
      if (state.flags.clapperFitted) {
        state.flags.ferryCrossed = true; sounds.bell();
        goScene('lighthouse', 24, 'Bram rings us through the fog. Dawn Light, at last — but where is Wren?');
        journal('Crossed to Dawn Light with Bram. The keeper is not at the door.');
      } else sayMany([['Bram', 'No bell, no crossing. Fog eats boats that guess.'],
        ['Mara', 'Clapper first. Then heroics.']]);
      break;
    case 'harbor:sign': say('Mara', '“Gulls trade shiny things for breakfast.” Someone painted that from experience.'); break;
    case 'harbor:twine':
      if (!state.flags.twineTaken) { state.flags.twineTaken = true; addItem('twine'); sounds.pickup(); say('Mara', 'A spool of harbour twine. Every rescue begins somewhere.'); render(); }
      else say('Mara', 'Crates, rope, and the smell of salt and oranges.');
      break;
    case 'harbor:hook':
      if (!state.flags.hookTaken) { state.flags.hookTaken = true; addItem('hook'); sounds.pickup(); say('Mara', 'A bent brass hook in the bucket. Small, shiny, promising.'); render(); }
      else say('Mara', 'An empty bucket, still judging the gull.');
      break;
    case 'harbor:marketExit': goScene('market', 14, 'The night market: bread, glass, clocks, and one suspicious drain.'); break;
    case 'harbor:lighthouseView': say('Mara', 'Dawn Light, across the fog. Wren’s letter belongs there before sunrise.'); break;
    case 'market:lina': talkLina(); break;
    case 'market:drain': fishDrain(); break;
    case 'market:clock': say('Mara', 'The market clock says four minutes to dawn. It has said that for years, confidently.'); break;
    case 'market:glass': say('Mara', 'Glass gulls, brass moons, and a clock that ticks backwards on Tuesdays. No tokens for sale.'); break;
    case 'market:tree': say('Mara', 'Starfruit, still unripe. The gull would file a complaint.'); break;
    case 'market:harborExit': goScene('harbor', 84, 'Back to the harbour, where a gull is running a pawnshop.'); break;
    case 'lighthouse:chart': say('Mara', '“Lens order: amber, teal, rose — the colours dawn arrives in.” Fair enough.'); break;
    case 'lighthouse:shutterAmber': pressShutter('amber'); break;
    case 'lighthouse:shutterTeal': pressShutter('teal'); break;
    case 'lighthouse:shutterRose': pressShutter('rose'); break;
    case 'lighthouse:door':
      if (state.flags.keyRevealed && !state.flags.keyTaken) takeKey();
      else if (has('key')) unlockDoor();
      else say('Mara', 'Locked. A note in Wren’s hand: “Key sleeps where the lens order wakes it.” The chart, then the shutters.');
      break;
    case 'lighthouse:sundial': say('Mara', 'The sundial is waiting for a sun that is waiting for me. We understand each other.'); break;
    case 'lighthouse:cottage': say('Mara', 'Wren’s cottage is dark. A kettle, two cups, and nobody home. She must be up top.'); break;
    case 'lighthouse:returnFerry': goScene('harbor', 42, 'Bram rows me back without a word. He knows a detour when he sees one.'); break;
    case 'dawn:wren': if (talk || !look) deliverLetter(); else say('Mara', 'Wren, keeper of Dawn Light, watching the horizon like it owes her news.'); break;
    case 'dawn:slot': deliverLetter(); break;
    case 'dawn:lens': say('Mara', 'The great lens gathers the first light and throws it farther than worry can follow.'); break;
    case 'dawn:town': say('Mara', 'Below: Bram’s ferry, Lina’s bakery, and one gull telling the story wrong already.'); break;
    default: say('Mara', look ? 'Worth a look. Not, sadly, a solution.' : 'That answers, but it does not help. Yet.');
  }
}
function takeClapper() {
  state.flags.clapperTaken = true; addItem('clapper'); sounds.pickup();
  say('Mara', 'Got it — the bell clapper, warm from the pier and faintly heroic.');
  render();
}
function fishDrain() {
  if (state.flags.tokenTaken) { say('Mara', 'Only water and echoes down there now. The token has moved up in the world.'); return; }
  if (!has('line')) {
    sayMany([['Mara', 'A star-stamped token glints under the drain grate. Too deep for fingers.'],
      ['Mara', 'Twine and a hook would make a fishing line. The harbour had both.']]);
    journal('A market token glints in the fountain drain. A twine-and-hook fishing line could reach it.');
    return;
  }
  state.flags.tokenTaken = true; addItem('token'); sounds.pickup();
  journal('Fished the star token from the market drain with the twine-and-hook line.');
  say('Mara', 'Hook, twine, patience… and up comes a star-stamped market token.');
  render();
}
function takeKey() {
  state.flags.keyTaken = true; addItem('key'); sounds.pickup();
  say('Mara', 'The keeper key, stamped with a sun. Wren hides things the way dawn arrives: in order.');
  render();
}
function unlockDoor() {
  if (!has('key')) { say('Mara', 'Locked fast. I need Wren’s keeper key.'); return; }
  sounds.unlock();
  goScene('dawn', 34, 'Stairs, salt air, and then — sunrise. Wren is waiting by the great lens.');
}

document.querySelectorAll('.verb').forEach((button) => {
  button.onclick = () => {
    state.verb = button.dataset.verb; sounds.click();
    document.querySelectorAll('.verb').forEach((b) => b.classList.toggle('active', b === button));
  };
});
$('hint-btn').onclick = () => {
  const hints = HINTS[stageOf(state)];
  const hint = hints[Math.min(state.hintCount, hints.length - 1)];
  state.hintCount += 1; dialogueQueue = []; say('Hint', hint);
};
$('journal-btn').onclick = () => {
  $('journal-entries').innerHTML = state.journal.map((entry) => `<p>${entry}</p>`).join('');
  $('journal').hidden = false;
};
$('journal-close').onclick = () => { $('journal').hidden = true; };
$('sound-btn').onclick = (event) => {
  const on = sounds.toggle();
  event.currentTarget.textContent = on ? '♪ Sound' : '♪ Muted';
  event.currentTarget.setAttribute('aria-pressed', String(on));
};
function restart() {
  state = freshState(); dialogueQueue = []; $('ending').hidden = true; render();
  say('Mara', 'One letter, one lighthouse, and a tide that will not wait.');
}
$('restart-btn').onclick = restart;
$('play-again').onclick = restart;
document.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') $('hint-btn').click();
  if (event.key === 'j' || event.key === 'J') $('journal-btn').click();
  if (event.key === 'Escape') { $('journal').hidden = true; state.selected = null; renderInventory(); }
  if (event.key === 'ArrowLeft') walkTo(Math.max(6, state.maraX - 8), () => {});
  if (event.key === 'ArrowRight') walkTo(Math.min(88, state.maraX + 8), () => {});
  const n = Number(event.key);
  if (n >= 1 && n <= 9) {
    const spot = HOTSPOTS[state.scene][n - 1];
    if (spot) walkTo(spot.walk, () => interact(spot.id));
  }
});

// Deterministic screenshot states, each one a real reachable moment in the story.
function applyShotPreset(name) {
  if (name === 'market') {
    state.scene = 'market'; state.maraX = 46;
    state.inventory = ['letter', 'watch', 'line'];
    state.flags = { twineTaken: true, hookTaken: true, metBram: true };
    render(); say('Lina', 'One token, one warm bun, Mara. Even dawn pays bakery prices.');
  } else if (name === 'lighthouse') {
    state.scene = 'lighthouse'; state.maraX = 36; state.lensStep = 2;
    state.inventory = ['letter', 'watch', 'line'];
    state.flags = { clapperFitted: true, ferryCrossed: true, bunTaken: true, gullFed: true };
    render(); say('Mara', 'Amber, teal… now rose. The colours dawn arrives in.');
  } else if (name === 'dawn') {
    state.scene = 'dawn'; state.maraX = 52;
    state.inventory = ['watch', 'key'];
    state.flags = { letterDelivered: true, keyTaken: true };
    render(); say('Wren', 'She’s coming home on the spring tide. You brought the morning with you, Mara.');
  } else {
    render();
    sayMany([['Bram', 'No bell, no crossing, Mara. Ask the gull preening over my clapper.'],
      ['Mara', 'One letter, one lighthouse, and a gull running a pawnshop.']]);
  }
}
applyShotPreset(new URLSearchParams(location.search).get('shot') || 'harbor');
window.__lighthousePost = { get state() { return state; }, interact, clickItem, restart };
