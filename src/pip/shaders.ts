// All materials share a view-space studio rig. A warm key, two tall reflection
// cards, light from the planet below, and a thin cool rim keep the silhouette legible.
export const vertex = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in mat4 joint;
layout(location=6) in vec4 dimensions;
layout(location=7) in vec3 tint;
flat out int surface;
flat out vec3 paint;
uniform float focal;
out vec3 local;
out vec3 world;
out vec3 facing;
void main(){
  vec3 radius=dimensions.xyz;
  paint=tint;
  surface=int(dimensions.w);
  local=point;
  world=(joint*vec4(point*radius,1.)).xyz;
  facing=normalize(mat3(joint)*(normal/radius));
  float depth=10.8-world.z;
  gl_Position=vec4(world.xy*focal,1.2*depth-5.,depth);
}`

export const fragment = `#version 300 es
precision highp float;
in vec3 local;
in vec3 world;
in vec3 facing;
flat in vec3 paint;
flat in int surface;
uniform vec4 eyes; // left and right lids, laughing, starry
uniform vec4 gaze; // offset, astonishment, uncertainty
uniform vec4 mouth; // speech, smile, scan line, blush
uniform vec4 starLight; // position of the tossed star in the rig, and intensity
out vec4 color;

float soften(float d){return 1.-smoothstep(-.009,.009,d);}
float arc(vec2 p,float bend,float span,float width) {
  float x=clamp(p.x,-span,span);
  return length(p-vec2(x,bend*x*x))-width;
}
float lamp(vec3 r,vec3 axis,float size,float blur){
  return smoothstep(1.-size-blur,1.-size,dot(r,normalize(axis)));
}

