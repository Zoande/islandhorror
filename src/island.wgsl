struct Lamp { pos:vec4f, rgb:vec4f }
struct Frame {
  vp:mat4x4f, inv:mat4x4f, moon:mat4x4f, torch:mat4x4f,
  eye:vec4f, look:vec4f, fx:vec4f, lens:vec4f,
  lamps:array<Lamp,12>, bones:array<mat4x4f,84>, beams:array<Lamp,10>,night:vec4f
}
@group(0) @binding(0) var<uniform> f:Frame;
@group(0) @binding(1) var moonDepth:texture_depth_2d;
@group(0) @binding(2) var beamDepth:texture_depth_2d;
@group(0) @binding(3) var cmp:sampler_comparison;
@group(0) @binding(4) var field:texture_2d<f32>;
@group(0) @binding(5) var repeatSampler:sampler;
@group(0) @binding(6) var mirror:texture_2d<f32>;
@group(0) @binding(7) var linearSampler:sampler;
@group(0) @binding(8) var scene:texture_2d<f32>;
@group(0) @binding(9) var depthTex:texture_depth_2d;

@group(0) @binding(11) var lanes:texture_2d<f32>;
struct Bank { lamps:array<Lamp,512>, cells:array<u32,1228800> }
@group(0) @binding(10) var<storage,read> bank:Bank;

const sun=vec3f(-.284,.311,-.907);
const haze=vec3f(.235,.368,.422);
const cold=vec3f(.54,.79,.92);
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn hash(p:vec2f)->f32{return fract(52.982*fract(dot(p,vec2f(.06711056,.00583715))));}
fn noise(p:vec2f)->f32{return textureSampleLevel(field,repeatSampler,p/256.,0.).r;}
fn fbm(p:vec2f)->f32{
 return .5*noise(p)+.26*noise(p*2.08)+.15*noise(p*4.32)+.09*noise(p*9.2);
}
fn clouds(d:vec3f)->vec3f{
 let t=f.eye.w;
 let dotL=sat(dot(d,sun));
 let p=d.xz/(abs(d.y)+.09)*vec2f(2.2,3.8)+vec2f(t*.061,0.);
 let band=fbm(p+fbm(.61*p)*2.4);
 let cover=smoothstep(.35,.76,band);
 let halo=pow(dotL,12.);
 let sky=mix(haze,vec3f(.021,.048,.095),smoothstep(.0,.56,d.y));
 let lit=sky+halo*vec3f(.24,.34,.36)+pow(dotL,260.)*vec3f(.44,.55,.49);
 let detail=fbm(p*3.1+vec2f(.13*t,2.4));
 let storm=vec3f(.04,.085,.12)*(.45+detail)+halo*.24*cold*(1.-cover);
 var col=mix(lit,storm,cover*smoothstep(-.02,.16,d.y));
 let orb=1.-smoothstep(.037,.042,length(d-sun));
 col+=vec3f(1.7,1.9,1.67)*orb*(1.-.86*cover);
 col+=f.fx.x*cold*(.33+detail)*(1.-cover*.68);
 return col;
}
struct Screen { @builtin(position) pos:vec4f, @location(0) uv:vec2f }
@vertex fn full(@builtin(vertex_index)i:u32)->Screen{
 let uv=vec2f(f32((i<<1u)&2u),f32(i&2u));
 return Screen(vec4f(uv*vec2f(2,-2)+vec2f(-1,1),.999999,1),uv);
}
fn ray(uv:vec2f)->vec3f{
 let q=f.inv*vec4f(uv*vec2f(2,-2)+vec2f(-1,1),1.,1.);
 return normalize(q.xyz/q.w-f.eye.xyz);
}
@fragment fn sky(i:Screen)->@location(0) vec4f{return vec4f(clouds(ray(i.uv)),1);}
@fragment fn skyMirror(i:Screen)->@location(0) vec4f{return vec4f(clouds(ray(i.uv)*vec3f(1,-1,1)),1);}

