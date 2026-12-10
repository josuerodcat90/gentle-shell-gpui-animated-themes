// SynthWave 84 Neon Sunset / personal-use experimental port.
// Based on the supplied Neon Sunset Wallpaper Engine project (neongrid.vert,
// neongrid.frag, neonsun.frag, scene.json). 2D painter adaptation, not GLSL.
// No DOM, external assets, or dependencies. Scene time is seconds.
// Preserve terrain, grid and animation; isolate solar glow from the visible stripes.
// ── USER SETTINGS ──────────────────────────────────────────────────────
// 0.72 = original v2; 0.90 = 25% faster; 1.00 = normal scene time.
// 0 freezes the scene. The JSON background.speed must stay at 1.
const ANIMATION_SPEED = 1.1;
// 0 = original sharp rendering; 0.15 = subtle; 0.30 = stronger.
// Range 0–1. Soft edge approximation, NOT a Gaussian/postprocess blur.
const BLUR_AMOUNT = 0.1;
// Newer GSD builds changed g.glow(), so this theme always uses the
// scripted legacy glow implementation for consistent visuals.
// Downward solar offset, expressed as a fraction of the window height.
const SUN_VERTICAL_OFFSET = 0.05;
// Solar bloom only: independent of the disc gradient and the grid blur.
const SUN_GLOW_COLOR = '#c32051';
const SUN_GLOW_AMOUNT = 0.25;
// Halo radius beyond the sun, as a fraction of its radius. 0 disables it.
// The side streaks are horizontal and reach 1.35 times this value.
const SUN_GLOW_SIZE = 0.04;

