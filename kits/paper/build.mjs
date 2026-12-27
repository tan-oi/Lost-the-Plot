// node build.mjs  ->  puts everything into one file, play.html, that opens with a double click
import { readFileSync as R, readdirSync, writeFileSync, existsSync } from 'node:fs';
const r = f => R(new URL(f, import.meta.url), 'utf8'), b = f => R(new URL(f, import.meta.url)).toString('base64'), safe = s => s.replace(/<\/script/gi, '<\\/script');
const parts = 'paper faces bodies folk things pictures drawn places shared shots score film options check'.split(' ');
const fonts = [['PF', 900, 'normal'], ['PF', 900, 'italic'], ['LF', 800, 'normal'], ['LF', 700, 'normal'], ['CV', 700, 'normal'], ['SE', 400, 'normal']].map(([n, w, s]) => `@font-face{font-family:${n};font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b(`fonts/${n}-${w}-${s}.woff2`)})}`).join('');
const films = readdirSync(new URL('films', import.meta.url)).filter(f => f.endsWith('.json')).sort().reverse().map(f => { const n = f.slice(0, -5); return { film: JSON.parse(r('films/' + f)), sound: existsSync(new URL(`films/${n}.mp3`, import.meta.url)) ? 'data:audio/mpeg;base64,' + b(`films/${n}.mp3`) : null }; });
const kit = parts.map(p => `<script>\n${safe(r(`parts/${p}.js`))}\n</script>`).join('\n') + `\n<script>B.PICTURES=${r('pictures.json').replace(/</g, '\\u003c')};\nwindow.makePaperFilm=(FILM,{Q=2/3,SHARP=1,KEEP=260,POSES=4}={})=>{\n${safe(['where', 'upi', 'people', 'layouts', 'film'].map(f => r(`look/${f}.js`)).join('\n'))}\n};</script>`;
writeFileSync(new URL('play.html', import.meta.url), r('page.html').replace('/*FONTS*/', () => fonts).replace('<!--KIT-->', () => kit).replace('/*FILMS*/', () => JSON.stringify(films).replace(/</g, '\\u003c')));
console.log('play.html is ready');