struct In { @location(0) p:vec3f,@location(1) n:vec4f,@location(2) c:vec4f }
struct Surf { @builtin(position) clip:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) c:vec4f }
fn swingShip(q:vec3f,theta:f32)->vec3f{
 let c=cos(theta);let s=sin(theta);
 return vec3f(q.x*c-q.z*s,q.y,q.x*s+q.z*c);
}
fn course(v:In)->f32{
 return select(-2.58*smoothstep(1.,6.,f.night.z),.56*smoothstep(3.,16.,f.night.y),v.n.w< -1.5/127.);
}
fn normal(v:In)->vec3f{
 if v.n.w<0. {return swingShip(v.n.xyz,course(v));}
 if v.n.w>0. {return (f.bones[u32(round(v.n.w*127.))]*vec4f(v.n.xyz,0.)).xyz;}
 return v.n.xyz;
}
fn breeze(v:In)->vec3f{
 if v.n.w>0. {return (f.bones[u32(round(v.n.w*127.))]*vec4f(v.p,1.)).xyz;}
 if v.n.w < -1.5/127. {
    let pivot=vec3f(197.,0.,20.);
    return pivot+swingShip(v.p-pivot,course(v))+vec3f(f.night.y,0.,-f.night.y*1.6);
 }
 if v.n.w<0. {
    let pivot=vec3f(5.48,0.,162.5);
    return pivot+swingShip(v.p-pivot,course(v))+vec3f(-.63,0.,1.)*f.night.z;
 }
 let wave=sin(v.p.x*1.52+v.p.z*.73+f.eye.w*2.3)+sin(v.p.x*.53+f.eye.w*1.1);
 if abs(v.c.a*255.-13.)<.1 { return v.p+vec3f(.062,.014,.14)*wave*sat((7.5-v.p.y)*.71); }
 return v.p+select(vec3f(0),vec3f(.074,.042,.029)*wave,abs(v.c.a*255.-8.)<.1);
}
@vertex fn shadow(v:In)->@builtin(position) vec4f{return f.moon*vec4f(v.p,1);}
@vertex fn beam(v:In)->@builtin(position) vec4f{return f.torch*vec4f(breeze(v),1);}
@vertex fn vert(v:In,@builtin(instance_index) foreground:u32)->Surf{
 let p=breeze(v);
 var clip=f.vp*vec4f(p,1);
 if foreground==1u {clip.z*=.55;}
 return Surf(clip,p,normal(v),v.c);
}
@vertex fn mirrored(v:In)->Surf{
 let p=breeze(v);
 return Surf(f.vp*vec4f(p.x,2.*f.lens.w-p.y,p.z,1),p,normal(v),v.c);
}
fn shadowUV(clip:vec4f)->vec3f{
 return clip.xyz/clip.w*vec3f(.5,-.5,1)+vec3f(.5,.5,0);
}
fn survey()->f32{return smoothstep(40.,130.,f.eye.y);}
fn mist(color:vec3f,p:vec3f,d:f32)->vec3f{
 let fogDistance=d*mix(1.,.069,survey());
 let tuft=noise(p.xz*.077-vec2f(.069*f.eye.w,0));
 let level=sat(1.-(p.y-2.)*.13);
 let amount=1.-exp(-fogDistance*(.0042+.0031*tuft+.0033*level*tuft)*smoothstep(0.,25.,d));
 let tint=haze*(.68+.34*tuft)+f.fx.x*cold*.54;
 return mix(color,tint,max(amount,smoothstep(165.,235.,fogDistance)));
}
fn material(p:vec3f,n:vec3f,kind:i32,base:vec3f)->vec3f{
 let u=select(select(p.zy,p.xy,abs(n.z)>abs(n.x)),p.xz,abs(n.y)>.68);
 let grime=fbm(u*1.87);
 let grit=noise(u*34.);
 var c=base;
 switch kind {
 case 0:{
   let beach=vec3f(.76,.67,.5);
   let grass=mix(vec3f(.09,.17,.096),vec3f(.4,.42,.18),grime);
   let lanesAt=textureSampleLevel(lanes,repeatSampler,p.xz/384.+.5,0.).rg*2.;
   let edge=(grime-.5)*.49+(grit-.5)*.22;
   let d=lanesAt.x*1.86;
   let gravel=noise(u*26.+vec2f(grit,grime)*1.48);
   let grains=smoothstep(.57,.84,noise(u*61.+gravel*2.));
   let path=mix(vec3f(.28,.225,.19),vec3f(.76,.7,.59),grime*.72+gravel*.28);
   let tracks=1.-.33*smoothstep(.57,.74,d)*(1.-smoothstep(.95,1.21,d));
   let dirt=mix(vec3f(.26,.177,.092),vec3f(.6,.476,.353),grime);
   let worn=mix(mix(grass,beach,1.-smoothstep(.43,1.6,p.y+grime-.5)),dirt,1.-smoothstep(.44,1.21,lanesAt.y+edge*1.51));
   c=mix(worn,path*tracks,1.-smoothstep(.77,1.12,lanesAt.x+edge));
   c*=.58+.52*grit+.31*gravel+grains*.29;
 }
 case 2:{
   let st=u*vec2f(1.73,3.68)+grime*.22;
   let cell=st+vec2f(noise(vec2f(floor(st.y),2.))*8.,0.);
   let g=abs(fract(cell)-.5);
   let mortar=smoothstep(.435,.49,max(g.x,g.y));
   c*=.32+grime*.76+.5*noise(floor(cell)*3.25)-.36*mortar;
 }
 case 3:{
   let seam=fract(select(p.z,p.x,abs(n.z)>abs(n.x))*1.94);
   c*=.71+.28*grime+.24*smoothstep(.93,.985,seam);
 }
 case 5,11:{
   let uv=select(u,u.yx,kind==11);
   if abs(n.y)>.8 && abs(p.x)<30. && p.z<8. && p.z> -28. {
     let par=uv*vec2f(.42,5.3);
     let st=par+vec2f(noise(vec2f(floor(par.y),.5))*2.,0.);
     let g=abs(fract(st)-.5);
     c*=.69+.41*noise(floor(st)+.4)-.33*smoothstep(.46,.51,max(g.y,g.x*1.03));
   }
   let rings=noise(uv*vec2f(1.6,64.)+grime*1.67);
   c*=.54+.53*rings+.4*grime;
 }
 case 9:{
   let seam=max(abs(fract(p.x*1.25)-.5),abs(fract(p.z*1.25)-.5));
   c*=.82+.31*grime-.23*smoothstep(.47,.5,seam);
 }
 case 1:{
   let joint=abs(fract(u.x*4.)-.5);
   let streak=fbm(u*vec2f(11.,1.4)+grime*.72);
   c*=.47+.68*grime+.25*grit+.18*streak-.22*smoothstep(.63,.91,streak);
   if abs(p.x)<29. && p.z<8. && p.z> -28. && abs(n.y)<.2 {
     let h=fract((p.y-5.54)/4.5);
     c*=.68+.34*smoothstep(.0,.13,h)-.18*smoothstep(.83,1.,h)-.055*smoothstep(.454,.5,joint);
   }
 }
 case 17,18:{
   let tile=u*select(vec2f(3.2,5.4),vec2f(2.2),kind==18);
   let joint=abs(fract(tile)-.5);
   let edge=smoothstep(.454,.496,max(joint.x,joint.y));
   let stain=fbm(u*vec2f(5.,1.12));
   c*=.64+.37*grime+.2*noise(floor(tile)*3.1)+.14*grit-.38*edge-.26*smoothstep(.62,.85,stain);
 }
 case 16:{
   c*=.46+.76*grime+.34*noise(u*vec2f(23.,2.));
 }
 case 15:{
   let strata=fbm(u*vec2f(.77,5.3)+grime*.72);
   let seam=smoothstep(.04,.12,abs(strata-.48));
   let moss=smoothstep(.47,.75,fbm(u*.74)+max(n.y,0.)*.29);
   c=mix(c,vec3f(.15,.23,.095),moss*.71)*(.21+.37*grit+.29*seam+.67*strata);
 }
 case 14:{
   let lozenge=abs(fract((u*vec2f(2.5,2.1))+.5)-.5);
   let thread=abs(lozenge.x+lozenge.y-.34);
   c=mix(c,vec3f(.82,.55,.3),.69*(1.-smoothstep(.012,.065,thread)));
   c*=.39+grit*.41+grime*.72;
 }
 case 10:{c*=.75+.6*fbm(u*5.+f.eye.w*.34);}
 default:{c*=.7+.51*grime+.13*grit;}
 }
 return c;
}
fn shade(v:Surf,reflection:bool)->vec4f{
 let p=v.p;
 let eye=select(f.eye.xyz,f.eye.xyz*vec3f(1,-1,1)+vec3f(0,2.*f.lens.w,0),reflection);
 let d=length(p-eye);
 let view=(eye-p)/max(.001,d);
 let n=select(-v.n,v.n,dot(v.n,view)>=0.);
 let k=i32(round(v.c.w*255.));
 var albedo=material(p,n,k,v.c.rgb);
 let ms=shadowUV(f.moon*vec4f(p+n*.046,1));
 let sunlit=textureSampleCompareLevel(moonDepth,cmp,ms.xy,ms.z-.00042);
 let leaf=k==8;
 let moonlight=select(max(0.,dot(n,sun)),.24+.52*abs(dot(n,sun)),leaf);
 var ambient=(.203+.136*n.y)*vec3f(.59,.86,1.);
 let indoor=abs(p.x)<28.97&&p.z<7.94&&p.z> -27.96&&p.y<22.5;
 let below=p.y<4.88 && ((abs(p.x)<43.&&abs(p.z+4.)<33.)||(p.x< -42.&&p.x> -149.&&abs(p.z-25.)<11.)||(abs(p.x-44.)<18.&&abs(p.z+46.)<11.));
 if indoor {ambient*=.31;}
 var lighting=ambient+cold*sunlit*moonlight*(.74+f.fx.x*1.46)+f.fx.x*cold*.22;
 if below {lighting=vec3f(.007,.017,.021);}
 let wet=select(.075,.52,(k==5||k==9||k==0||k==3||k==10)&&n.y>.38);
 var fleck=noise(p.xz*15.)*.64+.37;
 if k==0 { fleck*=.28+1.84*smoothstep(.53,.69,fbm(p.xz*1.37)); }
 var spec=wet*cold*sunlit*pow(sat(dot(reflect(-sun,n),view)),18.);
 let cell=vec2u(clamp(floor(p.xz*.2)+40.,vec2f(0),vec2f(79)));
 let layer=u32(clamp(floor(p.y*.2),0.,5.));
 let slot=(cell.x+cell.y*80u+layer*6400u)*32u;
 for(var j=1u;j<=bank.cells[slot];j++){
  let l=bank.lamps[bank.cells[slot+j]];
  if f.night.w>.5 && l.pos.y>33. && l.pos.x< -90. {continue;}
  if f.night.x>.5 && l.pos.x<163. && l.pos.z<144. && l.rgb.y>.2 {continue;}
  let diff=l.pos.xyz-p;
  let dd=dot(diff,diff);
  if(dd<l.pos.w*l.pos.w){
    let dir=normalize(diff);
    let fade=sat(1.-dd/(l.pos.w*l.pos.w));
    var flicker=.975+.025*sin(f.eye.w*23.+l.pos.x);
    if below && l.rgb.x<.42{
      let surge=sin(f.eye.w*.74+l.pos.x*1.3+l.pos.z);
      flicker*=1.-.77*smoothstep(.938,.996,surge)*smoothstep(.15,.55,noise(vec2f(floor(f.eye.w*11.),l.pos.x)));
    }
    let spill=select(1.,.04,below!=(l.pos.y<4.88) && (indoor||below));
    let cut=select(1.,1.-smoothstep(3.55,4.52,abs(diff.y)),indoor);
    let a=spill*cut*l.rgb.xyz*(fade*fade*5.*flicker/(1.+dd*.73));
    lighting+=a*(.11+.89*sat(dot(dir,n)));
    spec+=wet*a*pow(sat(dot(reflect(-dir,n),view)),10.);
  }
 }
 for(var i=0u;i<10u;i++){
   let l=f.beams[i];
   if l.pos.w<=0. {break;}
   let diff=l.pos.xyz-p;
   let dd=dot(diff,diff);
   if dd<l.pos.w*l.pos.w {
     let dir=normalize(diff);
     let fade=sat(1.-dd/(l.pos.w*l.pos.w));
     var tint=l.rgb.xyz*2.7;
     if l.rgb.w>0. {tint=vec3f(2.2,2.,1.62)*smoothstep(.88,.988,dot(-dir,l.rgb.xyz));}
     lighting+=tint*fade*fade*(.14+.86*sat(dot(n,dir)))/(1.+dd*.048);
   }
 }
 if !reflection && f.look.w>0. {
  let ss=shadowUV(f.torch*vec4f(p+n*.017,1));
  let spot=dot(-view,f.look.xyz);
  let vis=textureSampleCompareLevel(beamDepth,cmp,ss.xy,ss.z-.00026);
  let beamPower=(.28*smoothstep(.83,.94,spot)+.72*smoothstep(.92,.995,spot));
  lighting+=vec3f(1.,.945,.768)*vis*f.look.w*beamPower*(.16+.84*sat(dot(view,n)))*2.65/(1.+.037*d*d);
 }
 if k==2 && below {
    let leak=fbm(vec2f(p.x+p.z,p.y*.14)*3.1);
    let tide=1.-smoothstep(1.33,1.68,p.y+.32*noise(p.xz*4.));
    albedo*=mix(vec3f(1.),vec3f(.27,.44,.28),sat(tide+.67*smoothstep(.56,.76,leak)));
 }
 // Soft contact under moving characters, including the wet planks.
 if n.y>.56 && d<24. {
   for(var i=1u;i<84u;i+=14u){
     let root=f.bones[i][3];
     if root.w==0. {continue;}
     let diff=p.xz-root.xz;
     let shadow=(1.-smoothstep(.035,.49,dot(diff,diff)))*(1.-smoothstep(.99,1.42,root.y-p.y));
     if p.y<root.y {lighting*=1.-shadow*.72;spec*=1.-shadow*.86;}
   }
 }
 var col=albedo*lighting+spec*fleck;
 if k==16 {
   let v0=reflect(-view,n);
   col+=vec3f(.041,.086,.093)*(.58+noise(v0.xy*3.1))*(.44+pow(1.-sat(dot(view,n)),2.));
 }
 if k==6 {col=v.c.rgb*select(2.6,.063,f.night.x>.5&&p.x<163.&&p.z<144.&&v.c.g>.38); }
 if k==12 {col=v.c.rgb*(.25+lighting);}
 return vec4f(mist(col,p,d),1);
}
@fragment fn solid(v:Surf)->@location(0) vec4f{
 if abs(v.c.a*255.-25.)<.1{
   let rim=pow(1.-abs(dot(normalize(f.eye.xyz-v.p),normalize(v.n))),2.);
   if hash(floor(v.clip.xy))>.24+.69*rim+.09*sin(f.eye.w*3.){discard;}
   return vec4f(vec3f(.8,.96,1.)*(.55+rim),1.);
 }
 if abs(v.c.a*255.-19.)<.1{
   let glint=fbm(v.p.xz*4.+vec2f(v.p.y*.76,v.p.y*.16));
   if hash(floor(v.clip.xy))>.07+.24*glint{discard;}
   return vec4f(vec3f(.15,.26,.32)*(.25+glint),1);
 }
 let color=shade(v,false);
 if f.lens.w>0. && abs(v.p.y-5.08)<.001 && abs(v.c.a*255.-10.)<.1{
   let t=f.eye.w*.45;
   let waves=vec2f(fbm(v.p.xz*4.4+t),noise(v.p.xz*vec2f(3.,7.)-t))-.5;
   let reflectedColor=textureSampleLevel(mirror,linearSampler,v.clip.xy/f.lens.xy+waves*.049,0.).rgb;
   let fres=1.-abs(normalize(v.p-f.eye.xyz).y);
   return vec4f(mix(color.rgb,reflectedColor,.22+.56*fres*fres),1);
 }
 return color;
}
@fragment fn reflected(v:Surf)->@location(0) vec4f{
 if v.p.y<f.lens.w+.001{discard;}
 return shade(v,true);
}
@vertex fn seaVert(@builtin(vertex_index)i:u32)->@builtin(position) vec4f{
 let corner=array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1));
 let p=corner[i]*540.;
 return f.vp*vec4f(p.x,0,p.y,1);
}
fn wake(q:vec2f,dir:vec2f,r:f32,travel:f32,froth:f32)->f32{
 let back=-dot(q,dir);let off=abs(dot(q,vec2f(dir.y,-dir.x)));
 let crest=abs(off-(r+.24*back)+froth);
 return smoothstep(0.,2.,back+r)*(1.-smoothstep(travel*.6,travel+.1,back))*(1.-smoothstep(.0,1.25,crest))*sat(.5+froth);
}
@fragment fn sea(@builtin(position)coord:vec4f)->@location(0) vec4f{
 let uv=coord.xy/f.lens.xy;
 let v=ray(uv);
 let d=f.eye.y/max(.0001,-v.y);
 let p=f.eye.xyz+v*d;
 let t=f.eye.w;
 let ripples=vec2f(fbm(p.xz*vec2f(.95,4.1)+vec2f(t*.77,t*.51)),fbm(p.xz*vec2f(2.,6.3)-vec2f(.2,t*.88)))-.5;
 let n=normalize(vec3f(ripples.x*.43,1.,ripples.y*.69));
 let shine=pow(sat(dot(reflect(v,n),sun)),180.);
 var reflection=textureSampleLevel(mirror,linearSampler,uv+ripples*vec2f(.091,.165),0.).rgb;
 if f.lens.w>0. || length(f.eye.xz)<116. { reflection=clouds(reflect(v,n)); }
 let fres=.25+.68*pow(1.-sat(dot(-v,n)),3.);
 var c=mix(vec3f(.015,.096,.112)*(1.+ripples.x),reflection,fres)+shine*cold*.83;
 if f.night.y>0. {
  let dir=vec2f(1.,-1.6);
  c+=vec3f(.29,.36,.33)*wake(p.xz-vec2f(197.,20.)-dir*f.night.y,normalize(dir),4.,1.89*f.night.y,ripples.x*3.);
 }
 if f.night.z>0. {
  let dir=vec2f(-.63,1.);
  c+=vec3f(.29,.36,.33)*wake(p.xz-vec2f(5.48,162.5)-dir*f.night.z,normalize(dir),1.2,1.18*f.night.z,ripples.x*2.);
 }
 return vec4f(mix(c,haze,smoothstep(45.,175.,d*mix(1.,.069,survey()))),1);
}
fn distanceAt(uv:vec2f)->f32{
 let d=textureLoad(depthTex,vec2i(clamp(uv*f.lens.xy,vec2f(0),f.lens.xy-1.)),0);
 return 24./(400.-399.94*d);
}
fn rain(uv:vec2f,s:f32,t:f32)->f32{
 let p=(uv+vec2f(-uv.y*.14,0.))*vec2f(180,14)*s-vec2f(0,t*8.);
 let a=hash(floor(p));
 return smoothstep(.96,1.,a)*smoothstep(.26,0.,abs(fract(p.x)-.5))*smoothstep(.31,0.,abs(fract(p.y)-.5));
}
@fragment fn printFilm(i:Screen)->@location(0) vec4f{
 let t=f.eye.w;
 let uv=(floor(i.uv*f.lens.xy)+.5)/f.lens.xy;
 let screen=(uv-.5)*vec2f(f.lens.x/f.lens.y,1.);
 let r=length(screen);
 let z=distanceAt(uv);
 var col=textureSampleLevel(scene,linearSampler,uv,0).rgb;
 let bleed=screen*r*r*(.0017+.02*f.fx.y+.052*f.fx.z);
 col.r=textureSampleLevel(scene,linearSampler,uv+bleed,0.).r;
 col.b=textureSampleLevel(scene,linearSampler,uv-bleed,0.).b;
 var occlusion=0.;
 var bloom=vec3f(0);
 for(var j=0;j<12;j++){
    let a=f32(j)*2.39996;
    let delta=vec2f(cos(a),sin(a))*(1.+f32(j))/f.lens.xy;
    let dz=z-distanceAt(uv+delta*clamp(7./z,.3,1.4));
    occlusion+=smoothstep(.025,.25,dz)*(1.-smoothstep(.44,1.45,dz));
    let b=textureSampleLevel(scene,linearSampler,uv+delta,0.).rgb;
    bloom+=max(b-.45,vec3f(0));
 }
 col*=1.-occlusion*.055;
 col+=bloom*.033;
 for(var j=0;j<12;j++){
    let l=f.lamps[j];
    if f.night.w>.5 && l.pos.y>33. && l.pos.x< -90. {continue;}
    if f.night.x>.5 && l.pos.x<163. && l.pos.z<144. && l.rgb.y>.2 {continue;}
    let a=f.vp*vec4f(l.pos.xyz,1.);
    let at=a.xy/a.w*vec2f(.5,-.5)+.5;
    if a.w>.1&&all(at>vec2f(0))&&all(at<vec2f(1))&&distanceAt(at)>a.w-.54{
      let diff=(at-uv)*vec2f(f.lens.x/f.lens.y,1.);
      let rad=dot(diff,diff)*a.w*a.w;
      col+=l.rgb.xyz*(.19/(1.+rad*2.7)+.4/(1.+rad*43.));
    }
 }
 let seed=noise(floor(uv*f.lens.xy)+floor(vec2f(67.,83.)*t*5.)+.5);
 let grain=seed+noise(uv.yx*f.lens.yx*1.83)-1.;
 let fall=rain(uv,1.,t)+rain(uv,1.79,t+34.);
 col+=cold*fall*(1.-f.lens.z)*.22*smoothstep(1.,6.,z);
 col=col*(1.12+.18*f.fx.y+1.6*survey());
 col=mix(col,vec3f(dot(col,vec3f(.25,.65,.1))),.09);
 col=col/(.89+col*.54);
 col=max(vec3f(0),col-.019);
 col+=grain*(.055+.04*f.fx.y);
 col*=1.-(.63-.43*survey())*smoothstep(.22,1.12,r);
 col*=vec3f(1.,1.-.36*f.fx.z,1.-.51*f.fx.z);
 return vec4f(floor(col*96.+seed)/96.*(1.-f.fx.w),1.);
}
