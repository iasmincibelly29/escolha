/* chat.js — lê o texto bruto (DATA.raw, formato WhatsApp) e monta o capítulo. Comandos: #audio chave [foto=chave] | #foto chave [legenda] | #fig chave | #figx chave (apagada) | #fwd Nome (linhas abaixo) */
(function () {
const D = window.DATA, M = D.media || {}, W = { Muel: 'glinda', Belly: 'elphye', 'Meta AI': 'meta' };
const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const re = /^\[(\d\d)\/(\d\d)\/(\d{4}), (\d{1,2}(?::\d\d)?(?: ?[AP]M)?)\] ([^:]+): ?(.*)$/;
const rows = []; let cur = null;
D.raw.split('\n').forEach(l => { const m = l.match(re);
  if (m) { cur = { d: m[1] + '/' + m[2] + '/' + m[3], dd: +m[1], mm: +m[2], yy: m[3], t: m[4], n: m[5], x: m[6] }; rows.push(cur); }
  else if (cur) cur.x += '\n' + l; });
const mins = t => { const m = t.match(/(\d+)(?::(\d+))? ?([AP]M)?/); return ((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + (+m[2] || 0); };
rows.forEach((r, i) => { r.i = i; r.k = +r.yy * 1e8 + r.mm * 1e6 + r.dd * 1e4 + mins(r.t); }); rows.sort((a, b) => a.k - b.k || a.i - b.i);
const items = []; let day = '', prev = null;
rows.forEach(r => { r.x = r.x.replace(/\n+$/, '');
  if (r.d !== day) { day = r.d; prev = null;
    if (!items.length) items.push({ type: 'choice', sender: 'elphie', text: 'Preparado? 💚', cls: 'prep', options: [{ label: 'Sim 💖', action: 'start' }, { label: 'Não 🥺', action: 'home' }] });
    items.push({ type: 'dday', dd: r.dd, mes: MES[r.mm - 1], yy: r.yy }); }
  const s = W[r.n] || 'elphie', same = prev && prev.n === r.n && prev.t === r.t, b = { sender: s, time: r.t, delay: same ? 450 : 1000 };
  const c = r.x.match(/^#(\w+) (\S+)(?: (.*))?/); let it;
  if (c) { const k = c[1], key = c[2], rest = c[3] || '';
  if (k === 'audio') { const enc = rest.match(/(?:^|\s)enc(?:=(\S+))?/); it = { ...b, type: 'audio', audio: M[key], recordingDuration: 3, emoji: key.startsWith('audio_sllayter') ? '🍩' : (enc ? (enc[1] || '🎵') : ''), photo: rest.startsWith('foto=') ? M[rest.slice(5)] : '' }; }    else if (k === 'foto') it = { ...b, type: 'image', src: M[key], text: rest };
    else if (k === 'fig' || k === 'figx') it = { ...b, type: 'sticker', src: M[key], gone: k === 'figx' };
    else if (k === 'apagada') it = { ...b, type: 'text', text: r.x.replace(/^#apagada\s+/, ''), gone: true };
    else if (k === 'video') it = { ...b, type: 'video', src: M[key], text: rest };
    else if (k === 'editada') { const p = r.x.replace(/^#editada\s+/, '').split(' >> '); it = { ...b, type: 'text', text: p[0], edited: p[1] }; }
    else if (k === 'fwd') it = { ...b, type: 'fwd', text: r.x.split('\n').slice(1).join('\n') }; }
  if (!it) it = { ...b, type: 'text', text: r.x, typing: same ? false : undefined };
  items.push(it); prev = r; });
D.chapters = [{ id: 'c1', kicker: 'Nossa história', title: 'Entre conversas e memórias boas', subtitle: rows.length + ' mensagens guardadas', items }];
})();
