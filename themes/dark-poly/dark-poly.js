// Dark Poly — procedural low-poly floor for Gentle Shell Desktop.
// Inspired by the Poly Floor video; original geometry and lighting implementation.
// ── USER SETTINGS ──────────────────────────────────────────────────────
const ANIMATION_SPEED = 1.0; // 0 pauses the scene
const WAVE_HEIGHT = 0.6;    // height in world units
const MESH_DENSITY = 24;    // nominal mesh density; 12–36
const BASE_COLOR = '#151515';
const LIGHT_COLOR = '#ffffff';
const LIGHT_INTENSITY = 0.8;
const AMBIENT_LIGHT = 0.15;
const BLUR_AMOUNT = 0.1;    // contrast softness, not a Gaussian blur
// Keep background.speed at 1 in the JSON.

const cap = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
const frac = x => x-Math.floor(x);
const random = (x,z,k) => frac(Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453);
const mix = (a,b,u) => a+(b-a)*u;
const unit = (x,y,z) => {const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];};
function parseColor(s) {const n=parseInt(s.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];}
const base=parseColor(BASE_COLOR), light=parseColor(LIGHT_COLOR);
const speed=cap(ANIMATION_SPEED,0,8), wave=cap(WAVE_HEIGHT,0,1.1);
const density=cap(Math.round(MESH_DENSITY),12,36), spacing=24/density*1.12;
const intensity=cap(LIGHT_INTENSITY,0,2), ambient=cap(AMBIENT_LIGHT,0,1), softness=cap(BLUR_AMOUNT,0,1);
const tilt=27*Math.PI/180, ct=Math.cos(tilt), st=Math.sin(tilt), eye=2.45;
const cols=Math.ceil(37/spacing), rows=Math.ceil(25/spacing);
// World-space vertex identities and diagonal choices never change.
const mesh=Array.from({length:rows+1},(_,j)=>Array.from({length:2*cols+1},(_,k)=>{
  const i=k-cols;
  return {x:(i+(j%2)*.5+(random(i,j,1)-.5)*.43)*spacing,
    z:.65+(j+(random(i,j,2)-.5)*.36)*spacing,
    bias:(random(i,j,3)-.5)*.55,phase:random(i,j,4)*Math.PI*2};
}));
function elevation(v,t){
  const x=v.x,z=v.z;
  return wave*(v.bias+.40*Math.sin(x*1.02+z*.91-t*1.15)+.25*Math.sin(x*.71-z*1.51+t*.83)+.18*Math.sin(x*1.9+z*.36+t*.65+v.phase*.30));
}
function shade(a,b,c){
  const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z;
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
  [nx,ny,nz]=unit(nx,ny,nz);
  const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3;
  // Broad distant light, with a tighter metallic highlight near the upper right.
  const L=unit(4.5-x,6.8-y,16-z), V=unit(-x,eye-y,-z);
  const half=unit(L[0]+V[0],L[1]+V[1],L[2]+V[2]);
  const ndl=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);
  const ndh=Math.max(0,nx*half[0]+ny*half[1]+nz*half[2]);
  const far=cap((z-2)/14,0,1);
  const pool=Math.exp(-((x-3.0)*(x-3.0)/120+(z-12)*(z-12)/180));
  const diffuse=ndl*(.09+.18*far)*intensity;
  const spec=Math.pow(ndh,13)*pool*(.10+.76*far)*intensity;
  const broad=Math.pow(ndh,3)*pool*(.025+.075*far)*intensity;
  const local=(.72+.28*ny)*(.65+.35*far);
  const fog=softness*(.15+.45*far);
  return '#'+base.map((v,i)=>{
    const raw=v*(.38+ambient*1.6)*local+light[i]*(diffuse+spec+broad);
    const softened=mix(raw,v*(.8+ambient)+light[i]*(.025+.035*far),fog);
    return Math.round(cap(softened,0,255)).toString(16).padStart(2,'0');
  }).join('');
}
SCENES['dark-poly']={draw(g,t){
  const W=g.width,H=g.height;if(W<2||H<2)return;
  t*=speed;
  const focal=H*1.22,cx=W*.5,cy=H*.49;
  // Project once per shared vertex; no frame-dependent topology or random calls.
  const projected=mesh.map(row=>row.map(v=>{
    const y=elevation(v,t),dy=y-eye,depth=ct*v.z-st*dy;
    return {x:v.x,y,z:v.z,d:depth,sx:cx+focal*v.x/depth,sy:cy-focal*(st*v.z+ct*dy)/depth};
  }));
  const faces=[];
  function face(a,b,c){
    if(Math.max(a.sx,b.sx,c.sx)<-2||Math.min(a.sx,b.sx,c.sx)>W+2||Math.max(a.sy,b.sy,c.sy)<-2||Math.min(a.sy,b.sy,c.sy)>H+2)return;
    faces.push({a,b,c,depth:(a.d+b.d+c.d)/3});
  }
  for(let j=0;j<rows;j++){
    const A=projected[j],B=projected[j+1];
    for(let i=0;i<A.length-1;i++){
      if(j%2===0){face(A[i],A[i+1],B[i]);face(A[i+1],B[i+1],B[i]);}
      else{face(A[i],A[i+1],B[i+1]);face(A[i],B[i+1],B[i]);}
    }
  }
  // Opaque faces, far to near. No wireframe strokes or native glow textures.
  faces.sort((a,b)=>b.depth-a.depth);
  for(const {a,b,c} of faces)g.poly([a.sx,a.sy,b.sx,b.sy,c.sx,c.sy],shade(a,b,c),1);
}};
