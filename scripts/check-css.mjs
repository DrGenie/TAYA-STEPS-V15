import fs from 'node:fs';
const css = fs.readFileSync(new URL('../assets/styles.css', import.meta.url), 'utf8');
const defined = new Set([...css.matchAll(/--([\w-]+)\s*:/g)].map(m => m[1]));
const used = new Set([...css.matchAll(/var\(--([\w-]+)/g)].map(m => m[1]));
const missing = [...used].filter(v => !defined.has(v));
if (missing.length) throw new Error(`Undefined CSS variables: ${missing.join(', ')}`);

function rgb(hex) {
  const h = hex.replace('#','');
  return [0,2,4].map(i => parseInt(h.slice(i,i+2),16)/255);
}
function luminance(hex) {
  const c = rgb(hex).map(v => v <= 0.04045 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4));
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function contrast(a,b) {
  const l = [luminance(a),luminance(b)].sort((x,y)=>y-x);
  return (l[0]+0.05)/(l[1]+0.05);
}
for (const [name,colour] of [
  ['primary blue','#0B5F8A'],
  ['primary ink','#17324D'],
  ['primary teal','#006F73'],
  ['action dark','#08486A'],
  ['muted text','#52606B']
]) {
  const ratio = contrast(colour,'#FFFFFF');
  if (ratio < 4.5) throw new Error(`${name} contrast on white is ${ratio.toFixed(2)}:1`);
}
console.log('CSS variable and core contrast checks passed');
