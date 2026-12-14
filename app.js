const $ = (id) => document.getElementById(id);
const urlInput = $('url'), fg = $('fg'), bg = $('bg'), sizeSel = $('size');
const errorEl = $('error'), result = $('result'), canvas = $('canvas'), link = $('link');
let currentQr = null;

// Gör om "ns-dev.tech" till "https://ns-dev.tech" och kontrollera att det är en giltig adress
function normalizeUrl(raw) {
  let value = raw.trim();
  if (!value) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = 'https://' + value;
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null;
    return url.href;
  } catch {
    return null;
  }
}

function makeQr(text) {
  const qr = qrcode(0, 'M'); // 0 = automatisk storlek, M = medel felkorrigering
  qr.addData(text);
  qr.make();
  return qr;
}

function drawCanvas(qr, size) {
  const count = qr.getModuleCount();
  const quiet = 4; // tom marginal runt koden så den går att skanna
  const total = count + quiet * 2;
  const scale = Math.max(1, Math.floor(size / total));
  const px = total * scale;
  canvas.width = px; canvas.height = px;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg.value; ctx.fillRect(0, 0, px, px);
  ctx.fillStyle = fg.value;
  for (let r = 0; r < count; r++)
    for (let c = 0; c < count; c++)
      if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
}

function buildSvg(qr) {
  const count = qr.getModuleCount(), quiet = 4, total = count + quiet * 2;
  let path = '';
  for (let r = 0; r < count; r++)
    for (let c = 0; c < count; c++)
      if (qr.isDark(r, c)) path += `M${c + quiet} ${r + quiet}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">` +
    `<rect width="100%" height="100%" fill="${bg.value}"/><path d="${path}" fill="${fg.value}"/></svg>`;
}

function update() {
  const raw = urlInput.value;
  const url = normalizeUrl(raw);
  if (!raw.trim()) { errorEl.hidden = true; result.hidden = true; return; }
  if (!url) {
    errorEl.textContent = 'Det ser inte ut som en giltig webbadress.';
    errorEl.hidden = false; result.hidden = true; return;
  }
  errorEl.hidden = true;
  currentQr = makeQr(url);
  drawCanvas(currentQr, Number(sizeSel.value));
  link.href = url; link.textContent = url;
  result.hidden = false;
}

function fileName(ext) {
  try { return `qr-${new URL(link.href).hostname.replace(/^www\./, '')}.${ext}`; }
  catch { return `qr-kod.${ext}`; }
}

function download(href, name) {
  const a = document.createElement('a');
  a.href = href; a.download = name; a.click();
}

$('dlPng').addEventListener('click', () => download(canvas.toDataURL('image/png'), fileName('png')));
$('dlSvg').addEventListener('click', () => {
  const blob = new Blob([buildSvg(currentQr)], { type: 'image/svg+xml' });
  const href = URL.createObjectURL(blob);
  download(href, fileName('svg'));
  setTimeout(() => URL.revokeObjectURL(href), 1000);
});

[urlInput, fg, bg, sizeSel].forEach((el) => el.addEventListener('input', update));
$('form').addEventListener('submit', (e) => e.preventDefault());