vec3 face(vec2 uv,vec3 base) {
  // Draw light beneath the glass in the visor's own coordinates so the expression
  // stays on the curved display throughout a turn. Eyelids lead the cheek motion.
  vec2 p=uv-gaze.xy;
  float side=sign(p.x);
  float lid=side<0.?eyes.x:eyes.y;
  vec2 q=vec2(abs(p.x)-.405,p.y-.095-.052*gaze.z);
  float wide=1.+.12*gaze.z;
  q.y+=side*gaze.w*.066;
  q.y-=min(1.,lid+eyes.z)*(.077-2.95*q.x*q.x);
  float halfWidth=mix(.116*wide,.159,max(lid,eyes.z));
  float halfHeight=mix(.258*wide,.040,max(lid,eyes.z));
  vec2 b=vec2(halfWidth,halfHeight);
  float radius=min(b.x,b.y)*.98;
  vec2 delta=abs(q)-b+radius;
  float eye=length(max(delta,0.))+min(max(delta.x,delta.y),0.)-radius;
  if(eyes.w>.001) {
    float t=atan(q.x,q.y);
    float star=length(q)-(.166+.055*cos(t*5.));
    eye=mix(eye,star,eyes.w*(1.-lid));
  }
  float light=soften(eye);
  vec3 eyeColor=mix(vec3(.08,.8,1.),vec3(.63,1.,.995),smoothstep(-.29,.18,q.y));
  eyeColor=mix(eyeColor,vec3(1.,.88,.24),eyes.w);
  eyeColor+=vec3(1.,.65,.55)*soften(length(q-vec2(-.025,.148))-.049)*light;
  eyeColor+=.23*soften(length(q-vec2(.052,.068))-.021)*light;
  base+=vec3(.035,.50,.73)*exp(-13.*abs(eye));
  base=mix(base,eyeColor,light);

  vec2 cheek=vec2(abs(uv.x)-.665,uv.y+.21);
  float blush=length(cheek*vec2(1.,1.95));
  base+=vec3(.54,.026,.15)*exp(-14.*blush)*mouth.w;
  base=mix(base,vec3(1.,.42,.49),soften(blush-.108)*mouth.w);
  base+=vec3(.22,.38,.40)*soften(length((cheek+vec2(.017,-.016))*vec2(1.,2.1))-.042)*mouth.w;
  vec2 m=p-vec2(0.,-.182);
  float open=max(mouth.x,eyes.z*.92);
  float o=max(open,gaze.z*.48);
  m.y+=.037*o;
  float halfSpan=mix(.113,.159,mouth.y)*(1.-.46*gaze.z);
  float d=arc(m,3.8*mouth.y-.5,halfSpan,.031+.006*mouth.y);
  float h=max(.015,.123*o);
  float oval=(length(m/vec2(halfSpan,h))-1.)*min(halfSpan,h);
  float lip=mix(d,oval,smoothstep(.04,.34,o));
  base+=vec3(.01,.3,.37)*exp(-32.*abs(lip));
  base=mix(base,vec3(.35,1.,1.),soften(lip));
  if(o>.4) base=mix(base,vec3(1.,.37,.50),soften(lip+.018)*smoothstep(.42,.68,o)*(1.-smoothstep(-.02,.04,m.y+2.4*m.x*m.x)));
  float line=abs(uv.y-mouth.z);
  base+=vec3(.06,.78,.85)*(.28*exp(-line*14.)+.48*exp(-line*100.));
  return base;
}
void main(){
  vec3 n=normalize(facing);
  vec3 v=normalize(vec3(0.,0.,10.8)-world);
  vec3 r=reflect(-v,n);
  float nv=clamp(dot(n,v),0.,1.);
  float fresnel=pow(1.-nv,3.);
  float key=max(0.,dot(n,normalize(vec3(-.56,.96,.61))));
  float sky=clamp(n.y*.5+.5,0.,1.);
  float rim=pow(max(0.,dot(n,normalize(vec3(.85,.42,-.39)))),3.);
  float bounce=pow(max(0.,dot(n,normalize(vec3(-.4,-.92,.21)))),4.);
  vec3 tint=mix(vec3(.52,.40,.55),vec3(1.01,1.01,1.07),sky);
  vec3 albedo=paint*tint+vec3(.43,.375,.27)*key*paint;
  vec3 keyCard=vec3(1.,.99,.92)*(lamp(r,vec3(-.72,1.,.06),.049,.035)*.67+lamp(r,vec3(-.72,1.,.06),.01,.51)*.18);
  vec3 rightCard=vec3(.47,.77,1.)*(lamp(r,vec3(1.,.58,-.34),.047,.06)*.74+rim*.52);
  vec3 glow=vec3(.28,.61,.95)*bounce*.37+vec3(.44,.60,.92)*fresnel;
  vec3 result=albedo+keyCard+rightCard+glow;
  if(surface==1) {
    vec3 lens=mix(vec3(.014,.032,.092),vec3(.076,.139,.265),sky*sky);
    lens+=vec3(.0,.19,.28)*pow(1.-sky,6.);
    lens=face(local.xy*vec2(1.06,1.10),lens);
    vec2 band=vec2(r.x,r.y-.33*r.x);
    float arcLight=smoothstep(.45,.5,band.y)*(1.-smoothstep(.59,.65,band.y));
    float strip=1.-smoothstep(.1,.15,abs(band.x+.5));
    result=lens+vec3(.26,.40,.68)*(arcLight*.22+strip*.115)*smoothstep(.0,.95,n.y);
    result+=keyCard*.52+rightCard*.46+glow*.7;
    result+=vec3(.2,.35,.43)*pow(1.-nv,2.);
    float border=local.z;
    vec3 edge=mix(paint*.7,vec3(.055,.09,.17),smoothstep(.22,.28,border));
    edge+=.55*(keyCard+rightCard)+.28*glow;
    edge+=vec3(.22,.32,.39)*exp(-abs(border-.47)*68.);
    result=mix(edge,result,smoothstep(.485,.506,border));
  }
  if(surface==2) result=paint*(.84+.45*nv)+glow*.4+keyCard*.86;
  if(surface==3) {
    float reflection=smoothstep(-.035,.01,r.y+.12);
    result=paint*(.45+.38*reflection+.34*key)+keyCard*.77+rightCard*.65+glow*.83;
  }
  if(surface==4) {
    float ao=.54+.46*(1.-smoothstep(-.02,.58,local.y));
    result*=ao;
    result+=vec3(.02,.22,.28)*(1.-sky)*pow(nv,2.);
  }
  if(surface==5) {
    float seam=1.-smoothstep(.006,.024,abs(local.z+.23));
    result*=1.-.32*seam;
    result+=.12*(1.-smoothstep(.008,.016,abs(local.z+.2)));
    float mask=length(local.xy*vec2(1.,1.05));
    result*=1.-.25*(1.-smoothstep(.77,.99,mask))*smoothstep(.3,.56,local.z);
    result+=vec3(.3,.1,0.)*pow(1.-sky,2.)*paint;
  }
  if(surface==6) result=mix(vec3(.073,.72,1.),vec3(.91,1.,1.),pow(nv,1.4));
  if (starLight.w > .001 && surface != 2) {
    vec3 ray = starLight.xyz - world;
    float dist2 = max(.001, dot(ray,ray));
    vec3 l = ray * inversesqrt(dist2);
    float hot = pow(max(0.,dot(r,l)),24.);
    float spill = max(0.,dot(n,l));
    result += vec3(1.,.56,.12) * starLight.w * (.29*spill+.62*hot) / (1.+2.5*dist2);
  }
  // A narrow reflected outline carries the dark rim from the illustrated HUD.
  if(surface!=2&&surface!=6) result=mix(result,result*.51+vec3(.015,.035,.09),1.-smoothstep(0.,.13,nv));
  if(surface!=1&&surface!=2&&surface!=6){
    vec3 shoulder=max(result-vec3(.85),vec3(0.));
    result=min(result,vec3(.85))+.18*(1.-exp(-shoulder*5.));
  }
  color=vec4(result,1.);
}`
