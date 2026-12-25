// Kinds of video. Each one sets the scene order, the ending and a sensible length. "?" marks a scene that is dropped when time is short.
export const TYPES = {
  launch: { label: 'Product launch', say: /\blaunch|\bintroducing\b|\bnew product\b|\bunveil|लॉन्च/i, order: ['app', 'headline?', 'orbit', 'counter?', 'logo'], length: 20, end: 'where to get it' },
  event: { label: 'Event, webinar or meetup', say: /\bevent\b|\bwebinar|\bmeet-?up|\bconference|\bworkshop|\bfestival|\bconcert|\bsummit\b|\bexhibition|\bopening day\b|\bhackathon|\bparty\b|\binvit|कार्यक्रम|इवेंट|मेला/i, order: ['headline', 'details', 'people?', 'timeline?', 'logo'], length: 15, end: 'register, or save the date' },
  offer: { label: 'Offer or sale', say: /\bsale\b|\bdiscount|\d\s?% off\b|\bdeal\b|\bcoupon|\bspecial offer\b|\blimited offer\b|\boffer\b|सेल|ऑफर|ऑफ़र|छूट/i, order: ['headline', 'offer', 'steps?', 'logo'], length: 15, end: 'buy or visit' },
  demo: { label: 'App or product demo', say: /\bdemo\b|\bwalk-?through|\bshow how (it|the app|our app)\b|\btutorial/i, order: ['app', 'approve', 'counter?', 'logo'], length: 20, end: 'try it' },
  explainer: { label: 'Explainer', say: /\bexplain|\bhow .{1,40} works?\b|\bwhat is\b|\bguide\b|\btips\b/i, order: ['headline', 'steps', 'faq?', 'headline', 'logo'], length: 25, end: 'learn more, or nothing' },
  news: { label: 'Announcement or update', say: /\bannounc|\bupdate\b|\bwhat'?s new\b|\bchangelog|\brelease\b|\bmilestone|\bnews\b/i, order: ['headline', 'compare', 'steps?', 'logo'], length: 15, end: 'read more, or nothing' },
  testimonial: { label: 'Customer story', say: /\btestimonial|\bcustomer story\b|\breview\b|\bcase study\b/i, order: ['quote', 'counter?', 'logo'], length: 15, end: 'name and logo' },
  data: { label: 'Numbers or report', say: /\breport\b|\bstatistics|\bsurvey|\bdata\b|\bresults\b|\bstudy\b/i, order: ['counter', 'race', 'headline', 'logo'], length: 20, end: 'the source' },
  hiring: { label: 'Hiring', say: /\bhiring\b|\bvacanc|\brecruit|\bjoin (our|the) team\b|\bjob opening|भर्ती|नौकरी/i, order: ['headline', 'details', 'steps?', 'logo'], length: 20, end: 'apply' },
  ad: { label: 'Advert', say: /\bads?\b|\badvert|\bpromot|\bcampaign\b/i, order: ['chat', 'steps', 'counter?', 'approve?', 'logo'], length: 15, end: 'one clear action' },
  other: { label: 'Something else', say: /$^/, order: ['headline', 'steps', 'headline?', 'logo'], length: 15, end: 'whatever fits' },
};
const RANK = ['hiring', 'testimonial', 'event', 'offer', 'launch', 'demo', 'news', 'data', 'explainer', 'ad'];
export function guess(idea = '') { for (const k of RANK) { const m = idea.match(TYPES[k].say); if (m) return [k, `your idea mentions "${m[0].trim()}"`]; } return ['other', idea ? 'the idea does not name a type, so this uses a simple hook, points and close' : 'no idea given yet']; }
const T = 'TODO', L = ['TODO first line', '*TODO second.*'];
const SKEL = {
  headline: { beats: 4, lines: L }, app: { beats: 10, lines: L, window: T, heading: T, chips: [T, T, T], message: T, stages: [T, T, T, T] }, chat: { beats: 6, lines: L, window: T, message: T, reply: T },
  steps: { beats: 7, lines: L, items: [T, T, T] }, orbit: { beats: 7, lines: L, items: [T, T, T, T, T] }, counter: { beats: 5, lines: L, lead: T, to: 0, unit: T }, chart: { beats: 9, lines: L, bars: [[T, 2], [T, 1]], note: T },
  big3d: { beats: 6, text: T, lines: L }, compare: { beats: 7, lines: L, left: { label: T, value: T, items: [T] }, right: { label: T, value: T, items: [T] } }, approve: { beats: 6, lines: L, card: { title: T, tag: T, rows: [[T, T]], button: T, before: T, after: T } },
  media: { beats: 5, file: 'TODO photo or clip in the media folder', lines: L }, kinetic: { beats: 6, phrases: [T, T, '*TODO*'] }, gallery: { beats: 6, lines: L, items: [T, T, T] }, model: { beats: 7, file: 'TODO.glb', lines: L, items: [T, T] },
  offer: { beats: 8, item: T, now: T, was: T, save: T, until: T }, people: { beats: 7, lines: L, items: [{ name: T, role: T }, { name: T, role: T }] }, timeline: { beats: 8, lines: L, items: [[T, T], [T, T], [T, T]] }, race: { beats: 7, lines: L, kind: 'bars', items: [[T, 3], [T, 2], [T, 1]] }, faq: { beats: 8, question: T, answer: T },
  details: { beats: 7, lines: L, day: T, month: T, rows: [['When', T], ['Where', T]] }, quote: { beats: 9, quote: T, who: T, role: T }, logo: { beats: 5, tagline: T, cta: T },
};
// a storyboard to fill in, with the right scenes for the type and about the right length
export function scaffold(type, { brand, look = '2d', length, bpm = 120, theme, music } = {}) {
  const t = TYPES[type] || TYPES.other, want = Math.round((length || t.length) * bpm / 60); let order = t.order.map(x => ({ type: x.replace('?', ''), spare: x.endsWith('?') }));
  if (brand?.product === 'physical') order = order.map(s => ['app', 'chat'].includes(s.type) ? { ...s, type: 'media' } : s);
  const sum = () => order.reduce((a, s) => a + SKEL[s.type].beats, 0); while (sum() > want && order.some(s => s.spare)) order.splice(order.findLastIndex(s => s.spare), 1);
  // plenty of time: add scenes rather than hold one for too long
  const most = s => Math.ceil(SKEL[s.type].beats * 1.5), room = () => order.reduce((a, s) => a + most(s), 0); for (const x of ['steps', 'compare', 'orbit', 'counter', 'headline']) if (room() < want && !(x !== 'headline' && order.some(s => s.type === x))) order.splice(-1, 0, { type: x });
  const beats = order.map(s => SKEL[s.type].beats); let left = want - sum(); for (let i = 0, n = 0; left > 0; i = (i + 1) % beats.length, n++) if (beats[i] < most(order[i]) || n > 400) { beats[i]++; left--; }
  const seen = {}; return { title: T, type, brand: '', look, ...(theme && theme !== 'mixed' ? { theme } : {}), formats: ['9x16'], fps: 30, bpm, music: { style: music || 'punchy' }, claims: [], scenes: order.map((s, i) => { seen[s.type] = (seen[s.type] || 0) + 1; const id = i === order.length - 1 ? 'end' : i === 0 ? 'open' : s.type + (seen[s.type] > 1 ? seen[s.type] : ''); return { id, type: s.type, ...structuredClone(SKEL[s.type]), beats: beats[i] }; }) };
}
