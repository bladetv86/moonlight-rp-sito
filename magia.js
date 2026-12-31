/* Moonlight RP: effetti magici. Se una parte non è disponibile nel browser, il sito resta leggibile lo stesso. */
{
  const R = document.documentElement, calmo = R.classList.contains("calmo"), tocco = matchMedia("(hover: none)").matches;
  const q = (s, e = document) => e.querySelector(s), qq = (s, e = document) => [...e.querySelectorAll(s)], caso = (a, b) => a + Math.random() * (b - a);
  const DPR = Math.min(devicePixelRatio || 1, 1.5);

  /* ── suoni, creati al momento: niente file da scaricare ── */
  let ac, suona = false;
  try { suona = localStorage.getItem("moonlight-suoni") !== "no"; } catch { suona = true; }
  const nota = (f, t = 0, v = .05, d = 1.8) => {
    if (!suona) return;
    try {
      ac ||= new AudioContext(); if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain(), s = ac.currentTime + t;
      o.frequency.value = f; o2.frequency.value = f * 2.76; g2.gain.value = .28;
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
      o.connect(g); o2.connect(g2).connect(g); g.connect(ac.destination); o.start(s); o2.start(s); o.stop(s + d); o2.stop(s + d);
    } catch {}
  };
  const carillon = () => [523, 659, 784, 988, 1175, 1568].forEach((f, i) => nota(f, i * .11, .05, 2.4));
  /* effetti accesi o spenti: decide l'impostazione del computer, finché chi visita non sceglie da sé */
  const scegli = si => { try { localStorage.setItem("moonlight-effetti", si ? "si" : "no"); location.reload(); } catch {} };
  const be = q(".effetti");
  if (be) { be.setAttribute("aria-pressed", !calmo); be.setAttribute("aria-label", calmo ? "Accendi gli effetti magici" : "Spegni gli effetti magici"); be.title = be.getAttribute("aria-label"); be.addEventListener("click", () => scegli(calmo)); }
  q("#accendi")?.addEventListener("click", () => { try { sessionStorage.setItem("rivedi", "1"); } catch {} scegli(true); });
  const bs = q(".suono:not(.effetti)");
  if (bs) {
    const segna = () => { bs.setAttribute("aria-pressed", suona); bs.setAttribute("aria-label", suona ? "Disattiva i suoni" : "Attiva i suoni"); };
    segna();
    bs.addEventListener("click", () => { suona = !suona; segna(); try { localStorage.setItem("moonlight-suoni", suona ? "si" : "no"); } catch {} nota(988); });
  }

  /* ── polvere magica: pulviscolo, scia della bacchetta, scintille ── */
  let scintille = () => {};
  if (!calmo) {
    const c = document.createElement("canvas"); c.id = "polvere"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
    const x = c.getContext("2d"); let W, H;
    const taglia = () => { W = innerWidth; H = innerHeight; c.width = W * DPR; c.height = H * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0); }; taglia(); addEventListener("resize", taglia);
    const punto = (r, g, b) => { const s = document.createElement("canvas"); s.width = s.height = 64; const k = s.getContext("2d"), d = k.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "#fff"); d.addColorStop(.14, `rgba(${r},${g},${b},.95)`); d.addColorStop(.42, `rgba(${r},${g},${b},.22)`); d.addColorStop(1, `rgba(${r},${g},${b},0)`); k.fillStyle = d; k.fillRect(0, 0, 64, 64); return s; };
    const ORO = punto(255, 205, 120), BLU = punto(140, 190, 255), COL = { g: punto(255, 90, 70), t: punto(255, 205, 80), c: punto(100, 140, 255), s: punto(80, 230, 150) };
    const aria = Array.from({ length: tocco ? 26 : 60 }, () => ({ x: Math.random(), y: Math.random(), r: caso(2, 8), v: caso(.004, .016), f: caso(0, 7), s: Math.random() < .62 ? ORO : BLU }));
    let vive = [];
    const nuova = (px, py, vx, vy, r, d, s) => { if (vive.length < 420) vive.push({ x: px, y: py, vx, vy, r, d, t: 0, s }); };
    scintille = (px, py, n = 46, casa) => { for (let i = 0; i < n; i++) { const a = caso(0, 6.283), v = caso(30, 330) * (i % 3 ? 1 : .4); nuova(px, py, Math.cos(a) * v, Math.sin(a) * v - 60, caso(4, 13), caso(.6, 1.7), COL[casa] || (i % 3 ? ORO : BLU)); } };
    let mx, my;
    addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const d = mx === undefined ? 0 : Math.hypot(e.clientX - mx, e.clientY - my), n = Math.min(5, Math.ceil(d / 9)), casa = e.target.closest?.(".casa")?.classList[1];
      for (let i = 0; i < n; i++) { const k = i / n; nuova(mx + (e.clientX - mx) * k, my + (e.clientY - my) * k, caso(-16, 16), caso(-6, 34), caso(3, 9), caso(.5, 1.3), COL[casa] || (Math.random() < .7 ? ORO : BLU)); }
      mx = e.clientX; my = e.clientY;
    }, { passive: true });
    addEventListener("pointerdown", e => { if (e.target.closest("input,textarea,select")) return; scintille(e.clientX, e.clientY, 40, e.target.closest(".casa")?.classList[1]); if (!e.target.closest(".busta,.suono")) { nota(1319, 0, .022, 1); nota(1976, .06, .016, 1); } });
    let prima = 0;
    const giro = t => {
      requestAnimationFrame(giro); if (document.hidden) return;
      const dt = Math.min(.05, (t - prima) / 1000); prima = t; x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      const s = t / 1000, sy = scrollY;
      for (const p of aria) { p.y -= p.v * dt; if (p.y < -.03) { p.y = 1.03; p.x = Math.random(); } const py = ((p.y * H - sy * p.r * .025) % H + H) % H; x.globalAlpha = .2 + .5 * (.5 + .5 * Math.sin(s * 1.4 + p.f)); x.drawImage(p.s, p.x * W + Math.sin(s * .4 + p.f) * 26, py, p.r, p.r); }
      vive = vive.filter(p => (p.t += dt) < p.d);
      for (const p of vive) { p.vx *= .965; p.vy = p.vy * .965 + 46 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.d, r = p.r * (.4 + k); x.globalAlpha = k; x.drawImage(p.s, p.x - r, p.y - r, r * 2, r * 2); }
    };
    requestAnimationFrame(giro);
  }

  /* un ciclo che lavora solo quando l'elemento è sullo schermo */
  const animaSe = (el, fn, fps = 30) => {
    let su = false, u = 0; const o = new IntersectionObserver(v => { su = v[0].isIntersecting; }); o.observe(el);
    const g = t => { requestAnimationFrame(g); if (!su || document.hidden || t - u < 1000 / fps - 2) return; u = t; fn(t / 1000); }; requestAnimationFrame(g);
  };

  /* ── candele sospese ── */
  const candela = (() => {
    const W = 40, H = 120, s = document.createElement("canvas"); s.width = W * 2; s.height = H * 2; const k = s.getContext("2d"); k.scale(2, 2);
    const g = k.createLinearGradient(8, 0, 32, 0); g.addColorStop(0, "#8d7452"); g.addColorStop(.3, "#f3e3bf"); g.addColorStop(.55, "#e2caa0"); g.addColorStop(1, "#5d482f"); k.fillStyle = g;
    k.beginPath(); k.moveTo(9, 8); k.quadraticCurveTo(20, 3, 31, 8); k.lineTo(31, 112); k.quadraticCurveTo(20, 118, 9, 112); k.fill();
    for (const [a, l, w] of [[11, 34, 4], [18, 20, 3], [27, 46, 4.5]]) { k.beginPath(); k.moveTo(a - w / 2, 8); k.lineTo(a - w / 2, l); k.arc(a, l, w / 2, Math.PI, 0, true); k.lineTo(a + w / 2, 8); k.fill(); }
    const l = k.createLinearGradient(0, 0, 0, 112); l.addColorStop(0, "rgba(255,190,95,.75)"); l.addColorStop(.35, "rgba(255,150,60,.12)"); l.addColorStop(1, "rgba(5,10,28,.72)"); k.globalCompositeOperation = "source-atop"; k.fillStyle = l; k.fillRect(0, 0, W, H);
    return s;
  })();
  const candele = (c, punti) => {
    const x = c.getContext("2d"); let W = 0, H = 0;
    const o = new ResizeObserver(() => { W = c.clientWidth; H = c.clientHeight; c.width = W * DPR; c.height = H * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0); }); o.observe(c);
    const L = punti.map(([a, b, z]) => ({ a, b, z, f: caso(0, 9) }));
    animaSe(c, t => {
      x.clearRect(0, 0, W, H); const p = innerWidth < 720 ? .62 : 1;
      for (const { a, b, z, f } of L) {
        const s = z * p, px = a * W + Math.sin(t * .33 + f) * 9 * z, py = b * H + Math.sin(t * .62 + f * 2) * 13 * z - (z - .6) * scrollY * .12, w = 40 * s, h = 120 * s;
        const tr = .86 + .1 * Math.sin(t * 11 + f * 3) + .06 * Math.sin(t * 23 + f), v = Math.sin(t * 3 + f * 5) * 1.5 * s;
        x.globalCompositeOperation = "source-over"; x.drawImage(candela, px - w / 2, py, w, h);
        x.globalCompositeOperation = "lighter"; const fy = py - 9 * s;
        let g = x.createRadialGradient(px, fy, 0, px, fy, 120 * s * tr); g.addColorStop(0, "rgba(255,180,80,.5)"); g.addColorStop(.25, "rgba(255,140,50,.16)"); g.addColorStop(1, "rgba(255,120,40,0)"); x.fillStyle = g; x.fillRect(px - 130 * s, fy - 130 * s, 260 * s, 260 * s);
        for (const [r, col] of [[1, "rgba(255,130,30,.75)"], [.68, "rgba(255,205,95,.9)"], [.36, "rgba(255,255,235,1)"]]) { const fw = 7.5 * s * r, fh = 27 * s * r * tr; x.fillStyle = col; x.beginPath(); x.moveTo(px + v, py + 4 * s - fh); x.bezierCurveTo(px + fw * .4, py - fh * .5, px + fw, py - fh * .25, px + fw * .8, py + 1 * s); x.quadraticCurveTo(px, py + 7 * s, px - fw * .8, py + 1 * s); x.bezierCurveTo(px - fw, py - fh * .25, px - fw * .4, py - fh * .5, px + v, py + 4 * s - fh); x.fill(); }
      }
    }, 40);
  };
  const tela = (cl, dove, prima) => { const c = document.createElement("canvas"); c.className = cl; c.setAttribute("aria-hidden", "true"); dove.insertBefore(c, prima ? dove.firstChild : null); return c; };
  const hero = q(".hero"), pag = q(".pagina");
  if (!calmo) {
    if (hero) candele(tela("candele", hero), innerWidth < 720 ? [[.07, .1, .7], [.93, .06, .8], [.9, .44, .5], [.06, .4, .55]] : [[.035, .17, .5], [.965, .1, .62], [.44, .74, .42], [.71, .12, .34], [.62, .52, .3], [.92, .62, .8], [.015, .66, .85]]);
    if (pag) candele(tela("candele", pag), [[.05, .12, .8], [.13, .34, .5], [.94, .3, .85], [.87, .1, .46], [.03, .56, 1], [.96, .66, .7], [.1, .8, .62]]);
  }

  /* ── nebbia viva (WebGL): si apre e si accende dove passa il mouse ── */
  const nebbia = (dove) => {
    const c = tela("fumo", dove), g = c.getContext("webgl", { alpha: true, premultipliedAlpha: false }); if (!g) return c.remove();
    const V = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}", F = `precision mediump float;uniform vec2 r,m;uniform float t,a;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float b(vec2 p){float v=0.,k=.5;for(int i=0;i<5;i++){v+=k*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;k*=.5;}return v;}
    void main(){vec2 u=gl_FragCoord.xy/r,p=vec2(u.x*r.x/r.y,u.y)*2.3,q=(gl_FragCoord.xy-m)/r.y;float d=length(q);
    p+=normalize(q+.0001)*.34*exp(-d*d*26.)*a;vec2 w=vec2(b(p+t*.05),b(p+4.7-t*.04));float f=b(p+w*1.7+vec2(t*.07,0.));
    float base=smoothstep(.8,.02,u.y)*.95+.1;float s=smoothstep(.32,.8,f)*base;
    vec3 col=mix(vec3(.24,.34,.62),vec3(.66,.8,1.),f);col=mix(col,vec3(1.,.76,.42),exp(-d*d*20.)*.75*a);
    gl_FragColor=vec4(col,clamp(s*.9+exp(-d*d*30.)*.2*a*f,0.,1.));}`;
    const P = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(P, o); }
    g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return c.remove(); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, "p"); g.vertexAttribPointer(g.getAttribLocation(P, "p"), 2, g.FLOAT, false, 0, 0);
    const u = n => g.getUniformLocation(P, n), S = .42; let tx = .5, ty = .5, x = .5, y = .5, a = 0, ta = 0;
    const o = new ResizeObserver(() => { c.width = Math.max(2, c.clientWidth * S); c.height = Math.max(2, c.clientHeight * S); g.viewport(0, 0, c.width, c.height); }); o.observe(c);
    addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; ta = 1; }, { passive: true });
    animaSe(c, t => { x += (tx - x) * .1; y += (ty - y) * .1; a += (ta - a) * .05; g.uniform2f(u("r"), c.width, c.height); g.uniform2f(u("m"), x * c.width, y * c.height); g.uniform1f(u("t"), t); g.uniform1f(u("a"), a); g.drawArrays(g.TRIANGLES, 0, 3); });
  };
  if (!calmo && hero) nebbia(hero);

  /* ── base comune per luna e finestre: uno shader con le sue immagini ── */
  const tenda = (c, frag, immagini, ogni, fps, pronta) => {
    const g = c.getContext("webgl", { alpha: true, premultipliedAlpha: false }); if (!g) return c.remove();
    const P = g.createProgram(), V = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
    for (const [t, s] of [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, "precision highp float;varying vec2 v;uniform float t,nox;" + frag]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(P, o); }
    g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { console.warn("Effetto non disponibile", g.getProgramInfoLog(P)); return c.remove(); } g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(P, "p"); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    const u = n => g.getUniformLocation(P, n);
    Promise.all(immagini.map(([src, vicino], i) => new Promise((si, no) => { const m = new Image(); m.onload = () => si([m, vicino, i]); m.onerror = no; m.src = src; }))).then(L => {
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
      for (const [m, vicino, i] of L) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, m); for (const a of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, a, g.CLAMP_TO_EDGE); for (const a of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, a, vicino ? g.NEAREST : g.LINEAR); g.uniform1i(u("i" + i), i); }
      const o = new ResizeObserver(() => { c.width = Math.max(2, c.clientWidth * DPR); c.height = Math.max(2, c.clientHeight * DPR); g.viewport(0, 0, c.width, c.height); }); o.observe(c);
      let inizio = null, buio = 0, ultimo = 0;
      animaSe(c, s => {
        if (R.classList.contains("chiusa")) return;
        inizio ??= s; const d = Math.min(.1, s - ultimo); ultimo = s; const m = R.classList.contains("nox") ? 1 : 0; buio += Math.sign(m - buio) * Math.min(Math.abs(m - buio), d * .55);
        g.uniform1f(u("t"), s - inizio); g.uniform1f(u("nox"), buio); ogni(g, u); g.drawArrays(g.TRIANGLES, 0, 3);
      }, fps);
      pronta?.();
    }).catch(() => c.remove());
  };

  /* ── la luna: una sfera che gira, con la luce che cambia e le nuvole che passano ── */
  const LUNA = `uniform sampler2D i0;uniform vec2 m;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float b(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+7.)*.17;}
    vec2 uv(vec3 q){return vec2(fract(atan(q.y,q.x)/6.28318),.5+asin(clamp(q.z,-1.,1.))/3.14159);}
    void main(){vec2 p=(v*2.-1.)*1.5;float r=length(p);float in_=smoothstep(1.,.982,r);
    vec3 N=vec3(p,sqrt(max(0.,1.-r*r)));float a=t*.11,k=.22;
    vec3 q=vec3(N.x,N.y*cos(k)-N.z*sin(k),N.y*sin(k)+N.z*cos(k));q=vec3(q.z*cos(a)-q.x*sin(a),q.z*sin(a)+q.x*cos(a),q.y);
    vec2 w=uv(q);w.x=clamp(w.x,.001,.999);vec3 s=texture2D(i0,w).rgb;float e=.0024;
    float hx=texture2D(i0,vec2(fract(w.x+e),w.y)).g-texture2D(i0,vec2(fract(w.x-e+1.),w.y)).g,hy=texture2D(i0,w+vec2(0.,e)).g-texture2D(i0,w-vec2(0.,e)).g;
    vec3 B=normalize(N+vec3(-hx,-hy,0.)*5.5);
    vec3 L=normalize(vec3(-.45+.45*sin(t*.23)+m.x*.5,.4+.12*cos(t*.31)+m.y*.4,.8));
    float d=max(0.,dot(B,L));float base=max(0.,dot(N,L));
    vec3 tinta=mix(vec3(.50,.86,1.),vec3(.88,.76,1.),smoothstep(-.7,.8,p.x*.6-p.y*.7+.35*sin(t*.4)));tinta=mix(tinta,vec3(1.,.86,.95),.35*smoothstep(.2,.9,p.x-p.y*.5));
    vec3 c=tinta*(pow(s.r,1.25)*1.28)*(.34+.95*d*smoothstep(-.1,.3,base))+tinta*.12;
    float vena=smoothstep(.06,.0,abs(b(w*vec2(9.,5.)+t*.05)-.5))*s.b;c+=vec3(.35,.75,1.)*vena*(.35+.35*sin(t*1.3+w.x*20.));
    c+=vec3(.55,.8,1.)*pow(1.-N.z,2.6)*.75;
    float nv=b(vec2(p.x*1.2-t*.075,p.y*3.1+t*.012));nv=smoothstep(.5,.8,nv);c=mix(c,vec3(.30,.38,.58),nv*.62);
    float puls=.82+.18*sin(t*.85);float al=exp(-(r-1.)*5.2)*.62*puls+exp(-(r-1.)*16.)*.4;al*=smoothstep(1.5,1.12,r);
    vec3 alo=mix(vec3(.58,.82,1.),vec3(.78,.74,1.),.5+.5*sin(t*.37));
    float buio=1.-.45*nox;gl_FragColor=vec4(mix(alo,c,in_)*buio,mix(clamp(al,0.,1.)*(1.-nv*.35),1.,in_));}`;
  const luna = (dove, classe) => {
    const c = tela("luna " + classe, dove); let mx = 0, my = 0, x = 0, y = 0;
    addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
    tenda(c, LUNA, [["luna.webp", false]], (g, u) => { x += (mx - x) * .04; y += (my - y) * .04; g.uniform2f(u("m"), x, y); }, 36);
  };

  /* ── le finestre: ognuna si accende, trema, si spegne e ogni tanto dentro si vede un incantesimo ── */
  const FINESTRE = `uniform sampler2D i0,i1;
    float h(float n){return fract(sin(n*91.345)*47453.545);}
    float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
    void main(){vec4 c=texture2D(i0,v);if(c.a<.01){gl_FragColor=vec4(0.);return;}vec2 k=texture2D(i1,v).rg;float id=k.x*255.+1.,tp=k.y;
    float nasce=smoothstep(0.,.7,t-.3-h(id)*4.2);if(tp>.9)nasce=smoothstep(0.,2.4,t-4.);if(tp>.3&&tp<.9)nasce=smoothstep(0.,.35,t-.2-h(id)*1.4);
    float per=9.+h(id+3.)*17.,fase=t/per+h(id+5.),ciclo=fract(fase),giro=floor(fase);
    float spenta=step(.6,h(id*1.7+giro))*smoothstep(.0,.05,ciclo-.35)*smoothstep(.0,.05,.68-ciclo);if(tp>.3)spenta=0.;
    float fiamma=.95+.34*(n1(t*5.5+id*13.)-.5)+.20*(n1(t*13.+id*7.)-.5);if(tp>.9)fiamma=.95+.16*sin(t*1.1+v.y*30.)*sin(t*.7+v.x*42.)+.1*(n1(t*3.)-.5);
    float ombra=0.;if(tp<.3&&h(id+9.)>.55){float px=fract(t*.13+h(id+2.));ombra=smoothstep(.10,.0,abs(px-.5))*.75;}
    float l=nasce*(1.-spenta)*fiamma*(1.-ombra);
    float g2=floor(t*.22+h(id+7.)*9.),f2=fract(t*.22+h(id+7.)*9.);float mg=step(.93,h(id*2.3+g2*5.1))*step(tp,.3)*smoothstep(0.,.04,f2)*exp(-f2*7.);
    vec3 col=c.rgb*vec3(1.08,1.,.92);float lu=dot(c.rgb,vec3(.4,.4,.2));float q=h(id+g2);vec3 inc=q<.33?vec3(.35,.7,1.3):q<.66?vec3(.4,1.25,.6):vec3(1.05,.45,1.3);
    col=mix(col,inc*lu*1.7,clamp(mg*1.6,0.,1.));l=max(l,mg*1.4*nasce);
    if(tp>.9){vec3 arco=.5+.5*cos(6.283*(v.y*2.2+v.x*1.3+t*.06+vec3(0.,.33,.67)));col=mix(col,col*(.65+.7*arco),.38);}
    l*=1.-smoothstep(h(id+4.)*.7,h(id+4.)*.7+.3,nox);
    gl_FragColor=vec4(min(col*(.72+.42*l),1.),c.a*clamp(l*1.25,0.,1.));}`;
  if (!calmo && hero) {
    const sc = q(".scena"); luna(sc, "grande");
    const c = document.createElement("canvas"); c.className = "vetri"; sc.insertBefore(c, q(".luce", sc)); tenda(c, FINESTRE, [["luci.webp", false], ["finestre.png", true]], () => {}, 36, () => R.classList.add("vive"));
  }
  if (!calmo && pag && innerWidth > 720) luna(pag, "piccola");

  /* ── comparsa degli elementi ── */
  if (!calmo && "IntersectionObserver" in window) {
    const el = qq(".stella,.scheda,.lore .sopra,.lore h2,.lore .frase,.cap,.lore .freccia,.passi li,.casa,.box,.indice");
    const oss = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { e.target.classList.add("qui"); oss.unobserve(e.target); setTimeout(() => e.target.classList.remove("appare", "qui"), 2200); } }), { threshold: 0, rootMargin: "0px 0px -7% 0px" });
    el.forEach(e => { const f = [...e.parentElement.children].indexOf(e); e.style.setProperty("--d", e.matches(".scheda,.passi li,.casa,.cap") ? f % 4 * .14 + "s" : "0s"); e.classList.add("appare"); oss.observe(e); });
    const sf = q(".fondo"); if (sf) addEventListener("scroll", () => { sf.style.transform = `translateY(${-scrollY * .018}px)`; }, { passive: true });
  }

  /* ── carte che si inclinano ── */
  if (!tocco && !calmo) qq(".scheda,.casa").forEach(e => {
    e.classList.add("incl"); const b = document.createElement("i"); b.className = "bagliore"; e.append(b);
    e.addEventListener("pointermove", v => { const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width, y = (v.clientY - r.top) / r.height; for (const [k, w] of [["--ry", (x - .5) * 13 + "deg"], ["--rx", (.5 - y) * 11 + "deg"], ["--mx", x * 100 + "%"], ["--my", y * 100 + "%"]]) e.style.setProperty(k, w); });
    e.addEventListener("pointerleave", () => { e.style.setProperty("--rx", "0deg"); e.style.setProperty("--ry", "0deg"); });
  });

  /* ── lumos sulla lore ── */
  const lore = q(".lore"), lum = q(".lumos");
  if (lum && !calmo) {
    let manuale = 0;
    lore.addEventListener("pointermove", e => { const r = lum.getBoundingClientRect(); manuale = performance.now(); lum.style.setProperty("--lx", e.clientX - r.left + "px"); lum.style.setProperty("--ly", e.clientY - r.top + "px"); });
    animaSe(lore, t => { if (performance.now() - manuale < 2500) return; lum.style.setProperty("--lx", 42 + 27 * Math.sin(t * .5) + "%"); lum.style.setProperty("--ly", 44 + 20 * Math.sin(t * .81) + "%"); });
  }

  /* ── incantesimi da tastiera: lumos, nox ── */
  const lampo = (x = innerWidth / 2, y = innerHeight / 2) => { const l = document.createElement("i"); l.className = "lampo"; l.style.setProperty("--x", x + "px"); l.style.setProperty("--y", y + "px"); document.body.append(l); setTimeout(() => l.remove(), 1200); scintille(x, y, 130); };
  let scritto = "";
  addEventListener("keydown", e => {
    if (e.target.closest?.("input,textarea,select") || e.key.length !== 1) return;
    scritto = (scritto + e.key.toLowerCase()).slice(-8);
    if (scritto.endsWith("lumos")) { R.classList.remove("nox"); if (!calmo) lampo(); carillon(); }
    if (scritto.endsWith("nox")) { R.classList.add("nox"); nota(196, 0, .08, 3); nota(147, .2, .08, 3); }
  });

  /* ── la lettera d'ingresso ── */
  const let_ = q("#lettera");
  if (let_ && R.classList.contains("chiusa")) {
    const busta = q(".busta", let_); if (!calmo) candele(tela("candele", let_, true), [[.08, .2, 1], [.2, .5, .6], [.9, .16, .85], [.8, .52, .66], [.05, .72, .75], [.95, .7, 1.05], [.35, .08, .4], [.66, .09, .45]]);
    let fatto = false;
    const entra = () => { try { sessionStorage.setItem("lettera", "1"); } catch {} let_.classList.add("via"); R.classList.remove("chiusa"); let_.style.display = "grid"; qq(".luce").forEach(l => { l.style.animation = "none"; l.offsetWidth; l.style.animation = ""; }); setTimeout(() => let_.remove(), 1400); };
    q("#salta").addEventListener("click", () => { if (!fatto) { fatto = true; entra(); } });
    busta.addEventListener("click", () => {
      if (fatto) return; fatto = true; if (calmo) return entra();
      const r = q(".sigillo", busta).getBoundingClientRect(); scintille(r.left + r.width / 2, r.top + r.height / 2, 170); carillon(); let_.classList.add("aperta");
      setTimeout(() => { let_.classList.add("luce"); nota(262, 0, .07, 4); nota(392, .1, .06, 4); nota(1047, .3, .04, 3); }, 4300); setTimeout(entra, 5300);
    });
  }
}