const N = 50;
const P = {
  near: '#ff198b', far: '#03edf9', base: '#190019',
  sunTop: '#fff900', sunBottom: '#ff007e',
  horizon: '#0e4e6b', cloud: '#071116',
};
const clamp01 = x => Math.max(0, Math.min(1, x));
const blur = clamp01(BLUR_AMOUNT);
// One faint, wider stroke behind the core. No geometry changes or extra
// draw calls at BLUR_AMOUNT=0. Keep the extra work bounded to edge strokes.
function softLine(g,x1,y1,x2,y2,c,a,w){
  if(blur>0)g.line(x1,y1,x2,y2,c,a*blur*.52,w+blur*10);
  g.line(x1,y1,x2,y2,c,a*(1-blur*.24),w);
}
function softStroke(path,c,a,w){
  if(blur>0)path.stroke(c,a*blur*.52,w+blur*10);
  path.stroke(c,a*(1-blur*.24),w);
}
const LEGACY_GLOW_RINGS = 28;
function legacyGlow(g,x,y,r,color,alpha=1){
  const each = alpha * 0.085;
  for(let ring=0; ring<LEGACY_GLOW_RINGS; ring++) {
    const rr = r * (1 - ring / LEGACY_GLOW_RINGS);
    g.circle(x,y,rr,color,each);
  }
}
const fract = x => x - Math.floor(x);
const blend = (a,b,t) => a+(b-a)*t;
function smooth(a,b,x) {const u=clamp01((x-a)/(b-a));return u*u*(3-2*u);}
function rgbOf(s) {const n=parseInt(s.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];}
function col(a) {return '#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');}
const nearRGB=rgbOf(P.near),farRGB=rgbOf(P.far),baseRGB=rgbOf(P.base);
const topRGB=rgbOf(P.sunTop),bottomRGB=rgbOf(P.sunBottom);
const mixRGB=(a,b,t)=>a.map((v,i)=>blend(v,b[i],t));
// Original shader's lattice hash, squared value noise and five octaves.
function rand2(x,y) {return fract(Math.sin(x*12.9898+y*4.1414)*43758.5453);}
function valueNoise(x,y){
  const ix=Math.floor(x),iy=Math.floor(y),u=fract(x),v=fract(y);
  const sx=u*u*(3-2*u),sy=v*v*(3-2*v);
  const k=blend(blend(rand2(ix,iy),rand2(ix+1,iy),sx),blend(rand2(ix,iy+1),rand2(ix+1,iy+1),sx),sy);
  return k*k;
}
const rc=Math.cos(.5),rs=Math.sin(.5);
function terrainNoise(x,y){
  let value=0,a=.5;
  for(let i=0;i<5;i++){
    value+=a*valueNoise(x,y);
    const nx=2*(rc*x-rs*y)+100;
    y=2*(rs*x+rc*y)+100;x=nx;a*=.5;
  }
  return value;
}
// Heights are cached by the WORLD lattice row, so advancing by one row
// preserves the same mountain shape rather than regenerating it each frame.
const cache=new Map();
function ridgeRow(k){
  if(cache.has(k))return cache.get(k);
  const row=Array.from({length:N+1},(_,i)=>{
    const d=Math.abs(2*i/N-1);
    const side=Math.sqrt(1.05-d),center=.2+.8*d*d;
    const cut=clamp01(.8-d);
    return Math.max(0,terrainNoise(i*.1,k*.1)*2-cut)*center*2*side;
  });
  cache.set(k,row);
  if(cache.size>110)cache.delete(cache.keys().next().value);
  return row;
}
const stars=Array.from({length:145},(_,i)=>({x:rand2(i,41),y:rand2(i,42),r:rand2(i,43),p:rand2(i,44)*6.2831853}));
const SUN_R=Math.sqrt(.05);
function sunAlpha(y,t){
  const b=y+.1;
  // The GLSL wave is evaluated in screen-down coordinates here; negative
  // temporal phase gives descending strips, as requested.
  // Preserve the descending phase, but smoothly limit the widening gaps.
  // Without this bound, both mask thresholds drop below -1 near the
  // bottom, making a visible stripe mathematically impossible there.
  const duty=b<=.20?b:.20+.020*(1-Math.exp(-(b-.20)/.020));
  return 1-clamp01(smooth(0,.005,b)*smooth(1-duty*9,1-duty*8,Math.sin(b*200-t)));
}
function sunColor(y){return col(mixRGB(topRGB,bottomRGB,clamp01((y+.125)/SUN_R)));}
function solarStripPath(g,cx,cy,r,a,b){
  if(b-a<.00015)return null;
  const steps=Math.max(8,Math.ceil((Math.asin(Math.max(-1,Math.min(1,b/SUN_R)))-Math.asin(Math.max(-1,Math.min(1,a/SUN_R))))*24));
  const points=[];
  for(let j=0;j<=steps;j++){const y=blend(a,b,j/steps);points.push(cx+r*Math.sqrt(Math.max(0,1-y*y/(SUN_R*SUN_R))),cy+r*y/SUN_R);}
  for(let j=steps;j>=0;j--){const y=blend(a,b,j/steps);points.push(cx-r*Math.sqrt(Math.max(0,1-y*y/(SUN_R*SUN_R))),cy+r*y/SUN_R);}
  const path=g.path().moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)path.lineTo(points[i],points[i+1]);
  return path.close();
}
function sunBand(g,cx,cy,r,a,b){
  const path=solarStripPath(g,cx,cy,r,a,b);
  if(!path)return;
  path.fillGradient(180,sunColor(a),sunColor(b));
}
// Two distinct shapes: a short radial falloff around the cap and a
// horizontal light streak at each end of each animated stripe. Neither
// has a solid extended rim or an independent purple halo.
const SUN_GLOW_LAYERS = 20;
function stripeGlowPath(g,cx,cy,r,a,b,side,reach,feather){
  const y0=cy+r*a/SUN_R, y1=cy+r*b/SUN_R;
  const path=g.path(), steps=10;
  // Rounded/tapered tips, rather than a second enlarged solar disc.
  for(let i=0;i<=steps;i++){
    const u=i/steps,y=blend(y0-feather,y1+feather,u);
    const v=Math.max(a,Math.min(b,(y-cy)*SUN_R/r));
    const edge=r*Math.sqrt(Math.max(0,1-v*v/(SUN_R*SUN_R)));
    const x=cx+side*(edge+reach*(.54+.46*Math.sin(Math.PI*u)));
    if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
  }
  for(let i=steps;i>=0;i--){
    const y=blend(y0-feather,y1+feather,i/steps);
    const v=Math.max(a,Math.min(b,(y-cy)*SUN_R/r));
    const edge=r*Math.sqrt(Math.max(0,1-v*v/(SUN_R*SUN_R)));
    // Slight overlap beneath the opaque stripe prevents a seam.
    path.lineTo(cx+side*Math.max(0,edge-r*.012),y);
  }
  return path.close();
}
function solarBloom(g,cx,cy,r,bands){
  const strength=clamp01(SUN_GLOW_AMOUNT);
  const reach=clamp01(SUN_GLOW_SIZE);
  if(strength===0||reach===0)return;
  const clear=SUN_GLOW_COLOR+'00'; // configurable #rrggbb with zero alpha
  for(let k=0;k<bands.length;k++){
    const [a,b]=bands[k];
    if(b-a<.00015)continue;
    const cap=a<=-SUN_R+1e-8;
    if(cap){
      let previous=0;
      for(let i=SUN_GLOW_LAYERS;i>=1;i--){
        const outer=1+reach*i/SUN_GLOW_LAYERS;
        const s=(i-.5)/SUN_GLOW_LAYERS;
        // Fade immediately from the disc edge (no saturated plateau).
        const target=strength*.92*(1-s)*(1-s);
        const alpha=clamp01((target-previous)/(1-previous));
        previous=target;
        if(alpha<.0005)continue;
        const path=solarStripPath(g,cx,cy,r*outer,-SUN_R,b/outer);
        if(path)path.fill(SUN_GLOW_COLOR,alpha);
      }
      continue;
    }
    const lower=clamp01((a+b)/(2*SUN_R));
    const intensity=strength*blend(.95,.12,smooth(0,1,lower));
    const bandH=r*(b-a)/SUN_R;
    // Feather vertically only a few pixels, and never close the dark gaps.
    const gapAbove=k>0?r*(a-bands[k-1][1])/SUN_R:Infinity;
    const gapBelow=k+1<bands.length?r*(bands[k+1][0]-b)/SUN_R:Infinity;
    const feather=Math.max(0,Math.min(r*.008,bandH*.20,gapAbove*.18,gapBelow*.18));
    const length=r*reach*1.35*blend(1,.50,smooth(0,1,lower));
    for(const side of [-1,1]){
      // A faint broad layer, a tighter middle and a short bright core.
      // Each fades horizontally to transparent, independent of stripe color.
      for(const [scale,soft,alpha] of [[1,1,.28],[.82,.45,.43],[.58,0,.62]]){
        const p=stripeGlowPath(g,cx,cy,r,a,b,side,length*scale,feather*soft);
        p.fillGradient(90,side<0?clear:SUN_GLOW_COLOR,side<0?SUN_GLOW_COLOR:clear,intensity*alpha);
      }
    }
  }
}
function drawSun(g,cx,cy,r,t){
  // Find continuous visible intervals of the original fragment-shader mask.
  // A fixed spatial sample grid, with interpolated threshold crossings.
  const n=440,step=2*SUN_R/n;
  const bands=[];
  let prevY=-SUN_R,prevA=sunAlpha(prevY,t),start=prevA>=.5?prevY:null;
  for(let i=1;i<=n;i++){
    const y=-SUN_R+i*step,a=sunAlpha(y,t);
    if((a>=.5)!==(prevA>=.5)){
      const cross=prevY+step*clamp01((.5-prevA)/(a-prevA));
      if(a>=.5)start=cross;
      else if(start!==null){bands.push([start,cross]);start=null;}
    }
    prevY=y;prevA=a;
  }
  if(start!==null)bands.push([start,SUN_R]);
  // Paint every glow first, then the original opaque stripe faces.
  solarBloom(g,cx,cy,r,bands);
  for(const [a,b] of bands)sunBand(g,cx,cy,r,a,b);
}
// Distance fog is a color blend, NOT surface transparency. Sample the
// sky and the cyan atmospheric glows (never the solar disc or its halo).
const fogSky=['#081319','#050b10','#071116','#110b1b'].map(rgbOf);
const fogLights=[
  [.43,rgbOf(P.horizon),.85], [.28,rgbOf(P.far),.57], [.09,rgbOf(P.far),.19]
];
function atmosphereAt(x,y,W,H){
  const u=clamp01(y/H)*(fogSky.length-1), i=Math.min(fogSky.length-2,Math.floor(u));
  let color=mixRGB(fogSky[i],fogSky[i+1],u-i);
  const horizon=H*.51+.132*H*1.10/2.275;
  const distance=Math.hypot(x-W*.5,y-horizon)/H;
  for(const [radius,rgb,alpha] of fogLights){
    const d=distance/radius;
    if(d>1)continue;
    const count=Math.max(0,Math.min(LEGACY_GLOW_RINGS,Math.floor(LEGACY_GLOW_RINGS*(1-d))+1));
    color=mixRGB(color,rgb,1-Math.pow(1-alpha*.085,count));
  }
  return color;
}
function terrainFace(g,points,color,fade,W,H){
  if(fade<1){
    let x=0,y=0;
    for(let i=0;i<points.length;i+=2){x+=points[i];y+=points[i+1];}
    const fog=atmosphereAt(x*2/points.length,y*2/points.length,W,H);
    color=col(mixRGB(fog,rgbOf(color),fade));
  }
  // Always opaque, including the last row: terrain occludes the sun.
  g.poly(points,color,1);
}
function terrain(g,t,W,H){
  // Original scene uses scale x=1.176, floor y=-.132, a two-unit plane.
  // Orient the UV depth axis near-to-far for this painter's camera.
  const f=H*1.10,cx=W*.5,cy=H*.51;
  const advance=t*2,whole=Math.floor(advance),phase=fract(advance);
  // The coarse lattice uses fixed WORLD row identities, not frame-relative
  // parity. Fine vertices morph towards their coarse interpolation before
  // crossing the LOD boundary; retained vertices never change identity.
  const lod=v=>smooth(.46,.56,v);
  const height=(raw,i,v)=>{const edge=Math.abs(2*i/N-1);return -.132+raw[i]*Math.max(0,v)+edge*edge*.02;};
  const rows=[];
  for(let j=0;j<=N;j++){
    const k=j+whole,v=(j-phase)/N,d=.275+2*v,raw=ridgeRow(k),m=lod(v);
    const oddRow=(k%2)!==0,low=oddRow&&m>0?ridgeRow(k-1):null,high=oddRow&&m>0?ridgeRow(k+1):null;
    function h(i){const y=height(raw,i,v);return low?blend(y,(height(low,i,v-1/N)+height(high,i,v+1/N))*.5,m):y;}
    const positions=[];
    for(let i=0;i<=N;i++){
      const x=(i/N*2-1)*1.176;
      let y=h(i);
      if(i%2!==0&&m>0)y=blend(y,(h(i-1)+h(i+1))*.5,m);
      positions.push({x,y,d,sx:cx+f*x/d,sy:cy-f*y/d,i});
    }
    rows.push({k,v,d,positions});
  }
  const lineColor=v=>col(mixRGB(nearRGB,farRGB,Math.pow(clamp01(v),.8)));
  // Far bands keep even world rows, including at the frame's row wrap.
  const coarseStart=30+((whole+30)%2);
  const bands=[];
  for(let j=0;j<N;){const next=Math.min(N,j+(j>=coarseStart?2:1));bands.push([j,next]);j=next;}
  const scale=Math.max(.85,Math.min(1.4,H/800));
  const rowFade=v=>1-smooth(.9,1,clamp01(v));
  const rowWidth=v=>blend(2.0,.95,clamp01(v))*scale;
  // Draw a chain of native line segments. Merge only nearly collinear
  // points (subpixel deviation) on the flat road to keep the cost bounded.
  function horizontal(points,row){
    const v=row.v,d=clamp01(v),fade=rowFade(v)*(row.k%2!==0?1-lod(v):1);
    if(points.length<2||fade<.005)return;
    const c=lineColor(v),alpha=fade*blend(1,.92,d),lw=rowWidth(v);
    let start=0;
    for(let k=2;k<points.length;k++){
      const p=points[start],q=points[k],dx=q.sx-p.sx,dy=q.sy-p.sy;
      const length=Math.hypot(dx,dy);
      let straight=length>1e-6;
      for(let m=start+1;straight&&m<k;m++){
        const r=points[m],rx=r.sx-p.sx,ry=r.sy-p.sy;
        if(Math.abs(dx*ry-dy*rx)/length>.22 || (rx*dx+ry*dy)<0 || (rx*dx+ry*dy)>length*length)straight=false;
      }
      if(!straight){const a=points[start],b=points[k-1];softLine(g,a.sx,a.sy,b.sx,b.sy,c,alpha,lw);start=k-1;}
    }
    const a=points[start],b=points[points.length-1];
    softLine(g,a.sx,a.sy,b.sx,b.sy,c,alpha,lw);
  }
  // Far-to-near paint order. Paint the shared FAR edge of each strip AFTER
  // its faces: both faces incident to that edge have now been drawn. The
  // previous version painted the NEAR edge before the next strip filled it.
  for(let band=bands.length-1;band>=0;band--){
    const [j,jNext]=bands[band],stride=j>=coarseStart?2:1;
    const A=rows[j],B=rows[jNext],v=clamp01((A.v+B.v)*.5),fade=rowFade(v);
    const c=lineColor(v),dist=Math.pow(v,.8),aLine=fade*blend(1,.92,v),lw=rowWidth(v);
    let runStart=-1;
    function drawFlat(end){
      if(runStart<0)return;
      const p=A.positions[runStart],q=A.positions[end],r=B.positions[end],s=B.positions[runStart];
      terrainFace(g,[p.sx,p.sy,q.sx,q.sy,r.sx,r.sy,s.sx,s.sy],P.base,fade,W,H);
      runStart=-1;
    }
    const visible=[];
    for(let i=0;i<N;i+=stride){
      const end=Math.min(N,i+stride),p=A.positions[i],q=A.positions[end],r=B.positions[end],s=B.positions[i];
      if(Math.max(p.sx,q.sx,r.sx,s.sx)<-4||Math.min(p.sx,q.sx,r.sx,s.sx)>W+4||Math.min(p.sy,q.sy,r.sy,s.sy)>H+4||Math.max(p.sy,q.sy,r.sy,s.sy)<-4){drawFlat(i);continue;}
      visible.push([i,end]);
      const dx=(q.y-p.y+r.y-s.y)*.5/(q.x-p.x);
      const dz=(s.y-p.y+r.y-q.y)*.5/(s.d-p.d);
      const slope=Math.abs(dx)+Math.abs(dz);
      if(slope<.035){
        if(fade===1){if(runStart<0)runStart=i;}
        else {drawFlat(i);terrainFace(g,[p.sx,p.sy,q.sx,q.sy,r.sx,r.sy,s.sx,s.sy],P.base,fade,W,H);}
        continue;
      }
      drawFlat(i);
      const inv=1/Math.sqrt(1+dx*dx+dz*dz),nx=-dx*inv,ny=inv,nz=dz*inv;
      const mx=(p.x+r.x)*.5,my=(p.y+r.y)*.5,md=(p.d+r.d)*.5;
      const lx=-mx,ly=-.15-my,lz=md-2,il=1/Math.sqrt(lx*lx+ly*ly+lz*lz+1e-8);
      // Make the flat-road batching threshold continuous in lighting, too.
      const weight=smooth(.035,.12,slope);
      const nearLit=Math.max(0,nz)*(1-dist)*.72*weight;
      const farLit=Math.max(0,(nx*lx+ny*ly+nz*lz)*il)*.82*weight;
      const fill=col(baseRGB.map((val,k)=>val+nearRGB[k]*nearLit+farRGB[k]*farLit));
      terrainFace(g,[p.sx,p.sy,q.sx,q.sy,r.sx,r.sy,s.sx,s.sy],fill,fade,W,H);
    }
    drawFlat(N);
    // One disconnected path for all longitudinal edges of this strip;
    // their endpoints, color and thickness are unchanged. This offsets the
    // extra cost of keeping a fixed mesh. Each edge starts a new subpath.
    if(visible.length&&fade>=.005){
      const vertical=g.path(),odd=g.path();
      const oddAlpha=1-lod(v);
      let chain=[],last=-1;
      function edge(i){const p=A.positions[i],q=B.positions[i];if(i%2===0)vertical.moveTo(p.sx,p.sy).lineTo(q.sx,q.sy);else if(oddAlpha>.005)odd.moveTo(p.sx,p.sy).lineTo(q.sx,q.sy);}
      function flush(){horizontal(chain,B);if(j===0)horizontal(chain.map(p=>A.positions[p.i]),A);chain=[];}
      for(let k=0;k<visible.length;k++){
        const [i,end]=visible[k];
        edge(i);
        if(last!==i){flush();chain.push(B.positions[i]);}
        chain.push(B.positions[end]);last=end;
        if(k===visible.length-1||visible[k+1][0]!==end)edge(end);
      }
      softStroke(vertical,c,aLine,lw);
      if(oddAlpha>.005)softStroke(odd,c,aLine*oddAlpha,lw);
      flush();
    }
  }
}
SCENES['synthwave-84-neon-sunset']={draw(g,t){
  t *= Math.max(0, ANIMATION_SPEED);
  const W=g.width,H=g.height;if(W<2||H<2)return;
  const cx=W*.5,cy=H*.51,f=H*1.10;
  // Sky: a restrained substitute for original animated texture + bloom.
  for(const s of stars){const a=(.13+.47*s.r)*(.84+.16*Math.sin(t*.32+s.p));g.circle(s.x*W,s.y*H*.64,.35+.65*s.r,'#b5cedb',a);}
  const horizon=cy+.132*f/2.275;
  legacyGlow(g,cx,horizon,H*.43,P.horizon,.85);
  legacyGlow(g,cx,horizon,H*.28,P.far,.57);
  // All atmosphere is drawn before the solar stripes and terrain.
  legacyGlow(g,cx,horizon,H*.09,P.far,.19);
  const radius=.387/ .6 * SUN_R * f / .711;
  drawSun(g,cx,cy-.08*f/.711+H*SUN_VERTICAL_OFFSET,radius,t);
  terrain(g,t,W,H);
}};
