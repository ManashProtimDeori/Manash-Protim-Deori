var e={common:`precision highp float;
uniform vec3 uLight; uniform vec3 uCol; uniform vec3 uRo;
uniform float uGlow,uFog,uIor,uDisp,uAmb,uSheen,uGrain,uExp,uT,uSoft;
uniform float uCool;
vec3 tw(vec3 c){ return mix(c,c.bgr,uCool); }
vec3 envDir(vec3 d){ float cy=clamp(d.y,0.0,1.0); return uCol*(uAmb*6.0*cy+0.002); }
vec3 flyGlow(vec3 p,vec3 d){ vec3 q=uLight-p; float tc=max(dot(q,d),0.0); float dd=length(q-d*tc);
float facing=smoothstep(-0.35,0.25,dot(normalize(q),d));
return uCol*uGlow*7.0/(1.0+dd*dd*160.0)*facing; }
vec3 flySoft(vec3 p,vec3 d){ vec3 q=uLight-p; float c=dot(normalize(q),d)*0.5+0.5; return uCol*uGlow*uSoft*0.5*c*c/(1.0+dot(q,q)*0.8); }
float inscatterAt(vec3 ro,vec3 rd,float tmax,vec3 L){ vec3 q=ro-L; float bb=dot(q,rd); float cc=dot(q,q); float hh=sqrt(max(cc-bb*bb,1e-4)); return (atan((tmax+bb)/hh)-atan(bb/hh))/hh; }
uniform vec4 uLampC[4],uLampA[4],uLampB[4]; uniform vec3 uLampN[4]; uniform float uLampRound,uLaser,uPulse,uGlowMode,uHorizon,uFogOn,uSolid,uFlash; uniform float uOrbW; uniform vec4 uDropC;
vec3 lampTint(float k){ return mix(uCol,tw(vec3(1.0,0.86,0.66)),k); }
vec3 coreFog(vec3 ro,vec3 rd,float tmax){ float fk=uFogOn+uFlash*8.0; if(uGlowMode<0.5||fk<0.5||uOrbW<=0.001) return vec3(0.0);
vec3 o=uDropC.xyz-ro; float tc=dot(o,rd), R=uDropC.w, a2=max(dot(o,o)-tc*tc,0.0)+R*R*0.6, a=sqrt(a2);
float I=(atan((tmax-tc)/a)-atan(-tc/a))/a;
return lampTint(0.4)*uOrbW*(0.55+0.45*uPulse)*I*R*I*R*0.035*fk; }
vec3 laserGlow(vec3 ro,vec3 rd,float tmax){ if(uLaser<=0.001) return vec3(0.0);
vec3 a=uDropC.xyz, w0=ro-a; float R=uDropC.w, L=R*12.0;
float b=rd.y, d=dot(rd,w0), e=w0.y, den=max(1.0-b*b,1e-4);
float s=clamp((e-b*d)/den,0.0,L), t=clamp(dot(a+vec3(0.0,s,0.0)-ro,rd),0.0,tmax);
float dd=length(ro+rd*t-a-vec3(0.0,s,0.0))/R;
return lampTint(0.85)*uLaser*(2.5/(1.0+dd*dd*40000.0)+0.35/(1.0+dd*dd*300.0)+0.05/(1.0+dd*dd*8.0)); }
vec3 lampSeen(vec3 p,vec3 r,float tmax){ vec3 c=vec3(0.0); if(uOrbW<=0.001) return c;
for(int i=0;i<4;i++){ vec4 C=uLampC[i]; vec3 N=uLampN[i]; float dn=dot(r,N); if(C.w<=0.0||dn>=-1e-3) continue;
float t=dot(C.xyz-p,N)/dn; if(t<0.0||t>tmax) continue;
vec3 h=p+r*t-C.xyz; float u=abs(dot(h,uLampA[i].xyz))/uLampA[i].w, v=abs(dot(h,uLampB[i].xyz))/uLampB[i].w;
float m=mix((1.0-smoothstep(0.97,1.0,u))*(1.0-smoothstep(0.75,1.0,v)),1.0-smoothstep(0.8,1.0,length(vec2(u,v))),uLampRound);
c+=lampTint(0.5*(1.0-v*v))*C.w*m*5.0; }
return c; }
float lampBeam0(vec3 x,vec4 C,vec4 A,vec4 B,vec3 N){
vec3 h=x-C.xyz; float w=dot(h,N); if(w<=0.0) return 0.0;
float u=abs(dot(h,A.xyz))/(A.w+w*0.04), v=abs(dot(h,B.xyz))/(B.w+w*0.07);
float m=mix((1.0-smoothstep(0.82,1.0,u))*(1.0-smoothstep(0.55,1.0,v)),1.0-smoothstep(0.5,1.0,length(vec2(u,v))),uLampRound);
return m/(1.0+w*w*0.05); }
float lampBeam(vec3 x,vec4 C,vec4 A,vec4 B,vec3 N){
vec3 h=x-C.xyz; float w=dot(h,N);
vec3 q=uDropC.xyz-x; float s=-dot(q,N); float dd=length(q+N*s);
float sh=(s>0.0&&s<w)?mix(0.35,1.0,smoothstep(uDropC.w*0.8,uDropC.w*1.2,dd)):1.0;
return lampBeam0(x,C,A,B,N)*sh; }
vec3 lampHaze(vec3 ro,vec3 rd,float tmax){ vec3 c=vec3(0.0); if(uOrbW<=0.001) return c;
float Rb=uDropC.w*6.5; vec3 q=ro-uDropC.xyz; float b=dot(q,rd), h=b*b-dot(q,q)+Rb*Rb; if(h<=0.0) return c;
h=sqrt(h); float t0=max(-b-h,0.0), t1=min(-b+h,tmax); if(t1<=t0) return c;
float dt=(t1-t0)/24.0, j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
vec4 ph; for(int i=0;i<4;i++){ float f=max(-dot(rd,uLampN[i]),0.0); ph[i]=uLampC[i].w*(0.35+2.0*f*f*f); }
for(int k=0;k<24;k++){ vec3 x=ro+rd*(t0+(float(k)+j)*dt);
for(int i=0;i<4;i++) c+=ph[i]*lampBeam(x,uLampC[i],uLampA[i],uLampB[i],uLampN[i])*lampTint(0.15); }
return c*dt*uFog*0.11; }
vec3 lampFloor(vec3 p){ vec3 c=vec3(0.0); if(uOrbW<=0.001) return c;
for(int i=0;i<4;i++) c+=uLampC[i].w*lampBeam(p,uLampC[i],uLampA[i],uLampB[i],uLampN[i])*max(-uLampN[i].y,0.15)*lampTint(0.2);
return c*0.5; }
uniform vec4 uImp[8];
uniform float uWSpeed,uFine,uWaveK;
float liquidRings(vec3 n){ float t=uT, w=0.0;
for(int i=0;i<8;i++){ vec4 im=uImp[i]; float age=t-im.w; if(age<0.0||age>4.5) continue;
float st=length(im.xyz); float ang=length(n-im.xyz/max(st,1e-4)), fr=ang-age*0.6;
w+=sin(fr*24.0)*exp(-fr*fr*14.0)*exp(-age*0.9)*1.6*st; }
return w; }
float liquidDispLo(vec3 n){
float t=uT*uWSpeed, w=0.0;
w+=sin(dot(n,vec3(0.8,0.3,0.52))*7.0+t*1.7);
w+=sin(dot(n,vec3(-0.4,0.9,0.17))*9.0-t*2.1)*0.8;
w+=sin(dot(n,vec3(0.3,-0.5,0.81))*11.0+t*2.6)*0.6;
w+=sin(dot(n,vec3(-0.7,-0.2,-0.68))*14.0-t*3.1)*0.4;
w+=sin(dot(n,vec3(0.12,0.98,-0.17))*5.0+t*0.9)*0.7+sin(dot(n,vec3(0.95,-0.1,0.3))*6.0-t*0.8)*0.6;
return w*0.25*uWaveK+liquidRings(n);
}
float liquidDisp(vec3 n){
float t=uT*uWSpeed, w=0.0;
w+=sin(dot(n,vec3(0.55,0.62,-0.56))*21.0+t*3.6)*0.35;
w+=sin(dot(n,vec3(-0.66,0.12,0.74))*27.0-t*4.2)*0.28;
w+=sin(dot(n,vec3(0.21,-0.83,0.52))*33.0+t*4.9)*0.22;
w+=sin(dot(n,vec3(-0.9,-0.3,0.31))*39.0-t*5.4)*0.18;
return liquidDispLo(n)+w*0.25*uFine*uWaveK;
}
vec3 filaments(vec3 n0){
vec3 ta=normalize(cross(n0,vec3(0.0,1.0,0.0001))), tb=cross(n0,ta); const float e=0.02;
float h0=liquidDisp(n0), hp=liquidDisp(normalize(n0+ta*e)), hm=liquidDisp(normalize(n0-ta*e)), vp=liquidDisp(normalize(n0+tb*e)), vm=liquidDisp(normalize(n0-tb*e));
float hxx=(hp+hm-2.0*h0)/(e*e), hyy=(vp+vm-2.0*h0)/(e*e);
vec3 c;
for(int k=0;k<3;k++){ float ak=0.02*(1.0+(float(k)-1.0)*0.06);
float det=(1.0+ak*hxx)*(1.0+ak*hyy);
float v=clamp(1.0/max(abs(det),0.015)-2.0,0.0,40.0); v=v*v/(v+6.0);
if(k==0)c.r=v; else if(k==1)c.g=v; else c.b=v; }
return c; }
uniform sampler2D uFil;
vec3 filamentsAt(vec3 n){ return texture2D(uFil,vec2(atan(n.z,n.x)/6.2832+0.5,asin(clamp(n.y,-1.0,1.0))/3.1416+0.5)).rgb*4.0; }
uniform sampler2D uCaus;
vec3 dropCaustic(vec3 p,float px){ if(uOrbW<=0.001||uDropC.w<=0.0) return vec3(0.0);
vec2 uv=(p.xz-uDropC.xz)/(uDropC.w*3.2)*0.5+0.5;
float pd=length(p.xz-uDropC.xz)/uDropC.w; vec3 pool=uCol*uSolid*uOrbW*0.22*exp(-pd*pd*0.35)*(0.7+0.3*uPulse);
if(uv.x<0.0||uv.y<0.0||uv.x>1.0||uv.y>1.0) return pool;
vec3 v=texture2D(uCaus,uv,-8.0).rgb;
vec3 g=texture2D(uCaus,uv,1.2).rgb;
float sb=texture2D(uCaus,uv,3.0).a;
float lum=dot(v,vec3(0.3,0.5,0.2));
float vmin=min(v.r,min(v.g,v.b)), vmax=max(v.r,max(v.g,v.b)), gl=dot(g,vec3(0.33));
vec3 core=mix(tw(vec3(1.0,0.88,0.76)),vec3(0.92,0.95,1.0),smoothstep(0.6,1.6,vmin));
vec3 halo=mix(uCol,tw(vec3(1.0,0.5,0.42)),0.35), body=uCol*tw(vec3(0.8,0.5,0.42));
vec3 cs=core*vmin*2.6+halo*(vmax-vmin)*1.5+halo*gl*0.8+body*sb*1.1;
return cs*uOrbW*(0.35+0.65*uPulse)*(1.0-0.65*uSolid)+pool; }
float inscatter(vec3 ro,vec3 rd,float tmax){ vec3 q=ro-uLight; float bb=dot(q,rd); float cc=dot(q,q); float hh=sqrt(max(cc-bb*bb,1e-4)); return (atan((tmax+bb)/hh)-atan(bb/hh))/hh; }
float dith(vec2 fc){ return (fract(52.9829189*fract(dot(fc,vec2(0.06711056,0.00583715))))-0.5)/255.0; }
vec3 finish(vec3 col,vec2 fc0){ return 1.0-exp(-col*uExp)+dith(fc0); }
uniform float uTScale,uSeed,uWMirror,uWaterK;
float hb(vec2 p){ p=fract(p*vec2(233.34,851.73)); p+=dot(p,p+23.45); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p,float px){ float a=0.5,s=0.0,w=0.0; const mat2 R=mat2(0.8,-0.6,0.6,0.8);
for(int i=0;i<5;i++){ float k=1.0-smoothstep(0.2,0.5,px); s+=a*mix(0.5,vn(p),k); w+=a; p=R*p*2.03+vec2(17.1,9.3); px*=2.03; a*=0.5; }
return s/w; }
uniform vec4 uRip[16]; uniform float uWaves,uNRip;
float waterH(vec2 xz){
float t=uT, h=0.0;
h+=sin(dot(xz,vec2(0.8,0.6))*3.1+t*1.1)*0.6;
h+=sin(dot(xz,vec2(-0.5,0.86))*4.3+t*1.4)*0.4;
h+=sin(dot(xz,vec2(0.97,-0.24))*6.7+t*1.9)*0.25;
h+=(vn(xz*2.3+vec2(t*0.25,-t*0.18))-0.5)*1.2;
h*=0.004*uWaves;
for(int i=0;i<16;i++){ if(float(i)>=uNRip) break; vec4 r=uRip[i]; float age=t-r.z; if(age<0.0||age>4.0) continue;
float d=length(xz-r.xy), fr=d-age*0.55;
h+=r.w*0.012*sin(fr*28.0)*exp(-fr*fr*30.0)*exp(-age*0.9)/(1.0+d*3.0); }
return h;
}
vec3 waterN(vec2 xz,float px){
float e=max(px,0.004), h=waterH(xz);
vec3 n=normalize(vec3(-(waterH(xz+vec2(e,0.0))-h)/e,1.0,-(waterH(xz+vec2(0.0,e))-h)/e));
return normalize(mix(n,vec3(0.0,1.0,0.0),smoothstep(0.01,0.06,px)));
}`,"vs-sph":`precision highp float;
attribute vec2 aCorner; attribute vec4 aSeed; attribute vec4 aDisp;
uniform mat4 uVP; uniform vec3 uRight,uUp; uniform float uRad,uMirror,uFloorY;
varying vec3 vPos,vC; varying float vR;
void main(){
vec3 pos=aDisp.xyz;
float r=uRad*(0.5+aSeed.w)*aDisp.w;
if(r<1e-4){ gl_Position=vec4(2.0,2.0,2.0,1.0); vPos=vC=vec3(0.0); vR=0.0; return; }
if(uMirror>0.5) pos.y=2.0*uFloorY-pos.y;
vC=pos; vR=r;
vPos=pos+(uRight*aCorner.x+uUp*aCorner.y)*r*1.15;
gl_Position=uVP*vec4(vPos,1.0);
}`,"fs-sph":`varying vec3 vPos,vC; varying float vR; uniform float uMirror,uFloorY,uRefl,uEnergy,uRFade;
void main(){
vec3 rd=normalize(vPos-uRo); vec3 oc=uRo-vC;
float b=dot(oc,rd); float c=dot(oc,oc)-vR*vR; float h=b*b-c;
if(h<=0.0) discard;
float t=-b-sqrt(h); vec3 p=uRo+rd*t; vec3 n=(p-vC)/vR; float R=vR;
float ndv=clamp(dot(n,-rd),0.0,1.0);
float F=clamp((0.04+0.96*pow(1.0-ndv,5.0))*(0.4+uSheen*2.0),0.0,1.0);
vec3 col=F*(envDir(reflect(rd,n))+flyGlow(p,reflect(rd,n)));
vec3 lq=uLight-p; float ld=length(lq); vec3 l=lq/ld; vec3 hv=normalize(l-rd); float nh=clamp(dot(n,hv),0.0,1.0);
col+=uCol*pow(nh,500.0)*uGlow*3.0/(1.0+ld*ld);
vec3 tr=vec3(0.0);
for(int i=0;i<3;i++){
float ior=uIor+uDisp*(float(i)-1.0)*0.5;
vec3 d=refract(rd,n,1.0/ior); vec3 q=p-vC; float path=0.0; float inner=0.0; vec3 e=vec3(0.0);
for(int k=0;k<3;k++){
float t2=-2.0*dot(q,d); vec3 n2=-(q+d*t2)/R;
inner+=inscatter(q+vC,d,t2); path+=t2; q+=d*t2;
vec3 r2=refract(d,n2,ior);
if(dot(r2,r2)>0.5){ e=envDir(r2)+flyGlow(q+vC,r2)+flySoft(q+vC,r2); break; }
d=reflect(d,n2);
}
float g=inner*uFog*0.25*uGlow;
if(i==0) tr.r=e.r+uCol.r*g; else if(i==1) tr.g=e.g+uCol.g*g; else tr.b=e.b+uCol.b*g;
}
col+=(1.0-F)*tr;
float wrap=0.5+0.5*dot(n,l);
col+=uCol*uGlow*uSoft*0.35*(0.25+0.75*wrap*wrap)/(1.0+ld*ld*1.5)*(1.0-F);
if(uMirror>0.5){
float below=uFloorY-p.y; float k=exp(-below*uRFade)*exp(-t*0.05);
gl_FragColor=vec4(finish(col,gl_FragCoord.xy)*k,k); return;
}
gl_FragColor=vec4(finish(col,gl_FragCoord.xy),1.0);
}`,"vs-fly":`precision highp float;
attribute vec2 aCorner; uniform mat4 uVP; uniform vec3 uRight,uUp,uLight; uniform float uSize;
varying vec3 vPos;
void main(){ vPos=uLight+(uRight*aCorner.x+uUp*aCorner.y)*uSize; gl_Position=uVP*vec4(vPos,1.0); }`,"fs-fly":`varying vec3 vPos; uniform float uHalo;
void main(){
vec3 rd=normalize(vPos-uRo); vec3 q=uLight-uRo; float tc=dot(q,rd); float dd=length(q-rd*tc);
float core=3.0/(1.0+dd*dd*14000.0);
float puff=uHalo*0.35*exp(-dd*dd*90.0)/(0.06+dd*6.0);
float edge=smoothstep(0.45,0.2,dd);
vec3 col=uCol*min(uGlow,1.0)*(core+puff)*edge;
col=1.0-exp(-col*uExp)+dith(gl_FragCoord.xy);
gl_FragColor=vec4(col,1.0);
}`,"vs-bg":`attribute vec2 aCorner; varying vec2 vUv; void main(){ vUv=aCorner; gl_Position=vec4(aCorner,0.0,1.0); }`,"fs-bg":`varying vec2 vUv; uniform vec2 uRes; uniform float uTanHalf,uFloorY,uGrid,uFloorType,uTexAmt; uniform vec3 uRight,uUp,uFwd; uniform sampler2D uHaze;
float floorH(vec2 q){ q+=uSeed*3.7; return vn(q*1.6+3.1)*0.6+vn(q*0.55+1.7)*0.4; }
void concrete(vec2 q,float px,out float alb,out float rough,out float h){
q+=uSeed*3.7;
vec2 w=vec2(fbm(q*0.35+1.3,px*0.35),fbm(q*0.35+8.1,px*0.35))*2.4-1.2;
float big=fbm(q*0.22+w*0.6,px*0.22), mid=fbm(q*1.6+3.1+w,px*1.6), fine=fbm(q*8.0+7.7,px*8.0);
float stain=smoothstep(0.58,0.72,fbm(q*0.5+w*1.5+21.0,px*0.5));
float pale=smoothstep(0.62,0.75,fbm(q*0.9-w+5.0,px*0.9));
float speck=fbm(mat2(0.83,-0.56,0.56,0.83)*(q*38.0)+w*9.0,px*38.0);
alb=0.55+(big-0.5)*0.6+(mid-0.5)*0.45+(fine-0.5)*0.35;
alb*=1.0-0.45*smoothstep(0.68,0.76,speck);
alb+=0.12*smoothstep(0.70,0.78,1.0-speck);
rough=clamp(0.45+(mid-0.5)*1.4+(big-0.5)*0.9-stain*0.25+pale*0.2,0.06,1.0);
h=mid*0.75+big*0.25;
}
void main(){
vec3 rd=normalize(uRight*vUv.x*uTanHalf*uRes.x/uRes.y+uUp*vUv.y*uTanHalf+uFwd);
float tMax=20.0; vec3 col=vec3(0.0);
if(rd.y<-1e-4){
float t=(uFloorY-uRo.y)/rd.y; tMax=t; vec3 p=uRo+rd*t;
float px=t*uTanHalf*2.0/uRes.y;
float fade=exp(-t*0.06);
vec3 L=uLight-p; float d2=dot(L,L); vec3 l=L*inversesqrt(d2);
float lit=step(0.0,uLight.y-uFloorY);
if(uFloorType<0.5){
col=(uCol*uGlow*0.05*max(l.y,0.0)/(1.0+d2*1.5)+uCol*0.0045)*fade*0.98;
} else if(uFloorType<1.5){
vec2 q=p.xz*uTScale; float pq=px*uTScale; float alb,rough,h; concrete(q,pq,alb,rough,h);
float seam=0.0;
alb=mix(1.0,alb,uTexAmt)*(1.0-0.75*seam); rough=mix(0.5,rough,uTexAmt);
float pud=0.0;
float e=max(pq*2.0,0.05); h=floorH(q); float hx=floorH(q+vec2(e,0.0)), hz=floorH(q+vec2(0.0,e));
float bk=0.06*uTexAmt*(1.0-pud);
vec3 n=normalize(vec3(-(hx-h)/e*bk,1.0,-(hz-h)/e*bk));
float ndl=max(dot(n,l),0.0);
vec3 diff=uCol*uGlow*2.6*ndl/(1.0+d2*0.35)*alb;
vec3 r=reflect(rd,n); vec3 qq=uLight-p; float tc=max(dot(qq,r),0.0); float dd=length(qq-r*tc);
float sharp=mix(40.0,2.5,rough)+pud*900.0;
vec3 gloss=uCol*uGlow*(0.9*(1.0-rough*0.75)+pud*1.6)/(1.0+dd*dd*sharp)*lit*(1.0-seam);
diff*=1.0-0.85*pud;
col=(diff+gloss+uCol*0.6*uAmb*1.2*alb*(1.0-0.8*pud)+dropCaustic(p,px)*alb)*fade;
} else {
vec3 diff=uCol*uGlow*3.0*max(l.y,0.0)/(1.0+d2*0.35);
vec3 r=reflect(rd,vec3(0.0,1.0,0.0)); vec3 qq=uLight-p; float tc=max(dot(qq,r),0.0); float dd=length(qq-r*tc);
vec3 gloss=uCol*uGlow*0.8/(1.0+dd*dd*10.0)*lit;
vec2 g=abs(fract(p.xz*2.0+0.5)-0.5)*0.5;
float line=(1.0-smoothstep(px*0.5,px*1.6,min(g.x,g.y)))*(1.0-smoothstep(0.012,0.04,px));
col=(diff*(0.25+uGrid*line*3.0)+gloss+uCol*0.6*0.05*uGrid*line)*fade;
}
}
float hl=length(cross(uLight-uRo,rd));
float tHaze=min(tMax,mix(20.0,tMax,uOrbW));
col+=uCol*uGlow*uFog*0.03*inscatter(uRo,rd,tHaze)*(hl*hl/(hl*hl+0.0015))+lampSeen(uRo,rd,tMax)+laserGlow(uRo,rd,tMax);
col+=coreFog(uRo,rd,tMax);
if(uGlowMode>0.5&&uHorizon>0.5&&uOrbW>0.001&&rd.y>-0.03){
vec3 hd=normalize(vec3(uDropC.x-uRo.x,0.0,uDropC.z-uRo.z)); vec3 hr=normalize(vec3(rd.x,0.0,rd.z));
float az=acos(clamp(dot(hr,hd),-1.0,1.0)), el=max(rd.y,0.0);
float side=exp(-az*az*10.0), up=exp(-el/(0.02+0.09*side));
col+=lampTint(0.35)*uOrbW*side*(up*0.22+exp(-el*90.0)*0.12)*(0.75+0.25*uPulse)*(1.0+uFlash*5.0)*smoothstep(-0.03,0.003,rd.y); }
if(uOrbW>0.001&&uLampC[0].w>0.001){ vec2 hu=gl_FragCoord.xy/uRes, o=3.0/uRes;
vec3 hz=(texture2D(uHaze,hu+o).rgb+texture2D(uHaze,hu-o).rgb+texture2D(uHaze,hu+vec2(o.x,-o.y)).rgb+texture2D(uHaze,hu-vec2(o.x,-o.y)).rgb)*0.25; col+=hz*hz*2.0; }
gl_FragColor=vec4(finish(col,gl_FragCoord.xy),1.0);
}`,"vs-blob":`precision highp float;
attribute vec2 aCorner; uniform mat4 uVP; uniform vec3 uRight,uUp,uFwd; uniform vec4 uCore; uniform float uBound;
void main(){
vec3 c=uCore.xyz-uFwd*uCore.w*0.8;
gl_Position=uVP*vec4(c+(uRight*aCorner.x+uUp*aCorner.y)*uBound*1.3,1.0);
}`,"fs-blob":`uniform vec2 uRes; uniform float uTanHalf,uFloorY; uniform vec3 uRight,uUp,uFwd;
uniform vec4 uCore; uniform vec4 uDrops[32]; uniform float uND,uFuse,uEnergy,uBound,uMirrorK,uWaveAmp,uLiq;
vec3 innerView(vec3 p,vec3 d,float tl,float R){
vec3 o=(p-uCore.xyz)/R; float tc=clamp(-dot(o,d),0.0,tl/R); vec3 cp=o+d*tc; float dc=length(cp);
float fl=0.85+0.15*sin(uT*7.0+atan(cp.y,cp.x)*3.0+cp.z*9.0)*sin(uT*4.3-cp.y*11.0);
float e=0.3+0.7*uPulse;
if(uGlowMode>0.5){
float s0=-tc, s1=tl/R-tc, dk=1.0+10.0*dc*dc, kk=sqrt(10.0/dk);
float vol=(atan(s1*kk)-atan(s0*kk))/sqrt(10.0*dk);
return lampTint(0.95)*e*(4.0/(1.0+dc*dc*500.0))+lampTint(0.55)*e*fl*(0.9/(1.0+dc*dc*40.0)+vol*0.3); }
return lampTint(0.95)*e*(5.0/(1.0+dc*dc*700.0))+lampTint(0.7)*e*fl*(1.3/(1.0+dc*dc*60.0)+0.25/(1.0+dc*dc*6.0))
+laserGlow(p,d,tl)*0.8; }
uniform float uForm,uCrumple; uniform vec3 uCurDir; uniform float uReveal,uMilk,uFade;
float geoNet(vec3 d){ const float a=0.809017, b=0.5, c=0.309017; float m=min(min(abs(d.x),abs(d.y)),abs(d.z));
m=min(m,min(abs(dot(d,vec3(a,b,c))),abs(dot(d,vec3(-a,b,c))))); m=min(m,min(abs(dot(d,vec3(a,-b,c))),abs(dot(d,vec3(a,b,-c)))));
m=min(m,min(abs(dot(d,vec3(c,a,b))),abs(dot(d,vec3(-c,a,b))))); m=min(m,min(abs(dot(d,vec3(c,-a,b))),abs(dot(d,vec3(c,a,-b)))));
m=min(m,min(abs(dot(d,vec3(b,c,a))),abs(dot(d,vec3(-b,c,a))))); m=min(m,min(abs(dot(d,vec3(b,-c,a))),abs(dot(d,vec3(b,c,-a)))));
return m; }
float liquidForm(vec3 n){ float t=uT*0.35;
return sin(dot(n,vec3(0.6,0.7,0.38))*2.6+t)*0.5+sin(dot(n,vec3(-0.8,0.2,0.56))*3.1-t*1.3)*0.35+sin(dot(n,vec3(0.1,-0.9,0.4))*2.2+t*0.8)*0.4; }
float smin(float a,float b,float k){ float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0); return mix(b,a,h)-k*h*(1.0-h); }
float map(vec3 p){
vec3 q=p-uCore.xyz; float rq=length(q);
float amp=uWaveAmp*uCrumple*uCore.w*uLiq, fa=uForm*uCore.w*uLiq, base=rq-uCore.w;
float d=uCore.w>0.001?(base>amp*3.0+fa*1.3+0.02?base-amp*2.5-fa*1.3:base-liquidDispLo(q/max(rq,1e-4))*amp-liquidForm(q/max(rq,1e-4))*fa):1e3;
for(int i=0;i<32;i++){ if(float(i)>=uND) break; vec4 s=uDrops[i]; d=smin(d,length(p-s.xyz)-s.w,uFuse); }
return d;
}
vec3 hot0(float k){ return mix(uCol,tw(vec3(1.0,0.9,0.75)),0.4)*k*0.9; }
void main(){
vec2 ndc=gl_FragCoord.xy/uRes*2.0-1.0;
vec3 rd=normalize(uRight*ndc.x*uTanHalf*uRes.x/uRes.y+uUp*ndc.y*uTanHalf+uFwd);
vec3 oc=uRo-uCore.xyz; float b=dot(oc,rd); float c=dot(oc,oc)-uBound*uBound; float h=b*b-c;
if(h<0.0) discard;
float t=max(-b-sqrt(h),0.0), tE=-b+sqrt(h); bool hit=false;
for(int i=0;i<64;i++){ float d=map(uRo+rd*t); if(d<0.001*t){hit=true;break;} t+=d*0.8; if(t>tE) break; }
if(!hit) discard;
vec3 p=uRo+rd*t; vec3 n;
if(uND<0.5){
vec3 n0=normalize(p-uCore.xyz), ta=normalize(cross(n0,vec3(0.0,1.0,0.0001))), tb=cross(n0,ta); const float eg=0.01;
float a=uWaveAmp*uCrumple*uLiq, f=uForm/max(uWaveAmp*uCrumple,1e-4); vec3 na=normalize(n0+ta*eg), nb=normalize(n0+tb*eg);
float h0=liquidDisp(n0)+liquidForm(n0)*f, hx=liquidDisp(na)+liquidForm(na)*f, hy=liquidDisp(nb)+liquidForm(nb)*f;
n=normalize(n0-(ta*(hx-h0)+tb*(hy-h0))/eg*a);
} else {
const vec2 e=vec2(0.0015,-0.0015);
n=normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
}
float ndv=clamp(dot(n,-rd),0.0,1.0);
float F=clamp((0.04+0.96*pow(1.0-ndv,5.0))*(0.4+uSheen*2.0),0.0,1.0);
vec3 r=reflect(rd,n); vec3 col=F*(envDir(r)+flyGlow(p,r));
vec3 lq=uLight-p; float ld=length(lq); vec3 l=lq/ld; float nh=clamp(dot(n,normalize(l-rd)),0.0,1.0);
col+=uCol*pow(nh,500.0)*uGlow*3.0/(1.0+ld*ld);
float R=max(uCore.w,0.05); vec3 q=p-uCore.xyz; vec3 d=refract(rd,n,1.0/uIor);
float bb=dot(q,d), cc=dot(q,q)-R*R; float t2=max(-bb+sqrt(max(bb*bb-cc,0.0)),0.02);
vec3 ex=p+d*t2; vec3 n2=normalize(uCore.xyz-ex); vec3 r2=refract(d,n2,uIor); if(dot(r2,r2)<0.5) r2=reflect(d,n2);
vec3 em=envDir(r2)+flyGlow(ex,r2)+flySoft(ex,r2); float g=inscatter(p,d,t2)*uFog*0.25*uGlow;
vec3 glass=col+(1.0-F)*(em+uCol*g);
float wrap=0.5+0.5*dot(n,l); glass+=uCol*uGlow*uSoft*0.35*(0.25+0.75*wrap*wrap)/(1.0+ld*ld*1.5)*(1.0-F);
float Fl=0.03+0.97*pow(1.0-ndv,5.0);
vec3 hz=uCol*uGlow*uFog*0.03*inscatter(p,r,12.0);
vec3 refl=(hz+envDir(r)+flyGlow(p,r)+lampSeen(p,r,40.0));
vec3 dl=refract(rd,n,1.0/1.33); vec3 ql=p-uCore.xyz;
float bl=dot(ql,dl), cl=dot(ql,ql)-R*R; float tl=max(-bl+sqrt(max(bl*bl-cl,0.0)),0.02);
vec3 xl=p+dl*tl; vec3 nl=normalize(uCore.xyz-xl); vec3 rl=refract(dl,nl,1.33); if(dot(rl,rl)<0.5) rl=reflect(dl,nl);
vec3 behind=envDir(rl)+uCol*0.003;
if(rl.y<-0.01){ if(uMirrorK<0.5){ vec3 fp=xl+rl*((uFloorY-xl.y)/rl.y); behind+=dropCaustic(fp,0.01); } }
else behind+=lampSeen(xl,rl,40.0)*0.6;
vec3 ab=exp(-(tl/R)*(vec3(1.0)-uCol)*0.7);
vec3 xm=p+dl*tl*0.5; float sc=0.0;
for(int i=0;i<4;i++) sc+=uLampC[i].w*lampBeam0(xm,uLampC[i],uLampA[i],uLampB[i],uLampN[i]);
vec3 inner=lampTint(0.25)*sc*(tl/R)*0.025;
for(int k=1;k<4;k++){ vec3 xk=p+dl*tl*(float(k)*0.25); float fk=smoothstep(0.6,-1.0,(xk.y-uCore.y)/R);
inner+=dropCaustic(vec3(xk.x,uFloorY,xk.z),0.01)*fk*fk*(tl/R)*0.06*min(sc,1.5); }
vec3 iv;
for(int k=0;k<3;k++){ vec3 dk=refract(rd,n,1.0/(1.33+(float(k)-1.0)*0.06)); vec3 v=innerView(p,dk,tl,R);
if(k==0) iv.r=v.r; else if(k==1) iv.g=v.g; else iv.b=v.b; }
inner+=iv;
vec3 liquid=refl*Fl+(1.0-Fl)*(behind*ab*1.3+inner*mix(ab,vec3(1.0),0.5))+uCol*pow(nh,700.0)*uGlow*4.0/(1.0+ld*ld)
+laserGlow(uRo,rd,length(p-uRo));
if(uGlowMode>0.5){
float e=0.3+0.7*uPulse, rim=1.0-ndv;
float top=smoothstep(0.91,0.97,r.y);
float key=smoothstep(0.95,0.985,dot(r,normalize(-uRight*0.6+uUp*0.7-uFwd*0.4)));
vec3 hot=mix(uCol,tw(vec3(1.0,0.93,0.82)),0.65);
vec3 under=uCol*smoothstep(0.0,-0.8,n.y)*pow(rim,2.5)*1.6*e;
vec3 fil=filamentsAt(normalize(xl-uCore.xyz))*0.15;
liquid=hot*(top*2.2+key*1.4)*Fl*3.0+uCol*refl*0.08*(0.2+pow(rim,2.0))+behind*ab*0.04+inner*1.1*mix(ab,vec3(1.0),0.5)+under*0.6
+mix(uCol,tw(vec3(1.0,0.9,0.75)),0.5)*fil*e*(1.0-Fl)+uCol*pow(rim,5.0)*0.1;
}
glass=mix(glass,liquid,uLiq);
col=glass;
col+=mix(uCol,tw(vec3(1.0,0.93,0.82)),0.6)*uFlash*(2.5+3.0*pow(ndv,2.0));
if(uSolid>0.001){
vec3 n0=normalize(p-uCore.xyz); float ndv0=clamp(dot(n0,-rd),0.0,1.0), F0=0.04+0.96*pow(1.0-ndv0,5.0);
vec3 r0=reflect(rd,n0);
vec3 shell=vec3(0.03,0.026,0.023)*(0.3+0.7*smoothstep(-0.6,1.0,n0.y))+uCol*0.25*(0.25+0.75*F0)*exp(-abs(r0.y)*9.0)*smoothstep(-0.2,0.4,dot(r0,normalize(uCore.xyz-uRo)))
+uCol*0.12*smoothstep(0.0,-0.9,n0.y)*pow(1.0-ndv0,2.0)*(0.7+0.3*uPulse)+vec3(0.02)*F0;
vec3 oc2=uRo-uCore.xyz; float b2=dot(oc2,uCurDir); vec3 cp=oc2-uCurDir*b2; float cl=length(cp);
vec3 hn=cl<R?normalize(oc2+uCurDir*(-b2-sqrt(R*R-cl*cl))):cp/max(cl,1e-4);
float near=smoothstep(R*1.5,R*0.9,cl);
float ang=dot(n0,hn), rev=smoothstep(0.72,0.93,ang)*uReveal*near, seam=exp(-pow((ang-0.8)/0.035,2.0))*uReveal*near;
vec3 inside=vec3(0.0);
if(rev>0.001){
float e=0.45+0.55*uPulse; vec3 hot=mix(uCol,tw(vec3(1.0,0.92,0.8)),0.55);
vec3 o=(p-uCore.xyz)/R; float bf=dot(o,rd), hf=bf*bf-dot(o,o)+0.64;
if(hf>0.0){ float sq=sqrt(hf); vec3 q1=normalize(o+rd*(-bf-sq)), q2=normalize(o+rd*(-bf+sq));
float l1=exp(-pow(geoNet(q1)/0.012,2.0)), l2=exp(-pow(geoNet(q2)/0.012,2.0));
inside+=hot*(l1*1.1+l2*0.45)*e; }
float tl0=-2.0*dot(o,rd)*R; vec3 far=normalize(o+rd*(tl0/R));
inside+=mix(uCol,tw(vec3(1.0,0.9,0.75)),0.5)*filamentsAt(far)*0.08*e+innerView(p,rd,tl0,R)*0.9;
inside+=uCol*0.02;
}
vec3 solid=mix(shell,inside,rev)+hot0(seam);
col=mix(col,solid,uSolid);
}
col+=coreFog(uRo,rd,t);
col+=mix(uCol,vec3(1.0),0.4)*uMilk*(0.04+0.1*ndv+0.38*pow(1.0-ndv,2.0));
if(uMirrorK>0.0){ float k=exp(-(uFloorY-p.y)*0.12)*exp(-t*0.05)*uFade; gl_FragColor=vec4(finish(col,gl_FragCoord.xy)*k,k); return; }
gl_FragColor=vec4(finish(col,gl_FragCoord.xy)*uFade,1.0);
}`,"vs-hopf":`precision highp float;
attribute float aV;
uniform mat4 uVP; uniform vec4 uSp[72], uSs[72], uFp[80]; uniform float uScale,uMirror,uFloorY,uBt,uUnf,uBp,uSpd,uTail,uRibK;
varying vec3 vP, vN, vG; varying float vK, vI, vU, vBeat, vW, vBr; varying vec2 vB2;
const float PI=3.1415927, NF=40.0, FSUB=3.0, NSEG=72.0, RIB=8.0, RS=16.0, RSD=6.0, SUB=8.0, QS=RIB*RS*(RSD+1.0)+32.0*SUB, MA=120.0, MU=16.0;
vec3 pt(float i){ return uSp[int(clamp(i,0.0,NSEG-1.0)+0.5)].xyz; }
vec3 sp(float i){ float i0=floor(i), f=i-i0; vec3 a=pt(i0-1.0), b=pt(i0), c=pt(i0+1.0), d=pt(i0+2.0);
return b+0.5*f*(c-a+f*(2.0*a-5.0*b+4.0*c-d+f*(3.0*(b-c)+d-a))); }
vec3 fq(float i){ return uFp[int(clamp(i,0.0,2.0*NF-1.0)+0.5)].xyz; }
vec3 fp(float i,float lo){ float i0=floor(i), f=i-i0; vec3 a=fq(lo+max(i0-1.0,0.0)), b=fq(lo+i0), c=fq(lo+min(i0+1.0,NF-1.0)), d=fq(lo+min(i0+2.0,NF-1.0));
return b+0.5*f*(c-a+f*(2.0*a-5.0*b+4.0*c-d+f*(3.0*(b-c)+d-a))); }
vec3 ss(float i){ float i0=floor(i), f=i-i0; return mix(uSs[int(clamp(i0,0.0,NSEG-1.0)+0.5)].xyz,uSs[int(clamp(i0+1.0,0.0,NSEG-1.0)+0.5)].xyz,f); }
float gBeat, gBr, gLen;
float tailK(float x){ return 1.0-smoothstep(0.6,1.0,x); }
float tipK(float x){ return 1.0-smoothstep(0.8,1.0,x); }
float envR(float j){ float x=j/NSEG; return uScale*(0.03+0.08*exp(-((x-0.2)/0.24)*((x-0.2)/0.24))+0.02*(1.0-x))*sqrt(max(1.0-pow(max(1.0-j/2.2,0.0),2.0),0.0))*tailK(x); }
vec3 headP(vec3 c,vec3 T,vec3 S,vec3 U,float th,float a){
float st=sin(th), R=uScale;
float lobes=1.0+0.32*pow(abs(cos(a)),3.0)*smoothstep(0.2,1.2,th)*smoothstep(PI,1.6,th);
float ridge=1.0+0.045*cos(6.0*a)*st*smoothstep(0.0,0.8,th);
float waist=1.0-0.35*smoothstep(1.9,PI,th);
float len=R*(0.2+0.04*cos(th));
vec3 rad=(cos(a)*S*0.16+sin(a)*U*0.085)*R*st*lobes*ridge*waist;
return c+T*(len*cos(th)+R*0.05)+rad;
}
float prof(float x){ return smoothstep(0.0,0.04,x+0.01)*mix(1.0,0.12,pow(smoothstep(0.12,1.0,x),1.15)); }
vec3 rib(float si,float a,float u,float beatK,out vec3 along,out vec3 T,out vec3 D){
float x=si/NSEG, R=uScale, taper=max(prof(x),uTail);
vec3 c=sp(si), S=normalize(ss(si)); T=normalize(sp(max(si-0.25,0.0))-sp(si+0.25)); vec3 U=normalize(cross(S,T));
float hd=smoothstep(0.46,0.3,x), leaf=pow(max(sin(PI*clamp((x+0.02)/0.48,0.0,1.0)),0.0),0.6);
float lat=pow(abs(cos(a)),2.0), side=pow(abs(cos(a)),6.0);
float open=smoothstep(0.0,1.0,uSp[int(si+0.5)].w);
float br=sin(uBp*1.1-x*9.0)*(0.25+0.75*uSpd); gBr=br;
float len=R*mix((0.1+0.32*lat)*taper*uRibK,0.06+0.8*side*leaf,hd)*(0.3+0.7*open)*(1.0+0.12*br)*smoothstep(1.2,3.5,si)*tipK(x); gLen=clamp(len/(R*0.12),0.0,1.0);
float beat=sin(uBp*2.6-si*0.42+(cos(a)>0.0?0.0:PI*0.5))*beatK; gBeat=beat;
float th=1.3+0.75*u*u+0.3*beat+hd*0.3*u*u*u;
th+=0.3*br;
th=mix(PI*0.93,th,open);
D=normalize(cos(a)*S+sin(a)*U*0.42); along=D*sin(th)+T*cos(th);
return c+normalize(cos(a)*S+sin(a)*U*0.42)*length(cos(a)*S+sin(a)*U*0.5)*envR(si)*0.92+along*len*u;
}
void main(){
float qd=floor((aV+0.5)/6.0), k=aV-qd*6.0, R=uScale;
float eu=(k==1.0||k==4.0||k==5.0)?1.0:0.0, ev=(k==2.0||k==3.0||k==5.0)?1.0:0.0;
vec3 P, n, along, T, D; float x; vW=0.0; vBr=0.0; vB2=vec2(0.0);
if(qd<NSEG*QS){
float si=floor((qd+0.5)/QS), r=qd-si*QS; x=si/NSEG;
float taper=prof(x);
if(r<RIB*RS*(RSD+1.0)){ taper=max(taper,uTail);
float RQ=RS*(RSD+1.0), rb=floor((r+0.5)/RQ), rq=r-rb*RQ, sg=floor((rq+0.5)/(RSD+1.0)), sd=rq-sg*(RSD+1.0), u=(sg+eu)/RS;
float a=(rb+0.5)/RIB*2.0*PI+mod(si,2.0)*PI/RIB;
P=rib(si,a,u,1.0,along,T,D);
vec3 ta=normalize(along), W0=normalize(cross(T,D)), B0=normalize(cross(ta,W0));
vU=u; vG=ta; vBeat=gBeat; vW=0.0; vBr=gBr;
if(sd<RSD){
float ph=(sd+ev)/RSD*2.0*PI; vec3 Dr=cos(ph)*W0+sin(ph)*B0;
P+=Dr*R*0.013*pow(1.0-u,0.75)*(0.6+0.4*taper)*mix(0.3,1.0,gLen)*smoothstep(0.0,0.06,u+0.02); n=Dr; vK=0.0;
} else {
float wd=R*0.06*pow(max(sin(PI*u),0.0),0.9)*(1.0-0.45*u)*(0.5+0.5*taper)*gLen;
vW=ev*2.0-1.0; P+=W0*vW*wd; n=B0; vK=4.0;
}
} else {
float f=r-RIB*RS*(RSD+1.0), st=floor((f+0.5)/32.0); f-=st*32.0;
float ly=f<24.0?0.0:3.0, sides=ly<2.5?24.0:8.0; f-=ly<2.5?0.0:24.0;
float a=(f+ev)/sides*2.0*PI, j=si+(st+eu)/SUB;
vec3 c=sp(j), Tj=normalize(sp(max(j-0.25,0.0))-sp(j+0.25)), S=normalize(ss(j)), U=normalize(cross(S,Tj));
float tp=prof(j/NSEG)*(0.6+0.4*cos(fract(j)*PI*2.0));
float xj=j/NSEG, env=envR(j);
vec3 Dj=cos(a)*S+sin(a)*U;
if(ly<2.5){
float lr=ly<0.5?1.0:ly<1.5?0.62:0.3*(0.72+0.28*cos(fract(j)*PI*2.0));
P=c+(cos(a)*S+sin(a)*U*0.5)*env*lr; Dj=normalize(cos(a)*S+sin(a)*U/0.5); vK=1.0; vW=ly;
} else { P=c+Dj*R*0.009*tp*tailK(xj); vK=2.0; }
n=Dj; vU=0.0; vG=Tj; vBeat=0.0; vB2=vec2(j*0.32,a/6.2832*6.0);
}
} else {
float q=qd-NSEG*QS; x=0.0;
if(q<MA*MU){
float ia=floor((q+0.5)/MU), iu=q-ia*MU, a=(ia+eu)/MA*2.0*PI, th=(iu+ev)/MU*PI;
vec3 c=sp(1.5), T0=normalize(sp(0.0)-sp(3.0)), S=normalize(ss(1.0)), U=normalize(cross(S,T0));
P=c; vec3 Pt=c, Pa=c;
n=normalize(cross(Pt-P,Pa-P)+1e-7); if(dot(n,P-c)<0.0) n=-n; vK=3.0; vU=iu/MU; vG=T0; vBeat=0.0;
} else {
float f=q-MA*MU, per=(NF-1.0)*FSUB*4.0, ai=floor((f+0.5)/per); f-=ai*per;
float li=floor((f+0.5)/(4.0*FSUB)), r2=f-li*4.0*FSUB, st=floor((r2+0.5)/4.0), sd=r2-st*4.0;
float j=li+(st+eu)/FSUB, a=(sd+ev)/4.0*2.0*PI, lo=ai*NF;
vec3 c=fp(j,lo), Tf=normalize(fp(j+0.3,lo)-fp(max(j-0.3,0.0),lo)), W0=normalize(cross(Tf,vec3(0.3,1.0,0.2))), B0=cross(Tf,W0);
c+=W0*R*0.05*sin(uBp*2.2-j*0.3)*smoothstep(0.0,NF*0.5,j);
vec3 Dr=cos(a)*W0+sin(a)*B0; P=c+Dr*R*0.0045*(1.0-0.8*j/NF); n=Dr; vK=0.0; vU=0.4+0.6*j/NF;
vG=Tf; vBeat=0.0; x=0.0;
}
}
if(uMirror>0.5){ P.y=2.0*uFloorY-P.y; n.y=-n.y; }
vP=P; vN=n; vI=x;
gl_Position=uVP*vec4(P,1.0);
}`,"fs-hopf":`uniform float uMirror,uUnf,uFloorY,uBt,uScale,uNearK; uniform vec3 uRight,uUp,uFwd; varying vec3 vP, vN, vG; varying float vK, vI, vU, vBeat, vW, vBr; varying vec2 vB2; uniform vec4 uHeadC;
vec3 sphereGlass(vec3 p,vec3 n){
vec3 vC=uHeadC.xyz; float R=max(uHeadC.w,length(p-vC)*1.001); vec3 rd=normalize(p-uRo); if(dot(n,rd)>0.0) n=-n;
float ndv=clamp(dot(n,-rd),0.0,1.0);
float F=clamp((0.04+0.96*pow(1.0-ndv,5.0))*(0.4+uSheen*2.0),0.0,1.0);
vec3 col=F*(envDir(reflect(rd,n))+flyGlow(p,reflect(rd,n)));
vec3 lq=uLight-p; float ld=length(lq); vec3 l=lq/ld; vec3 hv=normalize(l-rd); float nh=clamp(dot(n,hv),0.0,1.0);
col+=uCol*pow(nh,500.0)*uGlow*3.0/(1.0+ld*ld);
vec3 tr=vec3(0.0);
for(int i=0;i<3;i++){
float ior=uIor+uDisp*(float(i)-1.0)*0.5;
vec3 d=refract(rd,n,1.0/ior); vec3 q=p-vC; float inner=0.0; vec3 e=vec3(0.0);
for(int k=0;k<3;k++){
float b=dot(q,d), c=dot(q,q)-R*R, t2=-b+sqrt(max(b*b-c,0.0)); vec3 n2=-(q+d*t2)/R;
inner+=inscatter(q+vC,d,t2); q+=d*t2;
vec3 r2=refract(d,n2,ior);
if(dot(r2,r2)>0.5){ e=envDir(r2)+flyGlow(q+vC,r2)+flySoft(q+vC,r2); break; }
d=reflect(d,n2);
}
float g=inner*uFog*0.25*uGlow;
if(i==0) tr.r=e.r+uCol.r*g; else if(i==1) tr.g=e.g+uCol.g*g; else tr.b=e.b+uCol.b*g;
}
col+=(1.0-F)*tr;
float wrap=0.5+0.5*dot(n,l);
col+=uCol*uGlow*uSoft*0.35*(0.25+0.75*wrap*wrap)/(1.0+ld*ld*1.5)*(1.0-F);
return col;
}
float caustic(vec2 p,float t){
vec2 q=p*6.2832; vec2 i=q; float c=1.0, inten=0.005;
for(int n=0;n<4;n++){ float tt=t*(1.0-3.5/float(n+1)); i=q+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
c+=1.0/length(vec2(q.x/(sin(i.x+tt)/inten),q.y/(cos(i.y+tt)/inten))); }
c/=4.0; c=clamp(1.17-pow(c,1.4),0.0,1.0); return pow(c,5.0)*1.6; }
vec2 h22(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float cells(vec2 p,float t){
vec2 i=floor(p), f=fract(p); float d1=8.0, d2=8.0;
for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)), c=i+g; c.y=mod(c.y,6.0); vec2 o=h22(c);
vec2 r=g+o-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; }
return 1.0-smoothstep(0.0,0.09,sqrt(d2)-sqrt(d1)); }
vec3 spectrum(float h){ return clamp(abs(fract(h+vec3(0.0,0.667,0.333))*6.0-3.0)-1.0,0.0,1.0); }
vec3 jelly(vec3 n,vec3 v,vec3 l,float ndv,float near,float scat,vec3 milk){
vec3 rd=-v, nn=dot(n,v)<0.0?-n:n; float F=0.04+0.96*pow(1.0-ndv,5.0);
vec3 rr=reflect(rd,nn), col=F*(envDir(rr)+flyGlow(vP,rr))*0.8;
vec3 tr; for(int i=0;i<3;i++){ float ior=uIor+uDisp*(float(i)-1.0)*1.0; vec3 d=refract(rd,nn,1.0/ior);
vec3 e=flyGlow(vP,d)*0.25+flySoft(vP,d)*1.5; if(i==0) tr.r=e.r; else if(i==1) tr.g=e.g; else tr.b=e.b; }
col+=(1.0-F)*tr*0.45;
float depth=pow(ndv,1.8);
col+=milk*(0.004+0.075*depth)+milk*scat*(0.05+0.3*depth);
vec3 pearl=mix(vec3(1.0),spectrum(ndv*1.4+0.15),0.35);
col+=pearl*pow(1.0-ndv,2.5)*(0.025+near*0.2);
return col;
}
void main(){
vec3 n=normalize(vN), v=normalize(uRo-vP); float ndv=abs(dot(n,v)), fr=pow(1.0-ndv,3.0);
vec3 lq=uLight-vP; float lr=length(lq), ld=lr/uScale; vec3 l=lq/max(lr,1e-4);
float near=uNearK*uGlow/(1.0+ld*ld*1.2), back=pow(max(dot(-v,l),0.0),3.0);
float scat=near*(0.35+1.2*back);
vec3 milk=vec3(0.78,0.88,1.0);
vec3 col;
if(vK>3.5&&vK<4.5){
float w=abs(vW), body=pow(1.0-w,2.5)*0.035, lip=0.0;
vec3 lum=vec3(0.3,0.72,1.0);
col=lum*(body+lip)*(0.55+0.45*vBr+0.25*vBeat)*(0.7+0.3*vU)+milk*(body+lip)*scat*1.2;
} else if(vK<0.5){
vec3 rd=-v, nn=dot(n,v)<0.0?-n:n; float F=clamp((0.04+0.96*pow(1.0-ndv,5.0))*(0.4+uSheen*2.0),0.0,1.0);
vec3 rr=reflect(rd,nn); col=F*(envDir(rr)+flyGlow(vP,rr));
vec3 tr; for(int i=0;i<3;i++){ float ior=uIor+uDisp*(float(i)-1.0)*1.2; vec3 d=refract(rd,nn,1.0/ior); d=normalize(d-nn*dot(d,nn)*0.6);
vec3 e=flyGlow(vP,d)*0.35+flySoft(vP,d); if(i==0) tr.r=e.r; else if(i==1) tr.g=e.g; else tr.b=e.b; }
col+=(1.0-F)*tr*(0.4+0.6*vU);
float wrap=0.5+0.5*dot(nn,l); col+=uCol*uGlow*uSoft*0.25*wrap*wrap/(1.0+ld*ld*1.5)*(1.0-F)+vec3(0.3,0.72,1.0)*0.01;
vec3 h=normalize(l+v); float th2=dot(normalize(vG),h); vec3 sk;
for(int i=0;i<3;i++){ float tt=th2+(float(i)-1.0)*0.06, sa=sqrt(max(1.0-tt*tt,0.0)); float e=pow(sa,180.0)*1.6+pow(sa,14.0)*0.09; if(i==0) sk.r=e; else if(i==1) sk.g=e; else sk.b=e; }
col+=mix(vec3(1.0),uCol,0.2)*sk*near*(0.5+0.5*vU);
} else if(vK<1.5){
col=jelly(n,v,l,ndv,near,scat,milk)*0.6;
vec3 h=normalize(l+v); float th2=dot(normalize(vG),h); vec3 sk;
for(int i=0;i<3;i++){ float tt=th2+(float(i)-1.0)*0.05, sa=sqrt(max(1.0-tt*tt,0.0)); float e=pow(sa,260.0)*1.2+pow(sa,20.0)*0.05; if(i==0) sk.r=e; else if(i==1) sk.g=e; else sk.b=e; }
col+=sk*near*pow(1.0-ndv,0.5);
float cw=cells(vB2,uBt*0.25);
vec3 wall=mix(milk,spectrum(ndv*1.2+vB2.x*0.15),0.18);
col+=wall*cw*(0.012+0.05*pow(ndv,0.7)+near*0.45*(0.4+0.6*ndv));
} else if(vK<2.5){
float pulse=pow(0.5+0.5*sin(uBt*3.0+vI*28.0),6.0);
col=uCol*(0.08+0.9*pulse)*(1.0-vI*0.6)*(1.0+near);
} else if(vK>4.5){
col=mix(vec3(0.3,0.72,1.0),vec3(1.0),0.5)*(0.25+0.35*fr)*(1.0-0.7*vU)*(1.0+near*1.5);
} else {
col=sphereGlass(vP,n)*0.45+milk*(0.006+0.06*pow(1.0-ndv,2.5))+milk*(0.06+scat*0.25)*pow(ndv,1.8);
}
float fd=dot(vP-uDropC.xyz,uFwd)/uScale; col*=exp(-max(fd,0.0)*0.28);
{ vec3 h=normalize(l+v); float nh=abs(dot(n,h)); col+=mix(uCol,vec3(1.0),0.6)*(pow(nh,400.0)*3.0+pow(nh,40.0)*0.12)*near*(vK>1.5&&vK<2.5?0.0:1.0); }
col*=1.0-vI*0.4;
if(uDropC.w>0.004){ vec3 dc=uDropC.xyz; if(uMirror>0.5) dc.y=2.0*uFloorY-dc.y; col*=smoothstep(0.84,1.0,length(vP-dc)/uDropC.w); }
if(uMirror>0.5) col*=0.28*exp(-(uFloorY-vP.y)*0.6);
gl_FragColor=vec4(finish(col,gl_FragCoord.xy),1.0);
}`,"fs-reflc":`varying vec2 vUv; uniform sampler2D uSharp,uBlur; uniform vec2 uRes; uniform float uTanHalf,uFloorY,uRefl,uFloorType; uniform vec3 uRight,uUp,uFwd;
void main(){
vec3 rd=normalize(uRight*vUv.x*uTanHalf*uRes.x/uRes.y+uUp*vUv.y*uTanHalf+uFwd);
if(rd.y>=-1e-4){ gl_FragColor=vec4(0.0); return; }
float t=(uFloorY-uRo.y)/rd.y; vec3 p=uRo+rd*t; float px=t*uTanHalf*2.0/uRes.y;
vec2 uv=vUv*0.5+0.5;
if(uFloorType<0.5){
vec3 n=uWaterK>0.001?waterN(p.xz,px):vec3(0.0,1.0,0.0); float cv=clamp(dot(-rd,n),0.0,1.0), F=0.02+0.98*pow(1.0-cv,5.0);
vec2 uv2=uv+n.xz*0.35/(1.0+t*0.15);
float amt=uWMirror*clamp(F*1.25+0.04,0.0,1.0);
vec3 rm=reflect(rd,n); vec3 qq=uLight-p; float tc=max(dot(qq,rm),0.0); float dd=length(qq-rm*tc);
float lit=step(0.0,uLight.y-uFloorY), fade=exp(-t*0.06);
vec3 glint=uCol*uGlow*(2.5/(1.0+dd*dd*1500.0)+0.35/(1.0+dd*dd*12.0))*lit*clamp(F*1.6+0.08,0.0,1.0);
vec3 haze=(uCol*uGlow*uFog*0.03*inscatter(p,rm,20.0)+envDir(rm))*clamp(F*1.1+0.01,0.0,1.0);
vec3 sheen=(uCol*uFog*0.025+uCol*0.011)*pow(1.0-cv,10.0)*exp(-t*0.012);
float far=exp(-t*0.22)*smoothstep(0.0,0.07,-rd.y);
vec3 add=2.0-exp(-((glint+haze)*fade*uWMirror*far*uWaterK+dropCaustic(p,px)*0.5*fade)*uExp)-exp(-sheen*uWMirror*smoothstep(0.0,0.05,-rd.y)*0.6*uWaterK*uExp);
add+=dith(gl_FragCoord.xy)*min(add*255.0,1.0);
vec4 r=texture2D(uBlur,uv2)*amt*far*uWaterK;
gl_FragColor=vec4(r.rgb+add*(1.0-r.a),r.a);
} else {
gl_FragColor=texture2D(uBlur,uv)*uRefl;
}
}`,"fs-caus":`varying vec2 vUv;
float cells(vec3 n){ float t=uT*uWSpeed;
return (sin(dot(n,vec3(0.85,0.0,0.53))*16.0+t*1.3)+sin(dot(n,vec3(-0.53,0.85,0.0))*17.2-t*1.1)+sin(dot(n,vec3(0.0,-0.53,0.85))*14.8+t*1.6)
+sin(dot(n,vec3(-0.85,0.0,0.53))*18.2-t*1.4)+sin(dot(n,vec3(0.53,0.85,0.0))*15.8+t*0.9)+sin(dot(n,vec3(0.0,0.53,-0.85))*16.6-t*1.2))*0.045*uWaveK; }
float hf(vec3 v){ vec3 n=normalize(v); return liquidDisp(n)*0.45+cells(n); }
void main(){
float R=max(uDropC.w,0.05); vec2 d=vUv*R*3.2; float rr=length(d);
float pool=exp(-rr*rr/(R*R*3.5))*smoothstep(3.1*R,2.2*R,rr);
vec3 n0=normalize(vec3(d.x*0.45,-R*1.2,d.y*0.45));
vec3 ta=normalize(cross(n0,vec3(0.0,0.0,1.0))), tb=cross(n0,ta); const float e=0.012;
float h0=hf(n0), hp=hf(n0+ta*e), hm=hf(n0-ta*e), vp=hf(n0+tb*e), vm=hf(n0-tb*e);
float pp=hf(n0+ta*e+tb*e), pm=hf(n0+ta*e-tb*e), mp=hf(n0-ta*e+tb*e), mm=hf(n0-ta*e-tb*e);
float hxx=(hp+hm-2.0*h0)/(e*e), hyy=(vp+vm-2.0*h0)/(e*e), hxy=(pp-pm-mp+mm)/(4.0*e*e);
float a=0.075*(0.55+0.9*clamp(rr/(R*2.2),0.0,1.0));
float fz=0.55+0.6*(0.5+0.5*sin(d.x/R*1.6+uT*0.13)*sin(d.y/R*1.25-uT*0.09+1.0));
vec3 c;
for(int k=0;k<3;k++){ float ak=a*fz*(1.0+(float(k)-1.0)*0.09);
float det=(1.0+ak*hxx)*(1.0+ak*hyy)-ak*ak*hxy*hxy;
float v=clamp(1.0/max(abs(det),0.012)-1.0,0.0,40.0); v=v*v/(v+3.0);
if(k==0)c.r=v; else if(k==1)c.g=v; else c.b=v; }
float as=a*0.2, ds=(1.0+as*hxx)*(1.0+as*hyy)-as*as*hxy*hxy;
float sl=clamp(1.0/max(abs(ds),0.08)-0.9,0.0,6.0);
gl_FragColor=vec4(c*0.12*pool,clamp(sl*0.3*pool,0.0,1.0));
}`,"fs-fil":`varying vec2 vUv;
void main(){ float lo=(vUv.x-0.5)*6.2832, la=(vUv.y-0.5)*3.1416;
gl_FragColor=vec4(filaments(vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo)))*0.25,1.0); }`,"fs-haze":`varying vec2 vUv; uniform vec2 uRes; uniform float uTanHalf,uFloorY; uniform vec3 uRight,uUp,uFwd;
void main(){
vec3 rd=normalize(uRight*vUv.x*uTanHalf*uRes.x/uRes.y+uUp*vUv.y*uTanHalf+uFwd);
float tMax=rd.y<-1e-4?(uFloorY-uRo.y)/rd.y:20.0;
vec3 c=lampHaze(uRo,rd,tMax);
gl_FragColor=vec4(sqrt(clamp(c*0.5,0.0,1.0)),1.0);
}`,"vs-dust":`precision highp float;
attribute vec2 aCorner; attribute vec4 aSeed; uniform mat4 uVP; uniform vec3 uRight,uUp; uniform vec4 uDustC; uniform float uT;
uniform float uDustMode,uFocus; uniform vec3 uRo;
varying vec3 vC; varying vec2 vK; varying float vS,vCoc;
void main(){ vec3 s=aSeed.xyz;
if(uDustMode>1.5){
float u=pow(s.z*0.5+0.5,0.8), z=mix(5.0,-16.0,u), D=uRo.z-z;
vec3 o=vec3(s.x*D*0.75+0.15*sin(uT*0.09+aSeed.w*17.0), (fract(s.y*0.5+0.5-uT*0.004*(1.0+aSeed.w)+aSeed.w)*2.0-1.0)*D*0.5, z+0.15*cos(uT*0.07+aSeed.w*23.0));
vC=vec3(uDustC.x,uRo.y,0.0)+o; vK=aCorner; vS=aSeed.w;
vCoc=abs(length(vC-uRo)-uFocus)*0.008;
float sz=0.0045*(0.6+0.8*aSeed.w)+vCoc;
gl_Position=uVP*vec4(vC+(uRight*aCorner.x+uUp*aCorner.y)*sz,1.0); return; }
vCoc=0.0;
vec3 o=vec3(s.x*2.2+0.12*sin(uT*0.13+aSeed.w*17.0), fract(s.y*0.5+0.5+uT*0.006+aSeed.w)*6.0-2.0, s.z*2.2+0.12*cos(uT*0.11+aSeed.w*23.0));
vC=uDustC.xyz+o*uDustC.w; vK=aCorner; vS=aSeed.w;
gl_Position=uVP*vec4(vC+(uRight*aCorner.x+uUp*aCorner.y)*uDustC.w*0.01*(0.5+aSeed.w),1.0); }`,"fs-dust":`varying vec3 vC; varying vec2 vK; varying float vS,vCoc; uniform float uFloorY,uDustMode,uDustK,uBallR,uFocus;
void main(){ float d=dot(vK,vK); if(d>1.0||vC.y<uFloorY) discard;
vec3 rd=normalize(vC-uRo); float b=0.0;
if(uDustMode>1.5){
vec3 q=vC-uLight; float lit=1.0/(1.0+dot(q,q)*3.0);
float sz=0.0045*(0.6+0.8*vS), spread=sz/(sz+vCoc); spread*=spread;
float prof=mix(1.0-d,smoothstep(1.0,0.75,d)*(0.7+0.3*d),clamp(vCoc*150.0,0.0,1.0));
float twk=0.75+0.25*sin(uT*(0.8+vS*2.0)+vS*40.0);
float far=exp(-max(length(vC-uRo)-uFocus,0.0)*0.07);
gl_FragColor=vec4(mix(uCol,vec3(1.0),0.35)*uDustK*twk*prof*(0.18*far+uGlow*1.2*lit)*mix(1.0,spread,0.8),1.0); return; }
if(uDustMode>0.5){
float r=length(vC-uLight)/uBallR; if(r<1.08) discard;
float twk=0.6+0.4*sin(uT*(1.5+vS*3.0)+vS*40.0);
gl_FragColor=vec4(mix(uCol,vec3(1.0),0.5)*uDustK*twk*(1.0-d)*(1.0-d)*2.6/(1.0+r*r*0.35),1.0); return; }
for(int i=0;i<4;i++){ float f=max(-dot(rd,uLampN[i]),0.0); b+=uLampC[i].w*lampBeam(vC,uLampC[i],uLampA[i],uLampB[i],uLampN[i])*(0.3+2.0*f*f*f); }
float twk=0.6+0.4*sin(uT*(1.5+vS*3.0)+vS*40.0);
gl_FragColor=vec4(lampTint(0.5)*b*twk*(1.0-d)*(1.0-d)*1.2,1.0); }`,"fs-blur":`varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep;
void main(){
vec2 uv=vUv*0.5+0.5;
vec4 c=texture2D(uTex,uv)*0.2270270270;
c+=(texture2D(uTex,uv+uStep*1.3846153846)+texture2D(uTex,uv-uStep*1.3846153846))*0.3162162162;
c+=(texture2D(uTex,uv+uStep*3.2307692308)+texture2D(uTex,uv-uStep*3.2307692308))*0.0702702703;
gl_FragColor=c;
}`,"fs-copy":`varying vec2 vUv; uniform sampler2D uTex;
void main(){ gl_FragColor=texture2D(uTex,vUv*0.5+0.5); }`,"fs-post":`varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uRes;
uniform float uNoise,uGSize,uGFloor,uGChroma,uGFps,uLevels;
float h21(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float vnoise(vec2 p,float seed){
vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
float a=h21(i+seed), b=h21(i+vec2(1,0)+seed), c=h21(i+vec2(0,1)+seed), d=h21(i+vec2(1,1)+seed);
return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
float grainAt(vec2 fc,float seed){
return (vnoise(fc/uGSize,seed)+vnoise(fc/(uGSize*0.5)+17.0,seed+3.1)*0.6)/1.6*2.0-1.0;
}
void main(){
vec2 uv=vUv*0.5+0.5;
vec3 col=texture2D(uTex,uv).rgb;
vec2 fc=gl_FragCoord.xy;
float frame=floor(uT*uGFps); float seed=fract(frame*0.61803)*97.0;
if(uNoise>0.5&&uNoise<1.5||uNoise>2.5){
float l=dot(col,vec3(0.3,0.59,0.11));
float resp=mix(4.0*l*(1.0-l),1.0,uGFloor*(1.0-smoothstep(0.0,0.4,l)))+0.25*l;
float g=grainAt(fc,seed);
vec3 cg=vec3(grainAt(fc,seed+11.0),grainAt(fc,seed+23.0),grainAt(fc,seed+37.0));
col+=uGrain*resp*(vec3(g)+uGChroma*(cg-g));
col=max(col,0.0)+uGrain*uGFloor*0.12;
}
if(uNoise>1.5){
vec2 q=fc+mod(frame,64.0)*vec2(5.588238,3.4);
float ign=fract(52.9829189*fract(0.06711056*q.x+0.00583715*q.y));
float L=uLevels-1.0;
col=floor(col*L+ign)/L;
}
gl_FragColor=vec4(col,1.0);
}`},t=matchMedia(`(hover:none) and (orientation:portrait), (hover:none) and (max-height:540px)`).matches,n=document.getElementById(`c`),r=n.getContext(`webgl`,{antialias:!1,alpha:!1,powerPreference:`high-performance`}),i=()=>{delete window.__goto,delete window.__stage,delete window.__S,document.documentElement.classList.add(`nofilm`),dispatchEvent(new Event(`nofilm`))};if(!r)i();else{n.addEventListener(`webglcontextlost`,e=>e.preventDefault()),n.addEventListener(`webglcontextrestored`,()=>{let e=()=>location.reload(),t=()=>document.body.classList.contains(`page`);t()?new MutationObserver(()=>{t()||e()}).observe(document.body,{attributes:!0,attributeFilter:[`class`]}):e()});let a=r.getExtension(`ANGLE_instanced_arrays`),o=t=>e[t],s=o(`common`),c=r.getExtension(`KHR_parallel_shader_compile`),l=[];function u(e,t){let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}function d(e,t){let n=r.createProgram(),i=u(r.VERTEX_SHADER,e),a=u(r.FRAGMENT_SHADER,s+t);return r.attachShader(n,i),r.attachShader(n,a),r.linkProgram(n),l.push({p:n,v:i,f:a}),{p:n,U:new Proxy({},{get:(e,t)=>t in e?e[t]:e[t]=r.getUniformLocation(n,t)})}}function f(e){let t=()=>!c||l.every(e=>r.getProgramParameter(e.p,c.COMPLETION_STATUS_KHR)),n=()=>{if(!t())requestAnimationFrame(n);else{for(let e of l)if(!r.getProgramParameter(e.p,r.LINK_STATUS)){let t=[e.v,e.f].map(e=>r.getShaderInfoLog(e)).join(``)+r.getProgramInfoLog(e.p);console.error(t),i();return}e()}};requestAnimationFrame(n)}let p=d(o(`vs-bg`),o(`fs-caus`)),m=d(o(`vs-bg`),o(`fs-reflc`)),h=d(o(`vs-blob`),o(`fs-blob`)),g=d(o(`vs-bg`),o(`fs-blur`));d(o(`vs-bg`),o(`fs-copy`));let _=d(o(`vs-bg`),o(`fs-post`)),v=d(o(`vs-sph`),o(`fs-sph`)),y=d(o(`vs-fly`),o(`fs-fly`)),b=d(o(`vs-bg`),o(`fs-bg`)),x=d(o(`vs-bg`),o(`fs-haze`)),S=d(o(`vs-bg`),o(`fs-fil`)),C=d(o(`vs-dust`),o(`fs-dust`)),w=d(o(`vs-hopf`),o(`fs-hopf`)),T=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,T),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),r.STATIC_DRAW);let E=3e3,D=24301,O=()=>{D=D+1831565813|0;let e=Math.imul(D^D>>>15,1|D);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},k=new Float32Array(E*4);for(let e=0;e<E;e++)k[e*4]=O()*2-1,k[e*4+1]=O()*2-1,k[e*4+2]=O()*2-1,k[e*4+3]=O();let ee=[[-.105,-.349,-.597,-.595,.588,-.239,.264,.74],[.24,-.696,-.676,-.548,-.43,.249,.441,2.004],[-.204,-.057,1.384,.535,-.284,.067,.424,.576],[.52,-.566,1.738,-.417,-0,.125,.57,1.494],[.798,2.267,.69,.26,-.045,-.152,.56,6.152],[1.336,2.681,-1.125,.174,-.114,-.065,.489,6.137]];function A(e,t,n,r,i){let a=0,o=0,s=0;for(let i of ee){let c=Math.cos(e*i[0]+t*i[1]+n*i[2]+i[6]*r+i[7]);a+=c*i[3],o+=c*i[4],s+=c*i[5]}i[0]=a,i[1]=o,i[2]=s}let te=e=>e-Math.floor(e),j=new Float32Array(E*3),M=new Float32Array(E*3),ne=0,N=new Float32Array(E*3),P=new Float32Array(E*4),re=new Float32Array(E),ie=new Int32Array(8192),ae=new Int32Array(E);function oe(e,t,n){return(e*73856093^t*19349663^n*83492791)&8191}function se(e,t,n){let r=0;for(let t=0;t<e;t++)re[t]=q.radius*(.5+k[t*4+3]),re[t]>r&&(r=re[t]);let i=r*2+.01;for(let n=0;n<t;n++){ie.fill(-1);for(let t=0;t<e;t++){let e=t*3,n=oe(Math.floor(M[e]/i),Math.floor(M[e+1]/i),Math.floor(M[e+2]/i));ae[t]=ie[n],ie[n]=t}for(let t=0;t<e;t++){let e=t*3,n=Math.floor(M[e]/i),r=Math.floor(M[e+1]/i),a=Math.floor(M[e+2]/i);for(let i=-1;i<=1;i++)for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++)for(let c=ie[oe(n+i,r+o,a+s)];c!==-1;c=ae[c]){if(c<=t)continue;let n=c*3,r=M[n]-M[e],i=M[n+1]-M[e+1],a=M[n+2]-M[e+2],o=re[t]+re[c]+.004,s=r*r+i*i+a*a;if(s>=o*o)continue;let l=Math.sqrt(s)+1e-6,u=(o-l)*.5/l,d=re[c]/(re[t]+re[c]),f=1-d,p=r*u*2,m=i*u*2,h=a*u*2;M[e]-=p*d,M[e+1]-=m*d,M[e+2]-=h*d,N[e]-=p*d,N[e+1]-=m*d,N[e+2]-=h*d,M[n]+=p*f,M[n+1]+=m*f,M[n+2]+=h*f,N[n]+=p*f,N[n+1]+=m*f,N[n+2]+=h*f}}}let a=Math.exp(-n/1.5);for(let t=0;t<e*3;t++)N[t]*=a}let ce=[0,0,0],le=[0,0,0],F=new Float32Array(E*3),I=new Float32Array(E*3),ue=new Float32Array(E).fill(-9),L=!1,de=``,fe=new Int32Array(8192),pe=new Int32Array(E);function me(e,t,n,r,i,a){A(e*1.7+.3,e*.9-1.1,e*.37+.5,t*.18+e*2.3,a),a[0]*=n*.55,a[1]*=r*.55,a[2]*=i*.55}function he(e){return Math.floor(k[e*4+3]*Math.max(1,q.flocks))}function ge(e,t,n,r){let i=Ft,a=[0,0,0],o=i.zmin+.6,s=Math.max(o+.5,Math.min(i.zmax-.5,q.camDist+1.5));for(let c=0;c<E;c++){let l=he(c);me(l,e,t,n,r,a);let u=o+(s-o)*O(),d=(O()*2-1)*u*i.tx*.85,f=(O()*2-1)*u*i.ty*.85,p=c*3;for(let e=0;e<3;e++)F[p+e]=i.eye[e]+i.f[e]*u+i.r[e]*d+i.u[e]*f;F[p+1]=Math.max(F[p+1],R()+.3);let m=l*2.4+(O()-.5)*.8;I[p]=Math.cos(m)*q.cruise,I[p+1]=(O()-.5)*.2*q.cruise,I[p+2]=Math.sin(m)*q.cruise*.5}L=!0}function _e(e,t,n,r,i,a){let o=q.flocks+`|`+a;if(!L||o!==de){ge(t,n,r,i),de=o;let e=performance.now(),s=0;for(;s<50&&performance.now()-e<100;s++)ve(1/18,t+s/18,n,r,i,a,!0)}ve(e,t,n,r,i,a)}function ve(e,t,n,r,i,a,o){let s=q.sight,c=1/s,l=s*s,u=$.fwd,d=[];for(let e=0;e<Math.max(1,q.flocks);e++){let a=[0,0,0];me(e,t,n,r,i,a),d.push(a)}fe.fill(-1);for(let e=0;e<a;e++){let t=e*3,n=oe(Math.floor(F[t]*c),Math.floor(F[t+1]*c),Math.floor(F[t+2]*c))&8191;pe[e]=fe[n],fe[n]=e}for(let t=0;t<a;t++){let n=t*3,r=he(t),i=q.radius*(.5+k[t*4+3]),a=0,o=0,s=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=Math.floor(F[n]*c),x=Math.floor(F[n+1]*c),S=Math.floor(F[n+2]*c);for(let e=-1;e<=1;e++)for(let c=-1;c<=1;c++)for(let u=-1;u<=1;u++)for(let d=fe[oe(b+e,x+c,S+u)&8191];d!==-1;d=pe[d]){if(d===t)continue;let e=d*3,c=F[e]-F[n],u=F[e+1]-F[n+1],b=F[e+2]-F[n+2],x=c*c+u*u+b*b;if(x>l)continue;if(++y>24)break;let S=(i+q.radius*(.5+k[d*4+3]))*1.8;if(x<S*S){let e=1/(x+1e-4);a-=c*e,o-=u*e,s-=b*e}he(d)===r&&(f+=I[e],p+=I[e+1],m+=I[e+2],h+=F[e],g+=F[e+1],_+=F[e+2],v++)}let C=0,w=0,T=0,E=a*q.separate*.02,D=o*q.separate*.02,O=s*q.separate*.02;v&&(E+=(f/v-I[n])*q.align,D+=(p/v-I[n+1])*q.align,O+=(m/v-I[n+2])*q.align,E+=(h/v-F[n])*q.cohere,D+=(g/v-F[n+1])*q.cohere,O+=(_/v-F[n+2])*q.cohere);let ee=d[r],A=ee[0]-F[n],j=ee[1]-F[n+1],M=ee[2]-F[n+2],ne=Math.hypot(A,j,M)+1e-4,N=Math.max(0,ne-q.flockR)*.9+.15;E+=A/ne*N,D+=j/ne*N,O+=M/ne*N;let P=F[n]-X[0],re=F[n+1]-X[1],ie=F[n+2]-X[2],ae=P*u[0]+re*u[1]+ie*u[2];P-=ae*u[0],re-=ae*u[1],ie-=ae*u[2];let se=P*P+re*re+ie*ie,ce=q.pushR,le=Math.min(1,Math.max(0,(ae+.15)/.4));if(se<ce*ce&&le>0&&Vt>0){let e=Math.max(Math.sqrt(se),.12),t=1-se/(ce*ce),n=q.push*12*t*t/e*le*Vt;E+=P*n,D+=re*n,O+=ie*n}{let e=Ft,t=F[n]-e.eye[0],r=F[n+1]-e.eye[1],i=F[n+2]-e.eye[2],a=t*e.f[0]+r*e.f[1]+i*e.f[2],o=t*e.r[0]+r*e.r[1]+i*e.r[2],s=t*e.u[0]+r*e.u[1]+i*e.u[2],c=0,l=0,u=0;a<e.zmin?c=e.zmin-a:a>e.zmax&&(c=e.zmax-a);let d=Math.max(a,e.zmin),f=d*e.tx,p=d*e.ty;if(Math.abs(o)>f&&(l=-Math.sign(o)*(Math.abs(o)-f)),Math.abs(s)>p&&(u=-Math.sign(s)*(Math.abs(s)-p)),c||l||u){let t=e.k||4;for(let n=0;n<3;n++){let r=(e.f[n]*c+e.r[n]*l+e.u[n]*u)*t;n===0?C+=r:n===1?w+=r:T+=r}}}F[n+1]-i<R()+.15&&(D+=(R()+.15-(F[n+1]-i))*6);let L=K.g;if(L>0){let e=F[n]-K.C[0],r=F[n+1]-K.C[1],i=F[n+2]-K.C[2],a=Math.hypot(e,r,i)+1e-4,o=Z-ue[t]<.25,s=L*(Math.max(0,a-K.Rp*.85)*ke()+.4)*(o?.3:1);if(J.k>.02&&a>K.Rp*.45){let e=F[n]-J.o[0],r=F[n+1]-J.o[1],i=F[n+2]-J.o[2],a=e*J.d[0]+r*J.d[1]+i*J.d[2],o=e-J.d[0]*a,s=r-J.d[1]*a,c=i-J.d[2]*a,l=Math.hypot(o,s,c)+1e-4,u=K.Rp*1;if(l<u){let e=(1-l/u)**2*J.k*28*(.6+.8*te(k[t*4+3]*9.7));C+=(o/l*.8+J.m[0]*.6)*e,w+=(s/l*.8+J.m[1]*.6)*e,T+=(c/l*.8+J.m[2]*.6)*e,ue[t]=Z}}C+=-e/a*s+-i/a*L*.3,w+=-r/a*s,T+=-i/a*s+e/a*L*.3,E-=A/ne*N*L,D-=j/ne*N*L,O-=M/ne*N*L,E*=1-L,D*=1-L,O*=1-L}let de=Math.hypot(E,D,O),me=q.turn*(1+L*2);de>me&&(E*=me/de,D*=me/de,O*=me/de),I[n]+=(E+C)*e,I[n+1]+=(D+w)*e,I[n+2]+=(O+T)*e;let ge=Z-ue[t]<.3;if(L>0){let t=Math.exp(-e*(ge?1.2:Math.max(3,2*Math.sqrt(ke())*.9*zt))*L);I[n]*=t,I[n+1]*=t,I[n+2]*=t}let _e=Math.hypot(I[n],I[n+1],I[n+2])+1e-6,ve=q.cruise*.6*(1-L),ye=ge?2.5:Math.max(q.cruise*1.6*(1-.75*L)+.05,zt*3),be=_e<ve?ve/_e:_e>ye?ye/_e:1;I[n]*=be,I[n+1]*=be,I[n+2]*=be}for(let t=0;t<a;t++){let n=t*3;F[n]+=I[n]*e,F[n+1]+=I[n+1]*e,F[n+2]+=I[n+2]*e,M[n]=F[n],M[n+1]=F[n+1],M[n+2]=F[n+2]}ne=a,o||se(a,3,e);for(let e=0;e<a*3;e++)F[e]=M[e],N[e]=0}function ye(){let e=[Ot[q.hue|0],[.5,.72,1],[.3,.6,1],[.36,.66,1]],t=Math.max(0,Math.min(3,K.S)),n=Math.min(2,Math.floor(t)),r=t-n,i=e[n],a=e[n+1],o=[i[0]+(a[0]-i[0])*r,i[1]+(a[1]-i[1])*r,i[2]+(a[2]-i[2])*r],s=G(Re);return[o[0]+(.42-o[0])*s,o[1]+(.68-o[1])*s,o[2]+(1-o[2])*s]}let be=new Float32Array(64),xe=0,Se=0;function Ce(e,t,n){let r=xe*4;be[r]=e,be[r+1]=t,be[r+2]=Z,be[r+3]=n*q.ripples,xe=(xe+1)%16}let we=new Float32Array(64),Te=0;function Ee(){Te=0;for(let e=0;e<16;e++){let t=e*4;be[t+3]>0&&Z-be[t+2]<4&&(we.set(be.subarray(t,t+4),Te*4),Te++)}}function De(e,t){if(Ee(),Se-=e,q.floorType>.5||Ht<.1||q.ripples<=0||Se>0)return;let n=R(),r=X[1]-n;if(r<.35){Ce(X[0],X[2],1-r/.35*.6),Se=.22;return}let i=-1,a=1e9;for(let e=0;e<t;e++){let t=e*4;if(P[t+3]<.05)continue;let r=P[t+1]-q.radius*(.5+k[e*4+3])*P[t+3]-n;r<a&&(a=r,i=e)}if(i>=0&&a<.6){let e=i*4;Ce(P[e],P[e+2],Math.min(1,.3+(.6-a)*1.5)),Se=.2}}let Oe=t?.62*Math.cbrt(.5):1,R=()=>{let e=q.floorType<.5?q.wlevel:q.floorY,t=K.C[1];return e+Ae*(t-(t-e+.55)*Oe-e)},ke=()=>30*q.regroup/2.6,Ae=0,je=0,Me=0,Ne=1,Pe={t:0,ph:0,up:!0,pt:0,go:!1},Fe=0,Ie=0,Le=0,Re=0,ze=0,Be=0,z=0,Ve=1,He=[0,0,1],Ue=1152,B=new Float32Array(320),V=new Float32Array(288),H=new Float32Array(288),U={live:!1,v:[0,0,0],age:0},We=new Float32Array(514800).map((e,t)=>t).filter(t?e=>{let t=Math.floor(e/6),n=Math.floor(t/Ue),r=t-n*Ue;return n>=72?t-72*Ue>=1920:r>=896||Math.floor(r/112)%4==(n%4?3:0)}:()=>!0),Ge=We.length,Ke=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,Ke),r.bufferData(r.ARRAY_BUFFER,We,r.STATIC_DRAW);let W=t?1.15:1,qe=t?.6:.75,Je=t?1.6:1;function Ye(e,t){let n=Ft,r=e[0]-n.eye[0],i=e[1]-n.eye[1],a=e[2]-n.eye[2],o=Math.max(n.zmin,r*n.f[0]+i*n.f[1]+a*n.f[2]),s=kt*Ut*t*o,c=kt*t*o,l=Math.max(-s,Math.min(s,r*n.r[0]+i*n.r[1]+a*n.r[2])),u=Math.max(-c,Math.min(c,r*n.u[0]+i*n.u[1]+a*n.u[2]));for(let t=0;t<3;t++)e[t]=n.eye[t]+n.f[t]*o+n.r[t]*l+n.u[t]*u;return e}let Xe=t?1.4:1.1,Ze=.3,Qe=1/(Xe-Ze/2),$e=[],et=[],tt=new Float32Array(72),nt=new Float32Array(288),rt=t?4:6,it=t?.6:.9,at=t?1:1.7;function ot(e){$e.length=0,et.length=0;let t=0;for(let n=e-1;n>=0;n--){let e=n*4,r=$e.length;if(r){let i=Math.hypot(V[e]-$e[r-3],V[e+1]-$e[r-2],V[e+2]-$e[r-1]);if(i<1e-6&&n){tt[n]=t;continue}t+=i}$e.push(V[e],V[e+1],V[e+2]),et.push(t),tt[n]=t}}function st(e){let n=K.C,r=K.Rp*W,i=K.Rf||K.Rp*.92*q.dropScale,a=Pe.go;if(!U.live){if(!a){z=0;return}U.live=!0,U.dir=1,U.home=!1;for(let e=0;e<72;e++)V.set([n[0],n[1],n[2],0],e*4),H.set([1,0,0,0],e*4);for(let e=0;e<80;e++)B.set([n[0],n[1],n[2],0],e*4);ot(1),tt.fill(0),U.ex=0,U.v=null,U.x=!0,U.ot=0}a!==U.dir>0&&(U.dir=a?1:-1,U.home=!1,U.ex=0,ot(72),U.x=a&&z<.999,U.ot=z<Qe*Ze/2?Math.sqrt(2*Ze*z/Qe):z/Qe+Ze/2),Ve=1-.5*(1-z)*(1-z);{let t=U.lp||X,n=Math.hypot(X[0]-t[0],X[1]-t[1],X[2]-t[2])/Math.max(e,.001)/r;U.lp=X.slice();let i=Math.min(1,n/2.5),a=U.int||0;U.int=i>a?a+(i-a)*Math.min(1,e*8):a-(a-i)*Math.min(1,e*.7)}let o=a?U.int:0;U.rdT>0||(U.rdS=-(U.rdS||1),U.rdT=5+6*Math.random()),U.rdT-=e,U.rd=(U.rd??1)+((U.rdS??1)-(U.rd??1))*Math.min(1,e*1.2),U.ph=(U.ph||0)+e*(.8+.35*Math.sin(Z*.19)+.6*o)*U.rd;let s=r*(1-.55*o)*(1.3+.35*Math.sin(Z*.37)+(1-o)*.9*Math.max(0,Math.sin(Z*.09+1))**3),c=.5+.5*Math.sin(Z*.11),l=1.1*Math.sin(Z*.07+.6),u=Math.cos(U.ph)*s,d=Math.sin(U.ph)*s,f=u*Math.cos(l),p=d*(1-.75*c)*.4+u*Math.sin(l)*.25,m=d*(.3+1*c)+Math.sin(U.ph*.6)*.4*r,h=a?[X[0]+f,X[1]+p,X[2]+m]:[n[0],n[1],n[2]];if(a){let e=Math.max(0,Math.sin(Z*.21+2))**1.5*rt*.9-Math.max(0,Math.sin(Z*.13))**2*it*.7,t=Ft.f;for(let n=0;n<3;n++)h[n]+=t[n]*e*r*(1-o)}if(a){let e=Ft,i=e.f;{let e=(h[0]-n[0])*i[0]+(h[1]-n[1])*i[1]+(h[2]-n[2])*i[2],t=Math.max(-it*r,Math.min(rt*r,e));for(let n=0;n<3;n++)h[n]-=i[n]*(e-t)}Ye(h,.5+.2*o);{let t=h[0]-e.eye[0],n=h[1]-e.eye[1],r=h[2]-e.eye[2],a=t*i[0]+n*i[1]+r*i[2],o=(t*e.r[0]+n*e.r[1]+r*e.r[2])/(kt*Ut*a),s=(t*e.u[0]+n*e.u[1]+r*e.u[2])/(kt*a),c=Math.min(s,o<.1?-.05:.12);if(c<s){let t=(s-c)*kt*a;for(let n=0;n<3;n++)h[n]-=e.u[n]*t}}let a=(n[0]-e.eye[0])*i[0]+(n[1]-e.eye[1])*i[1]+(n[2]-e.eye[2])*i[2],s=[0,1,2].map(t=>e.eye[t]+i[t]*a-e.u[t]*.12*kt*a),c=U.v||[0,0,0],l=[V[0]+c[0]*.6,V[1]+c[1]*.6,V[2]+c[2]*.6],u=Ye(l.slice(),t?.55:.72),d=(l[0]-e.eye[0])*i[0]+(l[1]-e.eye[1])*i[1]+(l[2]-e.eye[2])*i[2],f=(V[0]-n[0])*i[0]+(V[1]-n[1])*i[1]+(V[2]-n[2])*i[2],p=Math.min(1,Math.hypot(u[0]-l[0],u[1]-l[1],u[2]-l[2])/(3*r)+Math.max(0,(3.2-d)/1.2)+Math.max(0,(f-(rt+.4)*r)/(1.5*r),(-f-(it+.4)*r)/(1.5*r))),m=0;for(let e=8;e<72;e+=8){let n=e*4,i=[V[n],V[n+1],V[n+2]],a=Ye(i.slice(),t?.75:.8);m=Math.max(m,Math.hypot(a[0]-i[0],a[1]-i[1],a[2]-i[2])/r)}let g=Math.min(1,p+m*.8);if(g>0)for(let e=0;e<3;e++)h[e]+=(s[e]-h[e])*g;h[1]=Math.max(h[1],R()+2.4*r),V[1]<R()+2.2*r&&(h[1]=Math.max(h[1],V[1]+3*r))}if(!U.g||!a)U.g=h.slice();else{let t=Math.min(1,e*(3.2+5*o));for(let e=0;e<3;e++)U.g[e]+=(h[e]-U.g[e])*t;for(let e=0;e<3;e++)h[e]=U.g[e]}let g=[V[0],V[1],V[2]],_=[h[0]-g[0],h[1]-g[1],h[2]-g[2]],v=Math.hypot(..._)||1,y=a?r*(1.9+3.5*Math.min(1,(v/(3*r))**1.3))*(1+.7*o):r*(3.5+4*Math.min(1,v/(2*r)));if(U.x){if(!a||z>=.999)U.x=!1;else{let t=Math.hypot(g[0]-n[0],g[1]-n[1],g[2]-n[2])/K.Rc;(z>.002||t>.7)&&(U.ot+=e);let a=U.ot,o=z,s=a<Ze?Qe*a*a/(2*Ze):Qe*(a-Ze/2),c=Math.max(.25*Qe,Math.min(2.5*Qe,Qe*Math.min(1,a/Ze)+5*(s-o))),l=Math.max(r,72*r*.15*qe*(Ve+o*(1-o))-1.5*i*Math.sqrt(1-o)),u=z>.002?1:G(t/.9);y=c*l*u+Math.max(r*6,i*8)*(1-u)}}if(!U.v){let e=[0,1,2].map(e=>_[e]/v*.8-Ft.f[e]*.25),n=Math.hypot(...e)||1;U.v=e.map(e=>e/n*y);let r=(V[0]-X[0])*Ft.r[0]+(V[2]-X[2])*Ft.r[2]>0?1:-1,i=Ft.f,a=U.v.map(e=>e/(Math.hypot(...U.v)||1)),o=[a[1]*i[2]-a[2]*i[1],a[2]*i[0]-a[0]*i[2],a[0]*i[1]-a[1]*i[0]],s=Math.hypot(...o)||1;U.w=o.map(e=>e/s*r*(t?4:2.5))}if(U.home)U.ex+=y*e,U.v=[0,0,0];else{let s=U.v,c=Math.hypot(s[0],s[1],s[2]),l=c>1e-6?[s[0]/c,s[1]/c,s[2]/c]:[1,0,0],u=[_[0]/v,_[1]/v,_[2]/v],d=l[0]*u[0]+l[1]*u[1]+l[2]*u[2],f=Math.acos(Math.max(-1,Math.min(1,d))),p=c+(y*(1-.45*Math.min(1,f/1.6))-c)*Math.min(1,e*(U.x?12:1.8));{let i=[u[0]-d*l[0],u[1]-d*l[1],u[2]-d*l[2]],s=Math.hypot(i[0],i[1],i[2]);if(s<.05){let e=H[0]*l[0]+H[1]*l[1]+H[2]*l[2];i=[H[0]-e*l[0],H[1]-e*l[1],H[2]-e*l[2]],s=Math.hypot(i[0],i[1],i[2])}if(s<.05){let e=Ft.f;i=[l[1]*e[2]-l[2]*e[1],l[2]*e[0]-l[0]*e[2],l[0]*e[1]-l[1]*e[0]],s=Math.hypot(...i)||1}let c=a?at*r*Ve*(1-.3*o):Math.min(1.2*r*Ve,.35*v),m=(t?6:4.5)*(1+.5*o),h=Math.min(a?m:Math.max(m,2.4*p/v),Math.max(p,1e-4)/Math.max(c,1e-4)),g=U.w||=[0,0,0],_=Math.min(h,Math.max(f*3,a?0:2*p*Math.sin(f)/v)),y=[i[0]/s*_,i[1]/s*_,i[2]/s*_],b=Math.min(1,e*(a?2.6+4*(1-z)+3*o:4+3*p/v));for(let e=0;e<3;e++)g[e]+=(y[e]-g[e])*b;let x=g[0]*l[0]+g[1]*l[1]+g[2]*l[2];for(let e=0;e<3;e++)g[e]-=x*l[e];let S=Math.hypot(g[0],g[1],g[2]);if(S>h){for(let e=0;e<3;e++)g[e]*=h/S;S=h}if(S>1e-6){let t=S*e,n=Math.cos(t),r=Math.sin(t);l=[0,1,2].map(e=>l[e]*n+g[e]/S*r);let i=Math.hypot(...l);l=l.map(e=>e/i)}if(a){let t=Ft.f,i=(V[0]-n[0])*t[0]+(V[1]-n[1])*t[1]+(V[2]-n[2])*t[2],a=(-Math.max(-.5,Math.min(.5,(i>0?Math.max(0,i-.6*rt*r):Math.min(0,i+.6*it*r))/(1.5*r)))-(l[0]*t[0]+l[1]*t[1]+l[2]*t[2]))*Math.min(1,e*2.5);for(let e=0;e<3;e++)l[e]+=t[e]*a;let o=Math.hypot(...l);l=l.map(e=>e/o)}if(a&&l[1]<0){let t=(V[1]-R())/r,n=-Math.min(1,Math.max(0,(t-.7)/2.2));if(l[1]<n){l[1]+=(n-l[1])*Math.min(1,e*3);let t=Math.hypot(...l);l=l.map(e=>e/t)}}}for(let t=0;t<3;t++)s[t]=l[t]*p,V[t]+=s[t]*e;if(V[1]=Math.max(V[1],R()+.4*r),!a&&Math.hypot(V[0]-n[0],V[1]-n[1],V[2]-n[2])<Math.max(i*.3,p*e*1.5)&&(U.home=!0,V[0]=n[0],V[1]=n[1],V[2]=n[2]),U.x){let e=$e.length,t=Math.hypot(V[0]-$e[e-3],V[1]-$e[e-2],V[2]-$e[e-1]);t>1e-6&&($e.push(V[0],V[1],V[2]),et.push(et[et.length-1]+t))}}let b=Math.min(1,Math.hypot(...U.v)/(r*5));if(U.spd=(U.spd||0)+(b-(U.spd||0))*Math.min(1,e*2),U.bp=(U.bp||0)+e*(.7+1.3*U.spd),U.x){let e=et[et.length-1],t=et.length-1,n=et[t];for(let i=0;i<72;i++){i&&(e-=r*.15*qe*Ve*(1+.12*Math.sin(Z*1.7-i*.2)));let a=Math.max(tt[i],e);i&&(a=Math.min(a,tt[i-1])),tt[i]=a;let o=Math.max(0,Math.min(n,a));for(;t>0&&et[t-1]>o;)t--;let s=Math.max(0,t-1),c=et[s],l=et[t],u=l>c?(o-c)/(l-c):0,d=i*4;for(let e=0;e<3;e++)V[d+e]=$e[s*3+e]+($e[t*3+e]-$e[s*3+e])*Math.max(0,Math.min(1,u))}}else{nt.set(V);let t=0,n=U.home?U.ex:0,i=Math.min(1,e*11);for(let e=1;e<72;e++){let a=r*.15*qe*Ve*(1+.12*Math.sin(Z*1.7-e*.2)),o=Math.max(0,t+a-n)-Math.max(0,t-n),s=e*4,c=s-4;t+=a;let l=V[s]-V[c],u=V[s+1]-V[c+1],d=V[s+2]-V[c+2],f=Math.hypot(l,u,d);if(f<1e-6)continue;let p=l/f,m=u/f,h=d/f;if(e>1){let e=c-4,t=V[e]-V[c],n=V[e+1]-V[c+1],r=V[e+2]-V[c+2],a=Math.hypot(t,n,r);if(a>1e-6){p+=(-t/a-p)*i,m+=(-n/a-m)*i,h+=(-r/a-h)*i;let e=Math.hypot(p,m,h)||1;p/=e,m/=e,h/=e}}let g=Math.min(f,o);V[s]=V[c]+p*g,V[s+1]=V[c+1]+m*g,V[s+2]=V[c+2]+h*g}t=0;for(let e=1;e<72;e++){let i=e*4,a=i-4,o=r*.15*qe*Ve*(1+.12*Math.sin(Z*1.7-e*.2)),s=Math.max(0,t+o-n)-Math.max(0,t-n);t+=o;let c=nt[a]-nt[i],l=nt[a+1]-nt[i+1],u=nt[a+2]-nt[i+2],d=Math.hypot(c,l,u);if(d>1e-6){let e=((V[i]-nt[i])*c+(V[i+1]-nt[i+1])*l+(V[i+2]-nt[i+2])*u)/d;e<0&&(V[i]-=c/d*e,V[i+1]-=l/d*e,V[i+2]-=u/d*e);let t=V[i]-V[a],n=V[i+1]-V[a+1],r=V[i+2]-V[a+2],f=Math.hypot(t,n,r),p=Math.min(s,.6*o,d),m=Math.max(p,Math.min(s,f));f>1e-6&&m!==f&&(V[i]=V[a]+t/f*m,V[i+1]=V[a+1]+n/f*m,V[i+2]=V[a+2]+r/f*m)}V[i+1]=Math.max(V[i+1],R()+.25*r)}}{let t=0,i=K.Rc;for(let o=0;o<72;o++){let s=o*4,c=Math.hypot(V[s]-n[0],V[s+1]-n[1],V[s+2]-n[2]);c>1e-4&&(t+=Math.max(0,Math.min(1,(c-i)/(r*.15*Ve)+.5)));{let t=c>1e-4?Math.max(0,Math.min(1,(c-i)/(.6*r*Ve))):0,n=V[s+3];V[s+3]=a?Math.min(1,Math.max(t,n+(t>0?e*2.2:0))):t<n?Math.max(t,n-e*3):n}}z=a?t/72:Math.max(t/72,z-e*Qe),!a&&U.home&&z<.002&&(U.live=!1,z=0)}{let t=r*.11*1.65/1.5*Ve,n=V[0]-V[8],i=V[1]-V[9],a=V[2]-V[10],o=Math.hypot(n,i,a)||1;n/=o,i/=o,a/=o;let s=H[0],c=H[1],l=H[2];for(let o=0;o<2;o++){let u=o?-1:1,d=o*40*4;B[d]=V[4]+s*u*.1*r,B[d+1]=V[5]+c*u*.1*r,B[d+2]=V[6]+l*u*.1*r;let f=n*.15+s*u*1,p=i*.15+c*u*1,m=a*.15+l*u*1,h=Math.hypot(f,p,m)||1;B[d+4]=B[d]+f/h*t,B[d+5]=B[d+1]+p/h*t,B[d+6]=B[d+2]+m/h*t;for(let r=2;r<40;r++){let o=d+r*4,f=o-4,p=f-4,m=B[o]-B[f],h=B[o+1]-B[f+1],g=B[o+2]-B[f+2],_=Math.hypot(m,h,g)||1;m/=_,h/=_,g/=_;let v=B[f]-B[p],y=B[f+1]-B[p+1],b=B[f+2]-B[p+2],x=Math.hypot(v,y,b)||1,S=Math.min(1,e*(22*(1-r/40)**1.5+2));m+=(v/x-m)*S,h+=(y/x-h)*S,g+=(b/x-g)*S;let C=Math.min(1,e*3),w=-n*.6+s*u*.8,T=-i*.6+c*u*.8,E=-a*.6+l*u*.8;m+=(w-m)*C,h+=(T-h)*C,g+=(E-g)*C;let D=Math.hypot(m,h,g)||1;B[o]=B[f]+m/D*t,B[o+1]=B[f+1]+h/D*t,B[o+2]=B[f+2]+g/D*t}}}let x=Math.hypot(...U.v),S=Math.min(1,x*e/(r*.15)+e*.15);for(let t=0;t<72;t++){let n=t*4,r=Math.max(0,t-1)*4,i=Math.min(71,t+1)*4,a=V[r]-V[i],o=V[r+1]-V[i+1],s=V[r+2]-V[i+2],c=Math.hypot(a,o,s)||1;a/=c,o/=c,s/=c;let l=H[n],u=H[n+1],d=H[n+2],f,p,m;if(t===0){let t=$.eye[0]-V[0],n=$.eye[1]-V[1],r=$.eye[2]-V[2],i=o*r-s*n,c=s*t-a*r,h=a*n-o*t,g=Math.hypot(i,c,h)||1;i/=g,c/=g,h/=g;let _=-s,v=a,y=Math.hypot(_,v)||1;_/=y,v/=y,i*_+h*v<0&&(i=-i,c=-c,h=-h),f=_*.3+i*.7,p=c*.7,m=v*.3+h*.7,f*l+p*u+m*d<0&&(f=-f,p=-p,m=-m);let b=Math.min(1,e*1.5);l+=(f-l)*b,u+=(p-u)*b,d+=(m-d)*b}else f=H[n-4],p=H[n-3],m=H[n-2],l+=(f-l)*S,u+=(p-u)*S,d+=(m-d)*S;let h=l*a+u*o+d*s;l-=h*a,u-=h*o,d-=h*s;let g=Math.hypot(l,u,d)||1;H[n]=l/g,H[n+1]=u/g,H[n+2]=d/g}K.nd=0}function ct(e){let t=K.target>=2.5&&K.S>2.05;Pe.up=t;let n=.35;Pe.t=t?Math.min(Pe.t+e,1.35):Math.max(0,Pe.t-e*2);let r=Pe.t,i=Pe.pt||0;Pe.pt=r,Pe.go=t&&r>=n,ze=t?G(r/n)*(1-G(z/.3)):ze*Math.exp(-e*3),Be=t?Math.max(Be,G(r/n)):Be+(G(z/.3)-Be)*Math.min(1,e*3),Fe=ze*.15,Ie=0,Le=0,Re=G((z-.45)/.5);for(let[e,t,n,a,o]of[[.08,.3,.6,.5,.62],[.18,.4,-.7,.2,.68],[.28,.5,.1,-.8,.6]])if(i<e&&r>=e){let e=bt*4;bt=(bt+1)%8,yt[e]=n*t,yt[e+1]=a*t,yt[e+2]=o*t,yt[e+3]=Z}st(e);let a=1-Math.exp(-e*10);for(let e=0;e<3;e++)He[e]+=(J.d[e]-He[e])*a}let lt=new Float32Array(16),ut=new Float32Array(16),dt=new Float32Array(16),ft=new Float32Array(12),pt=[[[-2.4,1.1,2,1,1.8,.24,1],[2.4,1.1,2,1,1.8,.24,1],[-2.6,1,-2.2,1,1.8,.24,1],[2.6,1,-2.2,1,1.8,.24,1]],[[0,4.2,0,0,1.4,1.4,2.2]],[[0,0,4,1,1.5,1.5,3,1]],[]],mt=new Float32Array(1600);for(let e=0;e<1600;e++)mt[e]=e%4==3?Math.random():Math.random()*2-1;let ht=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,ht),r.bufferData(r.ARRAY_BUFFER,mt,r.STATIC_DRAW);function gt(e){Ae=G((K.S-1.35)/.5);let t=K.C,n=Math.max(K.Rc,.05),r=Ft,i=Math.hypot(r.f[0],r.f[2])||1,a=r.f[0]/i,o=r.f[2]/i,s=-o,c=a;Pe.ph+=e*.55*(1+3.5*Fe*Fe)*(1-.45*Le);let l=Pe.ph%1,u=l<.07?l/.07:Math.exp(-(l-.07)*5.5);Ne=q.lightMode===3?Le>0?(.15+.85*u)*(1-Le)+(.55+.45*u)*Le:.15+.85*u:q.lightMode===1?.25+.75*u:1,Me=q.lightMode===1?Ae*q.orbs*(.2+.8*u):0;let d=pt[q.lightMode|0]||pt[3];lt.fill(0),d.forEach((e,i)=>{let l=t[0]+(s*e[0]+a*e[2])*n,u=t[1]+e[1]*n,d=t[2]+(c*e[0]+o*e[2])*n;if(e[7]){let i=t[0]-r.eye[0],a=t[1]-r.eye[1],o=t[2]-r.eye[2],s=Math.hypot(i,a,o)||1;l=t[0]+i/s*e[2]*n,u=t[1]+a/s*e[2]*n,d=t[2]+o/s*e[2]*n}let f=t[0]-l,p=t[1]-u,m=t[2]-d,h=Math.hypot(f,p,m)||1;f/=h,p/=h,m/=h;let g=e[3]?0:s,_=+!!e[3],v=e[3]?0:c,y=g*f+_*p+v*m;g-=f*y,_-=p*y,v-=m*y;let b=Math.hypot(g,_,v)||1;g/=b,_/=b,v/=b;let x=p*v-m*_,S=m*g-f*v,C=f*_-p*g;lt[i*4]=l,lt[i*4+1]=u,lt[i*4+2]=d,lt[i*4+3]=q.orbs*e[6]*G((Ae-i*.12)/.5)*(.45+.55*Ne),ut[i*4]=g,ut[i*4+1]=_,ut[i*4+2]=v,ut[i*4+3]=e[4]*n,dt[i*4]=x,dt[i*4+1]=S,dt[i*4+2]=C,dt[i*4+3]=e[5]*n,ft[i*3]=f,ft[i*3+1]=p,ft[i*3+2]=m}),je-=e;let f=Zt>0&&--Zt===0;if(Ae>.05&&Le<.3&&(f||Yt>.25&&je<=0)){let e=$.eye,r=J.d,i=e[0]-t[0],a=e[1]-t[1],o=e[2]-t[2],s=i*r[0]+a*r[1]+o*r[2],c=i*i+a*a+o*o-n*n*1.1,l=s*s-c;if(l>0){let n=-s-Math.sqrt(l),i=e[0]+r[0]*n-t[0],a=e[1]+r[1]*n-t[1],o=e[2]+r[2]*n-t[2],c=Math.hypot(i,a,o)||1,u=Math.min(2,(f?2.4:Yt)*.6)*q.cwaves,d=0,p=0,m=1e9;for(let e=0;e<8;e++){let t=Z-yt[e*4+3],n=t<0||t>4.5?0:Math.hypot(yt[e*4],yt[e*4+1],yt[e*4+2])*Math.exp(-t*.9);d+=n,n<m&&(m=n,p=e)}let h=Math.min(u,Math.max(0,2*q.cwaves-(d-m)));if(h>.02){let e=p*4;yt[e]=i/c*h,yt[e+1]=a/c*h,yt[e+2]=o/c*h,yt[e+3]=Z}je=.15}}}let _t=e=>e<0?0:e>1?1:e,G=e=>(e=_t(e),e*e*(3-2*e)),K={S:0,target:0,play:!1,g:0,m:0,k:0,C:[0,.15,0],Rp:.5,Rc:0,holeT:0,drops:new Float32Array(128),nd:0,bound:0},vt=new Float32Array(E),yt=new Float32Array(32),bt=0,xt=new Float32Array(E),St=new Float32Array(E);function Ct(e,t){let n=K.S,r=_t(n-1),i=K.C;K.m=r,K.k=0,K.holeT+=t*.4;let a=1e-4;for(let t=0;t<e;t++){let e=t*3;St[t]=Math.hypot(M[e]-i[0],M[e+1]-i[1],M[e+2]-i[2]),St[t]>a&&(a=St[t])}let o=0;for(let t=0;t<e;t++){let e=k[t*4+3],n=St[t]/a*.66+te(e*5.123)*.08,i=r>0?_t((r-n)/.26):0;vt[t]=i,o+=G((i-.55)/.45)}K.Rf=K.Rp*.92*q.dropScale*Math.cbrt(o/Math.max(e,1))*1,K.Rc=K.Rf*Math.max(.001,Math.max(0,1-z)**1.5);let s=K.Rc,c=0,l=s*1.15;for(let t=0;t<e;t++){let e=t*3,n=t*4,r=k[t*4+3],a=M[e],o=M[e+1],u=M[e+2],d=1,f=vt[t],p=q.radius*(.5+r);if(f>0){let e=a-i[0],t=o-i[1],n=u-i[2],r=Math.hypot(e,t,n)||1,m=e/r,h=t/r,g=n/r,_=G(f/.55),v=G((f-.55)/.45),y=s+p*.7-p*1.9*v;if(a+=(i[0]+m*y-a)*_,o+=(i[1]+h*y-o)*_,u+=(i[2]+g*y-u)*_,v>=.999)d=0;else if(f>.3&&c<32){let e=c*4;K.drops[e]=a,K.drops[e+1]=o,K.drops[e+2]=u,K.drops[e+3]=p,c++,l=Math.max(l,Math.hypot(a-i[0],o-i[1],u-i[2])+p),d=0}}xt[t]=f,P[n]=a,P[n+1]=o,P[n+2]=u,P[n+3]=d}K.nd=c,K.bound=l*1.05+.03,K.alone=c>0?0:Math.min(1,(K.alone||0)+t*1.4)}function wt(e,t,n,r,i,a){let o=k[e*4],s=k[e*4+1],c=k[e*4+2],l=k[e*4+3],u=o*n,d=s*r,f=c*i,p=t*(.85+.3*l);if(q.flocks<.5){A(u,d,f,p,ce),a[0]=u+q.chaos*ce[0],a[1]=d+q.chaos*ce[1],a[2]=f+q.chaos*ce[2];return}let m=Math.floor(l*q.flocks);A(m*1.7+.3,m*.9-1.1,m*.37+.5,t*.18+m*2.3,ce);let h=q.flockR*(.5+.5*te(l*q.flocks));A(u*2,d*2,f*2,p*1.5,le),a[0]=ce[0]*n*.55+o*h+q.chaos*.6*le[0],a[1]=ce[1]*r*.55+s*h+q.chaos*.6*le[1],a[2]=ce[2]*i*.55+c*h+q.chaos*.6*le[2]}function Tt(e,t,n,r,i,a){ne=a;let o=$.fwd,s=1-Math.exp(-e/q.inertia),c=1-Math.exp(-e/q.settle),l=q.pushR,u=l*l,d=.2,f=[0,0,0];for(let e=0;e<a;e++){wt(e,t,n,r,i,f);let a=f[0]+j[e*3]+N[e*3]-X[0],l=f[1]+j[e*3+1]+N[e*3+1]-X[1],p=f[2]+j[e*3+2]+N[e*3+2]-X[2],m=a*o[0]+l*o[1]+p*o[2];a-=m*o[0],l-=m*o[1],p-=m*o[2];let h=a*a+l*l+p*p,g=0,_=0,v=0,y=Math.min(1,Math.max(0,(m+.15)/.4));if(h<u&&y>0){let e=Math.sqrt(h)+1e-4,t=1-h/u,n=q.push*d/(h+d)*t*t/e*1.6*y;g=a*n,_=l*n,v=p*n}let b=e*3,x=g*g+_*_+v*v>j[b]*j[b]+j[b+1]*j[b+1]+j[b+2]*j[b+2]?s:c;j[b]+=(g-j[b])*x,j[b+1]+=(_-j[b+1])*x,j[b+2]+=(v-j[b+2])*x,M[b]=f[0]+j[b]+N[b],M[b+1]=f[1]+j[b+1]+N[b+1],M[b+2]=f[2]+j[b+2]+N[b+2]}se(a,3,e)}let Et=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,Et),r.bufferData(r.ARRAY_BUFFER,P.byteLength,r.DYNAMIC_DRAW);let Dt=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,Dt),r.bufferData(r.ARRAY_BUFFER,k,r.STATIC_DRAW);let q={lightMode:3,horizon:1,coreFog:0,wspeed:.4,dropScale:1.7,orbs:1.2,cwaves:.45,lwaves:.058,inner:.5,blast:1,regroup:2.6,closer:.28,wlevel:-.9,wmirror:.85,waves:1,ripples:1,seed:7,floorType:0,tex:1,tscale:1,fuse:.12,energy:1.2,spin:1,shake:1,rblur:0,refl:0,camDist:5.4,motion:2,cruise:.7,align:1.6,cohere:2.3,separate:4,sight:1,turn:.2,nodal:1.5,soft:.48,flyMode:0,behind:0,noise:0,gsize:1,gfloor:.24,gchroma:.48,gfps:60,levels:64,halo:0,tilt:.1,floorY:-2.65,grid:.3,hue:3,count:1050,radius:.045,speed:1.45,flocks:0,flockR:.1,chaos:.73,camTurn:.19,camLag:.35,inertia:2,settle:5,pushR:1.4,push:.26,glow:2,fog:1,ior:1.1,disp:.2,amb:.016,sheen:.16,grain:.07,exp:2,res:1},Ot=[[1,.06,.05],[1,.75,.45],[.95,.95,.95],[.45,.65,1],[.35,1,.5],[.7,.4,1]],kt=Math.tan(.8/2);function At(e,t,n){let r=1/kt;return[r/e,0,0,0,0,r,0,0,0,0,(n+t)/(t-n),-1,0,0,2*n*t/(t-n),0]}let jt=[0,.55,4];function Mt(e,t){let n=Math.cos(t),r=Math.sin(t),i=Math.cos(e),a=[Math.sin(e)*n,r,-i*n],o=q.camDist*(1-q.closer*zt);Rt=o*Lt,jt[2]=o-Rt;let s=q.nodal,c=[jt[0]+a[0]*s,jt[1]+a[1]*s,jt[2]+s+a[2]*s],l=[-a[2],0,a[0]],u=Math.hypot(...l);l=l.map(e=>e/u);let d=[l[1]*a[2]-l[2]*a[1],l[2]*a[0]-l[0]*a[2],l[0]*a[1]-l[1]*a[0]];return{eye:c,fwd:a,rt:l,up:d}}function Nt(e,t){let{eye:n,fwd:r,rt:i,up:a}=t,o=[i[0],a[0],-r[0],0,i[1],a[1],-r[1],0,i[2],a[2],-r[2],0,-(i[0]*n[0]+i[1]*n[1]+i[2]*n[2]),-(a[0]*n[0]+a[1]*n[1]+a[2]*n[2]),r[0]*n[0]+r[1]*n[1]+r[2]*n[2],1],s=Array(16);for(let t=0;t<4;t++)for(let n=0;n<4;n++){let r=0;for(let i=0;i<4;i++)r+=e[i*4+n]*o[t*4+i];s[t*4+n]=r}return s}let Pt=matchMedia(`(hover:none)`).matches;t&&(q.radius*=.62,q.count=Math.round(q.count*.5)),document.querySelectorAll(`.orbs-n`).forEach(e=>e.textContent=q.count|0);let Ft={eye:[0,0,4],f:[0,0,-1],r:[1,0,0],u:[0,1,0],tx:1,ty:1,zmin:1.2,zmax:8};function It(e){let t=Mt(0,-q.tilt),n=Pt?0:q.camTurn*1.2*e*.5,r=Pt?0:q.camTurn*.9*.5,i=Pt?.8:.9;Ft={eye:t.eye,f:t.fwd,r:t.rt,u:t.up,tx:Math.tan(Math.min(1.45,Math.atan(kt*e)+n))*i,ty:Math.tan(Math.min(1.45,Math.atan(kt)+r))*i,zmin:Pt?2.2:1.2,zmax:q.camDist-qt,k:Pt?10:4}}let Lt=0,Rt=0,zt=0,Bt=1,Vt=1,Ht=1,Ut=1.5,J={k:0,o:[0,0,0],d:[0,0,-1],m:[0,0,0]},Wt=0,Gt=-.14,Kt=4,Y={x:0,y:0,on:!1,last:-1e9},qt=0,Jt=-1e9,Yt=0,Xt=[0,0],Zt=0;function Qt(e,t,n){let r=(t-innerWidth/2)/innerHeight,i=-(n-innerHeight/2)/innerHeight,a=(e.timeStamp-Jt)/1e3;if(a>.002&&a<.1){let e=r-Y.x,t=i-Y.y,n=Math.hypot(e,t);n>1e-5&&(Yt=Math.max(Yt,n/a),Xt=[e/n,t/n])}Jt=e.timeStamp,Y.x=r,Y.y=i,Y.on=!0,Y.last=performance.now()}let $t=document.getElementById(`rail`),en=document.getElementById(`bar`);addEventListener(`mousemove`,e=>{if(Pt)return;let t=e.clientX,n=e.target.closest&&e.target.closest(`#rail,#bar`);if(n){let e=(n.id===`bar`?en:$t).getBoundingClientRect();t=Math.min(t,e.left-(n.id===`bar`?60:30))}Qt(e,t,e.clientY)}),addEventListener(`wheel`,e=>{if(!(document.body.classList.contains(`page`)||performance.now()-(window.__pageT||0)<900)){if(e.shiftKey)qt=Math.max(-1.8,Math.min(1.5,qt-(e.deltaY||e.deltaX)*.003));else{K.play=!1;let t=performance.now();if(tn.lock){if(t-tn.last<220){tn.last=t;return}tn.lock=!1}if(tn.base===null&&K.target>2.98&&e.deltaY>0){dispatchEvent(new Event(`page:open`));return}tn.last=t,tn.base===null&&(tn.base=Math.round(K.target));let n=e.deltaMode===1?e.deltaY*33:e.deltaY,r=tn.base;K.target=Math.max(Math.max(0,r-1),Math.min(Math.min(3,r+1),K.target+n*35e-5)),clearTimeout(tn.timer),tn.timer=setTimeout(nn,180)}}},{passive:!0});let tn={base:null,timer:0,last:0,lock:!1};function nn(){let e=tn.base;if(e===null)return;let t=K.target-e;K.target=Math.abs(t)>.22?Math.max(0,Math.min(3,e+Math.sign(t))):e,tn.lock=K.target!==e,tn.base=null}let rn=[...document.querySelectorAll(`#notes .note`)],an=[...document.querySelectorAll(`#titles .ttl`)];document.getElementById(`titles`).hidden=!1,document.getElementById(`notes`).hidden=!1,window.__goto=e=>{K.play=!1,K.target=e,Pt&&(Y.x=0,Y.y=0)},window.__stage=()=>Math.round(K.target),window.__S=()=>K.S,addEventListener(`keydown`,e=>{document.body.classList.contains(`page`)||((e.key===`ArrowDown`||e.key===`PageDown`||e.key===` `)&&K.target>2.98?(dispatchEvent(new Event(`page:open`)),e.preventDefault()):((e.key===`ArrowDown`||e.key===`PageDown`||e.key===` `)&&(K.play=!1,K.target=Math.min(3,Math.floor(K.target+.001)+1),e.preventDefault()),(e.key===`ArrowUp`||e.key===`PageUp`)&&(K.play=!1,K.target=Math.max(0,Math.ceil(K.target-.001)-1),e.preventDefault())))});let on=-1;function sn(){let e=Math.round(K.S);e!==on&&(on=e,rn.forEach((t,n)=>t.classList.toggle(`on`,n===e)),an.forEach((t,n)=>t.classList.toggle(`on`,n===e)))}addEventListener(`touchstart`,e=>{if(document.body.classList.contains(`page`)||e.target.closest(`#bar,#sheet,#go,#prev`))return;Jt=-1e9,Zt=2;let t=e.touches[0],n=Y.x,r=Y.y;Qt(e,t.clientX,t.clientY);let i=Y.x-n,a=Y.y-r,o=Math.hypot(i,a);o>.001&&(Xt=[i/o,a/o]),Yt=Math.max(Yt,2.4)},{passive:!0}),addEventListener(`touchmove`,e=>{if(document.body.classList.contains(`page`)||e.target.closest(`#bar,#sheet,#go,#prev`))return;let t=e.touches[0];Qt(e,t.clientX,t.clientY)},{passive:!0});let cn=[0,0,0],X=[.8,.3,0],ln=performance.now(),Z=0,un=0,dn=null,fn=null,pn=null,mn=0,hn=0;function gn(e,t){if(!(dn&&mn===e&&hn===t)){dn&&(r.deleteFramebuffer(dn),r.deleteTexture(fn),r.deleteRenderbuffer(pn)),fn=r.createTexture(),r.bindTexture(r.TEXTURE_2D,fn),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,e,t,0,r.RGBA,r.UNSIGNED_BYTE,null);for(let[e,t]of[[r.TEXTURE_MIN_FILTER,r.LINEAR],[r.TEXTURE_MAG_FILTER,r.LINEAR],[r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE],[r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE]])r.texParameteri(r.TEXTURE_2D,e,t);pn=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,pn),r.renderbufferStorage(r.RENDERBUFFER,r.DEPTH_COMPONENT16,e,t),dn=r.createFramebuffer(),r.bindFramebuffer(r.FRAMEBUFFER,dn),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,fn,0),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.RENDERBUFFER,pn),r.bindFramebuffer(r.FRAMEBUFFER,null),mn=e,hn=t}}function _n(e,t,n){let i=r.createTexture();r.bindTexture(r.TEXTURE_2D,i),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,e,t,0,r.RGBA,r.UNSIGNED_BYTE,null);for(let[e,t]of[[r.TEXTURE_MIN_FILTER,r.LINEAR],[r.TEXTURE_MAG_FILTER,r.LINEAR],[r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE],[r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE]])r.texParameteri(r.TEXTURE_2D,e,t);let a=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,a),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,i,0);let o=null;return n&&(o=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,o),r.renderbufferStorage(r.RENDERBUFFER,r.DEPTH_COMPONENT16,e,t),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.RENDERBUFFER,o)),r.bindFramebuffer(r.FRAMEBUFFER,null),{fb:a,tex:i,rb:o,w:e,h:t}}function vn(e){e&&(r.deleteFramebuffer(e.fb),r.deleteTexture(e.tex),e.rb&&r.deleteRenderbuffer(e.rb))}let Q={w:0,h:0,refl:null,a:null,b:null},yn=null,bn=null,xn=null;function Sn(e,t){let n=Math.max(1,e>>1),r=Math.max(1,t>>1);(Q.w!==n||Q.h!==r)&&(vn(Q.refl),vn(Q.a),vn(Q.b),Q={w:n,h:r,refl:_n(n,r,!0),a:_n(n,r,!1),b:_n(n,r,!1)})}let Cn=!1,wn=0,Tn={s:1,acc:0,n:0,good:0,from:0,was:0,lock:!1,cap:9,capT:0,skip:2};function En(e,t){let n=Tn;if(Cn||document.hidden){n.acc=0,n.n=0;return}if(n.acc+=e,n.n++,n.acc<1)return;let r=n.n/n.acc;if(n.acc=0,n.n=0,n.skip)n.skip--;else if(t-n.capT>2e4&&(n.cap=9),n.from)r<n.was*1.08&&(n.s=n.from,n.lock=!0,n.skip=1),n.from=0;else if(r<35&&!n.lock&&n.s>.4)n.cap=Math.min(n.cap,n.s),n.capT=t,n.was=r,n.from=n.s,n.s=Math.max(.4,Math.min(n.s*.9,n.s*Math.sqrt(r/35)*.95)),n.good=0,n.skip=1;else if(r>58&&n.s<1){let e=Math.min(1,n.s/.8);++n.good>=4&&e<n.cap-.001&&(n.s=e,n.good=0,n.skip=1)}else n.good=0}function Dn(){xn||=_n(512,256,!1),yn||(yn=_n(1024,1024,!1),r.bindTexture(r.TEXTURE_2D,yn.tex),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR));let e=Math.min(devicePixelRatio||1,2)*q.res*Tn.s*(Cn?.3:1),t=Math.round(innerWidth*e),i=Math.round(innerHeight*e);(n.width!==t||n.height!==i)&&(n.width=t,n.height=i),gn(t,i),Sn(t,i);let a=Math.max(1,Math.round(t/4)),o=Math.max(1,Math.round(i/4));bn&&bn.w===a&&bn.h===o||(vn(bn),bn=_n(a,o,!1))}function On(e){let t=r.getAttribLocation(e,`aCorner`);return r.bindBuffer(r.ARRAY_BUFFER,T),r.enableVertexAttribArray(t),r.vertexAttribPointer(t,2,r.FLOAT,!1,0,0),a.vertexAttribDivisorANGLE(t,0),t}let $=Mt(0,0);function kn(e,n){r.uniform3fv(e.uLight,X),r.uniform3fv(e.uCol,ye()),r.uniform1f(e.uCool,1),r.uniform3fv(e.uRo,$.eye),r.uniform1f(e.uGlow,q.glow*Bt*(K.S<2.25?1-G((K.S-1.55)/.45):1-Ae)+q.glow*(Re+(1-Re)*Be*(t?.25:.5))),r.uniform1f(e.uWaveK,(K.S<2.25?G((K.S-1.6)/.33):1)*(1+.8*Fe)*(1-Le)),r.uniform1f(e.uSolid,Le),r.uniform1f(e.uFlash,Ie),r.uniform4fv(e[`uLampC[0]`],lt),r.uniform4fv(e[`uLampA[0]`],ut),r.uniform4fv(e[`uLampB[0]`],dt),r.uniform3fv(e[`uLampN[0]`],ft),r.uniform1f(e.uLampRound,+(q.lightMode>0)),r.uniform1f(e.uLaser,Me),r.uniform1f(e.uPulse,Ne),r.uniform1f(e.uFine,1),r.uniform1f(e.uHorizon,q.horizon),r.uniform1f(e.uFogOn,q.coreFog),r.uniform1f(e.uGlowMode,+(q.lightMode===3)),r.uniform4fv(e[`uImp[0]`],yt),r.uniform1i(e.uCaus,2),r.uniform1i(e.uFil,4),r.uniform1f(e.uOrbW,Ae*(1-Re)),r.uniform4f(e.uDropC,K.C[0],K.C[1],K.C[2],K.Rc),r.uniform1f(e.uFog,q.fog),r.uniform1f(e.uIor,q.ior),r.uniform1f(e.uDisp,q.disp),r.uniform1f(e.uAmb,q.amb),r.uniform1f(e.uSheen,q.sheen),r.uniform1f(e.uSoft,q.soft),r.uniform1f(e.uHalo,q.halo),r.uniform1f(e.uFloorY,R()),r.uniform1f(e.uGrid,q.grid),r.uniform1f(e.uFloorType,q.floorType),r.uniform1f(e.uTexAmt,q.tex),r.uniform1f(e.uTScale,q.tscale),r.uniform1f(e.uWMirror,q.wmirror),r.uniform1f(e.uWaterK,Ht),r.uniform1f(e.uWSpeed,q.wspeed),r.uniform1f(e.uWaves,q.waves*Ht),r.uniform4fv(e[`uRip[0]`],we),r.uniform1f(e.uNRip,Te),r.uniform1f(e.uRFade,q.floorType<.5?.12:.9),r.uniform1f(e.uSeed,q.seed*7.31),r.uniform1f(e.uGrain,q.grain),r.uniform1f(e.uExp,q.exp),r.uniform1f(e.uT,Z),r.uniform3fv(e.uRight,$.rt),r.uniform3fv(e.uUp,$.up),r.uniform3fv(e.uFwd,$.fwd)}function An(e){if(Cn=Pt&&document.body.classList.contains(`page`)&&performance.now()-(window.__pageT||0)>700,Cn&&(wn^=1)){requestAnimationFrame(An);return}let i=Math.min((e-ln)/1e3,.1);ln=e,Z+=i,un+=i*q.speed,En(i,e),Dn();let o=n.width/n.height;Ut=o;let s=4*kt,c=s*o;It(o);let l=1-Math.exp(-i/q.camLag);Wt+=(Y.x*q.camTurn*1.2-Wt)*l,Gt+=(-q.tilt+Y.y*q.camTurn*.9-Gt)*l,K.play&&(K.target=Math.min(3,K.target+i/8),K.target>=3&&(K.play=!1)),K.S+=(K.target-K.S)*(1-Math.exp(-i*1.5)),K.g=G(K.S),zt=K.S<1?G((K.S-.5)/.5):1-G((K.S-1)/.6),Ht=1-G((K.S-.3)/.6),Lt=t?.2*G((K.S-.5)/.5):0,Bt=1+zt*(q.inner-1),sn(),$=Mt(Wt,Gt);let u;{let e=q.camDist-qt-Rt,t=e*kt*2;u=[0,1,2].map(n=>$.eye[n]+$.fwd[n]*e+$.rt[n]*Y.x*t+$.up[n]*Y.y*t)}if(q.flyMode>.5){let e=$.eye,t=u[0]-e[0],n=u[1]-e[1],r=u[2]-e[2],a=Math.hypot(t,n,r);t/=a,n/=a,r/=a;let o=1e9;for(let i=0;i<ne;i++){let a=i*4;if(P[a+3]<.05)continue;let s=P[a]-e[0],c=P[a+1]-e[1],l=P[a+2]-e[2],u=s*t+c*n+l*r;if(u<.5)continue;let d=s-t*u,f=c-n*u,p=l-r*u,m=q.radius*(.5+k[i*4+3])*P[a+3];d*d+f*f+p*p<m*m*1.2&&u+m<o&&(o=u+m)}if(o<1e8){let a=o+q.behind;Kt+=(a-Kt)*(1-Math.exp(-i*6)),u=[e[0]+t*Kt,e[1]+n*Kt,e[2]+r*Kt]}else Kt=a}{$.eye;let e=R()+.12;u[1]<e&&(u[1]=e)}{let e=K.S<1?zt:1-Re;if(e>0)for(let t=0;t<3;t++)u[t]+=(K.C[t]-u[t])*e}{let e=Math.min(i,.05)/3;for(let t=0;t<3;t++)for(let t=0;t<3;t++)cn[t]+=((u[t]-X[t])*90-cn[t]*9.5)*e,X[t]+=cn[t]*e}{let e=Yt;Yt*=Math.exp(-i*14);let t=Xt[0],n=Xt[1];J.k=zt*q.blast*Math.max(0,Math.min(e,4)-.5),J.o=$.eye;let r=2*kt,a=[0,1,2].map(e=>$.fwd[e]+$.rt[e]*Y.x*r+$.up[e]*Y.y*r),o=Math.hypot(...a);J.d=a.map(e=>e/o);let s=[0,1,2].map(e=>$.rt[e]*t+$.up[e]*n),c=Math.hypot(...s)||1;J.m=s.map(e=>e/c)}let d=Nt(At(o,.1,50),$);r.bindFramebuffer(r.FRAMEBUFFER,dn),r.viewport(0,0,n.width,n.height),r.clearColor(0,0,0,1),r.clear(r.COLOR_BUFFER_BIT|r.DEPTH_BUFFER_BIT),Ae>.001&&(r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_2D,null),r.bindFramebuffer(r.FRAMEBUFFER,yn.fb),r.viewport(0,0,1024,1024),r.disable(r.DEPTH_TEST),r.disable(r.BLEND),r.useProgram(p.p),On(p.p),kn(p.U,o),r.drawArrays(r.TRIANGLES,0,6),r.bindFramebuffer(r.FRAMEBUFFER,dn),r.viewport(0,0,n.width,n.height)),r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_2D,yn.tex),r.generateMipmap(r.TEXTURE_2D),r.activeTexture(r.TEXTURE0),Ae>.001&&q.lightMode===3&&(r.activeTexture(r.TEXTURE4),r.bindTexture(r.TEXTURE_2D,null),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,xn.fb),r.viewport(0,0,512,256),r.disable(r.DEPTH_TEST),r.disable(r.BLEND),r.useProgram(S.p),On(S.p),kn(S.U,o),r.uniform1f(S.U.uFine,.3),r.drawArrays(r.TRIANGLES,0,6),r.bindFramebuffer(r.FRAMEBUFFER,dn),r.viewport(0,0,n.width,n.height)),r.activeTexture(r.TEXTURE4),r.bindTexture(r.TEXTURE_2D,xn.tex),r.activeTexture(r.TEXTURE0),Ae>.001&&q.lightMode!==3&&(r.activeTexture(r.TEXTURE3),r.bindTexture(r.TEXTURE_2D,null),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,bn.fb),r.viewport(0,0,bn.w,bn.h),r.disable(r.DEPTH_TEST),r.disable(r.BLEND),r.useProgram(x.p),On(x.p),kn(x.U,o),r.uniform2f(x.U.uRes,bn.w,bn.h),r.uniform1f(x.U.uTanHalf,kt),r.drawArrays(r.TRIANGLES,0,6),r.bindFramebuffer(r.FRAMEBUFFER,dn),r.viewport(0,0,n.width,n.height)),r.activeTexture(r.TEXTURE3),r.bindTexture(r.TEXTURE_2D,bn.tex),r.activeTexture(r.TEXTURE0),r.disable(r.DEPTH_TEST),r.disable(r.BLEND),r.useProgram(b.p),On(b.p),kn(b.U,o),r.uniform2f(b.U.uRes,n.width,n.height),r.uniform1i(b.U.uHaze,3),r.uniform1f(b.U.uTanHalf,kt),r.drawArrays(r.TRIANGLES,0,6);let f=q.count|0;{let e=0;for(let t=0;t<f;t++){let n=q.radius*(.5+k[t*4+3]);e+=n*n*n}K.Rp=Math.cbrt(e/.6)}K.S>.02&&q.motion<1.5&&(q.motion=2);let T=q.motion>1.5;T?_e(i*q.speed,un,c*1.05,s*1.05,2,f):(L=!1,Tt(i,un,c*1.05,s*1.05,2,f)),Ct(f,i),De(i,f),ct(i),gt(i);let E=[X[0],2*R()-X[1],X[2]],D=e=>{r.useProgram(v.p),On(v.p),kn(v.U,o),e&&r.uniform3fv(v.U.uLight,E);let t=r.getAttribLocation(v.p,`aSeed`);r.bindBuffer(r.ARRAY_BUFFER,Dt),r.enableVertexAttribArray(t),r.vertexAttribPointer(t,4,r.FLOAT,!1,0,0),a.vertexAttribDivisorANGLE(t,1),r.uniformMatrix4fv(v.U.uVP,!1,d),r.uniform3f(v.U.uCloudHalf,c*1.05,s*1.05,2),r.uniform1f(v.U.uTime,un),r.uniform1f(v.U.uChaos,q.chaos),r.uniform1f(v.U.uRad,q.radius),r.uniform1f(v.U.uFlocks,q.flocks),r.uniform1f(v.U.uFlockR,q.flockR),r.uniform1f(v.U.uAbs,+!!T),r.uniform1f(v.U.uMirror,+!!e),r.uniform1f(v.U.uRefl,q.refl);let n=r.getAttribLocation(v.p,`aDisp`);r.bindBuffer(r.ARRAY_BUFFER,Et),r.enableVertexAttribArray(n),r.vertexAttribPointer(n,4,r.FLOAT,!1,0,0),a.vertexAttribDivisorANGLE(n,1),r.uniform4f(v.U.uCore,K.C[0],K.C[1],K.C[2],K.Rc),r.uniform1f(v.U.uEnergy,q.energy),a.drawArraysInstancedANGLE(r.TRIANGLES,0,6,f),a.vertexAttribDivisorANGLE(t,0),r.disableVertexAttribArray(t),a.vertexAttribDivisorANGLE(n,0),r.disableVertexAttribArray(n)},O=new Float32Array(128),ee=G(K.Rc/Math.max(1e-4,.3*(K.Rf||1))),A=e=>{if(!(K.Rc>.004||K.nd>0))return;let i=K.C,a=R(),s=e?2*a-i[1]:i[1],c=K.drops;if(e){O.set(K.drops);for(let e=0;e<32;e++)O[e*4+1]=2*a-O[e*4+1];c=O}r.useProgram(h.p),On(h.p),kn(h.U,o),e&&r.uniform3fv(h.U.uLight,E),r.uniformMatrix4fv(h.U.uVP,!1,d),r.uniform2f(h.U.uRes,e?Q.w:n.width,e?Q.h:n.height),r.uniform1f(h.U.uTanHalf,kt),r.uniform4f(h.U.uCore,i[0],s,i[2],K.Rc),r.uniform4fv(h.U[`uDrops[0]`],c),r.uniform1f(h.U.uMirrorK,+!!e),r.uniform1f(h.U.uND,K.nd),r.uniform1f(h.U.uWaveAmp,q.lwaves),r.uniform1f(h.U.uForm,q.lightMode===3?.05:0),r.uniform1f(h.U.uCrumple,(q.lightMode===3?1.3:1)*(1+.6*Fe)),r.uniform1f(h.U.uFine,(q.lightMode===3?.3:1)*K.alone),r.uniform1f(h.U.uLiq,G(K.m*1.3)),r.uniform1f(h.U.uFuse,q.fuse),r.uniform1f(h.U.uEnergy,q.energy),r.uniform1f(h.U.uBound,K.bound),r.uniform3fv(h.U.uCurDir,He),r.uniform1f(h.U.uReveal,0),r.uniform1f(h.U.uMilk,ze*(t?.2:.35)+(t?.7:.9)*G(z/.6)),r.uniform1f(h.U.uFade,ee),r.drawArrays(r.TRIANGLES,0,6)},te=e=>{r.useProgram(y.p),On(y.p),kn(y.U,o),e&&(r.uniform3fv(y.U.uLight,E),r.uniform1f(y.U.uGlow,q.glow*.8*Bt)),r.uniformMatrix4fv(y.U.uVP,!1,d),r.uniform1f(y.U.uSize,.9),r.drawArrays(r.TRIANGLES,0,6)};if(r.bindBuffer(r.ARRAY_BUFFER,Et),r.bufferSubData(r.ARRAY_BUFFER,0,P.subarray(0,f*4)),q.refl>.001||q.floorType<.5){let e=Q.refl;if((q.refl>.001||Ht>.001)&&(r.bindFramebuffer(r.FRAMEBUFFER,Q.refl.fb),r.viewport(0,0,Q.w,Q.h),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT|r.DEPTH_BUFFER_BIT),r.enable(r.DEPTH_TEST),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),D(!0),A(!0),r.blendFuncSeparate(r.ONE,r.ONE,r.ZERO,r.ONE),r.depthMask(!1),te(!0),r.depthMask(!0),r.disable(r.BLEND),r.disable(r.DEPTH_TEST),q.rblur>.01)){let t=(e,t,n,i)=>{r.bindFramebuffer(r.FRAMEBUFFER,t.fb),r.useProgram(g.p),On(g.p),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,e.tex),r.uniform1i(g.U.uTex,0),r.uniform2f(g.U.uStep,n/Q.w,i/Q.h),r.drawArrays(r.TRIANGLES,0,6)};t(Q.refl,Q.a,q.rblur,0),t(Q.a,Q.b,0,q.rblur),t(Q.b,Q.a,q.rblur*.5,0),t(Q.a,Q.b,0,q.rblur*.5),e=Q.b}r.bindFramebuffer(r.FRAMEBUFFER,dn),r.viewport(0,0,n.width,n.height),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),r.useProgram(m.p),On(m.p),kn(m.U,o),r.uniform2f(m.U.uRes,n.width,n.height),r.uniform1f(m.U.uTanHalf,kt),r.uniform1f(m.U.uRefl,q.refl),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,e.tex),r.uniform1i(m.U.uBlur,1),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,Q.refl.tex),r.uniform1i(m.U.uSharp,0),r.drawArrays(r.TRIANGLES,0,6),r.disable(r.BLEND)}r.enable(r.DEPTH_TEST),D(!1);{let e=ee<.999;e&&(r.depthMask(!1),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_COLOR)),A(!1),e&&(r.disable(r.BLEND),r.depthMask(!0))}if(U.live){r.useProgram(w.p),kn(w.U,o),r.uniformMatrix4fv(w.U.uVP,!1,d),r.uniform1f(w.U.uScale,K.Rp*W*1.65*Ve),r.uniform1f(w.U.uNearK,t?.35:1),r.uniform1f(w.U.uUnf,Re),r.uniform1f(w.U.uBt,Z),r.uniform1f(w.U.uTail,t?.42:0),r.uniform1f(w.U.uRibK,Je),r.uniform1f(w.U.uBp,U.bp||0),r.uniform1f(w.U.uSpd,U.spd||0),r.uniform4fv(w.U[`uSp[0]`],V),r.uniform4fv(w.U[`uSs[0]`],H),r.uniform4fv(w.U[`uFp[0]`],B);{let e=K.Rp*1.65*Ve,t=V[0]-V[12],n=V[1]-V[13],i=V[2]-V[14],a=Math.hypot(t,n,i)||1,o=e*.03/a;r.uniform4f(w.U.uHeadC,(V[4]+V[8])/2+t*o,(V[5]+V[9])/2+n*o,(V[6]+V[10])/2+i*o,e*.27)}for(let e=0;e<8;e++)r.disableVertexAttribArray(e);let e=r.getAttribLocation(w.p,`aV`);r.bindBuffer(r.ARRAY_BUFFER,Ke),r.enableVertexAttribArray(e),r.vertexAttribPointer(e,1,r.FLOAT,!1,0,0),r.depthMask(!1),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_COLOR),r.uniform1f(w.U.uMirror,1),r.drawArrays(r.TRIANGLES,0,Ge),r.uniform1f(w.U.uMirror,0),r.drawArrays(r.TRIANGLES,0,Ge),r.disable(r.BLEND),r.depthMask(!0),r.disableVertexAttribArray(e)}r.depthMask(!1),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE),te(!1),Re>.01&&X[1]>R()&&(r.disable(r.DEPTH_TEST),te(!0),r.uniform1f(y.U.uGlow,q.glow*.35*Re),r.drawArrays(r.TRIANGLES,0,6),r.enable(r.DEPTH_TEST));let j=zt>.01&&K.S<1.6,M=Ae>.01&&q.lightMode===1,N=Re>.01;if(j||M||N){r.useProgram(C.p),On(C.p),kn(C.U,o),r.uniformMatrix4fv(C.U.uVP,!1,d),r.uniform1f(C.U.uDustMode,N?2:+!!j),r.uniform1f(C.U.uDustK,N?Re:zt*Bt),r.uniform1f(C.U.uBallR,K.Rp),r.uniform1f(C.U.uFocus,Math.hypot(X[0]-$.eye[0],X[1]-$.eye[1],X[2]-$.eye[2])),N?r.uniform4f(C.U.uDustC,K.C[0],K.C[1],K.C[2],1):j?r.uniform4f(C.U.uDustC,K.C[0],K.C[1]-K.Rp*2.2,K.C[2],K.Rp*1.9):r.uniform4f(C.U.uDustC,K.C[0],K.C[1],K.C[2],K.Rc);let e=r.getAttribLocation(C.p,`aSeed`);r.bindBuffer(r.ARRAY_BUFFER,ht),r.enableVertexAttribArray(e),r.vertexAttribPointer(e,4,r.FLOAT,!1,0,0),a.vertexAttribDivisorANGLE(e,1),a.drawArraysInstancedANGLE(r.TRIANGLES,0,6,N?130:400),a.vertexAttribDivisorANGLE(e,0),r.disableVertexAttribArray(e)}r.depthMask(!0),r.disable(r.BLEND),r.bindFramebuffer(r.FRAMEBUFFER,null),r.disable(r.DEPTH_TEST),r.useProgram(_.p),On(_.p),kn(_.U,o),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,fn),r.uniform1i(_.U.uTex,0),r.uniform1f(_.U.uNoise,q.noise),r.uniform1f(_.U.uGSize,q.gsize),r.uniform1f(_.U.uGFloor,q.gfloor),r.uniform1f(_.U.uGChroma,q.gchroma),r.uniform1f(_.U.uGFps,q.gfps),r.uniform1f(_.U.uLevels,q.levels),r.drawArrays(r.TRIANGLES,0,6),requestAnimationFrame(An)}f(()=>requestAnimationFrame(An))}var a=document.documentElement,o=(e,t=document)=>[...t.querySelectorAll(e)],s=matchMedia(`(hover:none)`).matches,c=matchMedia(`(prefers-reduced-motion:reduce)`).matches,l=-999,u=-999,d=-1,f=0,p=document.getElementById(`page`),m=()=>document.body.classList.contains(`page`),h=document.getElementById(`notes`);for(let e of[p,h])for(let t=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);t.nextNode();){let n=t.currentNode;if(!n.data.trim())continue;let r=n.parentElement;if(r.closest(`svg,.media,script,style`))continue;let i=getComputedStyle(r).color;for(;getComputedStyle(r).display.startsWith(`inline`)&&r!==e;)r.dataset.litIn=``,r=r.parentElement;r.hasAttribute(`data-lit`)||(r.style.setProperty(`--base`,i),r.dataset.lit=``)}var g=o(`#titles .ttl span`);for(let e of g)e.style.setProperty(`--base`,`#ECEBE6`),e.dataset.lit=``;g.push(...o(`[data-lit]`,h));for(let e of o(`#hint span`))e.style.setProperty(`--base`,`#a6b0be`),e.dataset.lit=``,g.push(e);var _=o(`[data-lit],[data-light]`,p);function v(){a.style.setProperty(`--gx`,l+`px`),a.style.setProperty(`--gy`,u+`px`);let e=m()?_:g,t=e.map(e=>e.getBoundingClientRect());e.forEach((e,n)=>{let r=t[n];r.bottom<-500||r.top>innerHeight+500||(e.style.setProperty(`--mx`,l-r.left+`px`),e.style.setProperty(`--my`,u-r.top+`px`))})}addEventListener(`pointermove`,e=>{s||(l=e.clientX,u=e.clientY,v(),m()&&(D(),O.classList.contains(`on`)&&ae()))});var y=e=>{let t=e.touches[0];f=e.touches.length,t&&!m()&&(l=t.clientX,u=t.clientY,v())};for(let e of[`touchstart`,`touchmove`,`touchend`,`touchcancel`])addEventListener(e,y,{passive:!0});var b=()=>{s&&(l=innerWidth*(.5+.4*Math.sin(p.scrollTop/190)),u=innerHeight*.46),v()};p.addEventListener(`scroll`,()=>{b(),D(),ve()},{passive:!0});function x(e){let t=e.textContent,n=+t.replace(/\D/g,``),r=performance.now();c||(function i(a){let o=Math.min(1,(a-r)/1400),s=Math.round(n*(1-(1-o)**3));e.textContent=o<1?s.toLocaleString(`en-US`):t,o<1&&requestAnimationFrame(i)})(r)}var S=new IntersectionObserver(e=>{for(let t of e)t.isIntersecting&&(t.target.classList.add(`in`),o(`[data-count]`,t.target).forEach(x),S.unobserve(t.target))},{threshold:.15,rootMargin:`0px 0px -8% 0px`});o(`.rise,.plate`).forEach(e=>S.observe(e));var C=0,w=performance.now();(function e(t){if(C++,t-w>=1e3){let e=Math.round(C*1e3/(t-w));o(`.fps`).forEach(t=>t.textContent=e),C=0,w=t}if(s&&!m()&&window.__S){let e=window.__S();e!==d&&(d=e,f||(l=innerWidth*(.5+.45*Math.sin(e*6.283+.6)),u=innerHeight*.13,v()))}requestAnimationFrame(e)})(w);var T=`http://www.w3.org/2000/svg`;for(let e of o(`.plate .fig`)){let t=e.querySelector(`.media`);o(`.call`,e).forEach((n,r)=>{n.style.setProperty(`--i`,r);let i=document.createElementNS(T,`g`);i.style.setProperty(`--i`,r),i.innerHTML=`<path pathLength="1"/><circle r="3.5"/>`,e.querySelector(`svg`).append(i),n._g=i;let a=document.createElement(`i`);a.className=`n`,a.textContent=`0`+(r+1),n.prepend(a);let c=document.createElement(`button`);c.type=`button`,c.className=`dot`,c.textContent=r+1;let l=document.createElement(`span`);l.className=`lb`,l.textContent=n.querySelector(`b`).textContent,c.append(l),c.setAttribute(`aria-label`,l.textContent),c.style.left=n.dataset.x+`%`,c.style.top=n.dataset.y+`%`,t.append(c),n._d=c;let u=()=>{if(o(`.call`,e).forEach(e=>{let t=e===n&&!n.classList.contains(`hot`);e.classList.toggle(`hot`,t),e._d.classList.toggle(`hot`,t)}),c.classList.contains(`hot`)){if(c.classList.remove(`r`),l.style.whiteSpace=l.style.width=``,l.getBoundingClientRect().right<=innerWidth-8)return;let e=c.getBoundingClientRect(),t=innerWidth-8-e.right-8,n=e.left-8-8;n>t&&c.classList.add(`r`),l.getBoundingClientRect().width>Math.max(n,t)&&(l.style.whiteSpace=`normal`,l.style.width=Math.max(n,t)+`px`)}};s&&(n.addEventListener(`click`,u),c.addEventListener(`click`,u))})}function E(){for(let e of o(`.plate .fig`)){let t=e.getBoundingClientRect(),n=e.querySelector(`.media`).getBoundingClientRect();for(let r of o(`.call`,e)){let e=r.getBoundingClientRect(),i=n.left-t.left+n.width*r.dataset.x/100,a=n.top-t.top+n.height*r.dataset.y/100,o=e.top-t.top+9,s=e.left<n.left,c=s?e.right-t.left+10:e.left-t.left-10,l=s?n.left-t.left-18:n.right-t.left+18;r._g.firstChild.setAttribute(`d`,`M${i} ${a}L${l} ${o}L${c} ${o}`),r._g.lastChild.setAttribute(`cx`,i),r._g.lastChild.setAttribute(`cy`,a),r._p=[t.left+i,t.top+a+p.scrollTop]}}}addEventListener(`load`,E),addEventListener(`resize`,E),document.fonts.ready.then(E),setTimeout(E,1500);function D(){if(!s)for(let e of o(`.call`)){if(!e._p)continue;let t=e.getBoundingClientRect(),n=Math.min(Math.hypot(l-e._p[0],u-(e._p[1]-p.scrollTop)),Math.hypot(l-(t.left+t.width/2),u-(t.top+20)))<170;e.classList.toggle(`hot`,n),e._g.classList.toggle(`hot`,n)}}var O=document.getElementById(`peek`),k=`cubic-bezier(.2,.7,.1,1)`,ee=e=>1-(1-e)**4,A=(e,t,n)=>e+(t-e)*n,te=0,j=0,M=0,ne=0,N=0,P=()=>{O.style.setProperty(`--qx`,te+`px`),O.style.setProperty(`--qy`,j+`px`),O.style.setProperty(`--qa`,M+`deg`)},re=()=>{te=l,j=u,M=0,P()};function ie(e){let t=Math.min(.05,ne?(e-ne)/1e3:.016);ne=e;let n=1-Math.exp(-t*16),r=l-te;te+=r*n,j+=(u-j)*n,M+=(Math.max(-5,Math.min(5,r*.03))-M)*n,P(),Math.abs(l-te)+Math.abs(u-j)>.3||Math.abs(M)>.02?requestAnimationFrame(ie):N=0}function ae(){N||(N=1,ne=0,requestAnimationFrame(ie))}var oe=[document.createElement(`i`),document.createElement(`i`)];oe[0].className=`a`,O.append(...oe);var se=new Map,ce=e=>{if(!se.has(e)){let t=new Image;t.src=e,se.set(e,t.decode().catch(()=>{}))}return se.get(e)},le=null,F=0;function I(e){e.open||(le=e,clearTimeout(F),ce(e.dataset.img).then(()=>{if(le!==e)return;let[t,n]=oe[0].classList.contains(`a`)?oe:[oe[1],oe[0]];O.classList.contains(`on`)?(n.style.backgroundImage=`url(${e.dataset.img})`,n.classList.add(`a`),t.classList.remove(`a`)):(t.style.backgroundImage=`url(${e.dataset.img})`,n.classList.remove(`a`),re(),O.classList.add(`on`))}))}function ue(e,t){let n=O.getBoundingClientRect(),r=document.createElement(`div`);t.classList.add(`fly`),O.classList.remove(`on`),r.style.cssText=`position:fixed;z-index:9;pointer-events:none;border-radius:2px;background:#0b0d10 url(${e.dataset.img}) center/cover;box-shadow:0 30px 80px rgba(0,0,0,.6)`,document.body.append(r);let i=performance.now();(function e(a){let o=Math.min(1,(a-i)/250),s=ee(o),c=t.getBoundingClientRect();if(r.style.left=A(n.left,c.left,s)+`px`,r.style.top=A(n.top,c.top,s)+`px`,r.style.width=A(n.width,c.width,s)+`px`,r.style.height=A(n.height,c.height,s)+`px`,r.style.boxShadow=`0 ${30*(1-s)}px ${80*(1-s)}px rgba(0,0,0,${.6*(1-s)})`,o<1)return requestAnimationFrame(e);t.classList.replace(`fly`,`landed`),r.remove();let l=t.querySelector(`canvas`);l&&(l.style.transition=`none`,l.style.opacity=0,l.offsetWidth,l.style.transition=``,l.style.opacity=1),dispatchEvent(new Event(`depth:pump`))})(i)}function L(e,t,n){let r=t.getBoundingClientRect(),i=n.getBoundingClientRect(),a=e.closest(`.idx`).matches(`:hover`),o=312.8,s=195.5,c=a?{left:l+28+170-o/2,top:u-s/2,width:o,height:s}:{left:i.left+i.width*.3,top:i.top+i.height/2-20,width:120,height:40},d=document.createElement(`div`);return t.classList.add(`fly`),d.style.cssText=`position:fixed;z-index:9;pointer-events:none;border-radius:2px;background:#0b0d10 url(${e.dataset.img}) center/cover`,document.body.append(d),new Promise(e=>{let t=performance.now();(function n(i){let o=Math.min(1,(i-t)/250),s=ee(o);if(d.style.left=A(r.left,c.left,s)+`px`,d.style.top=A(r.top,c.top,s)+`px`,d.style.width=A(r.width,c.width,s)+`px`,d.style.height=A(r.height,c.height,s)+`px`,d.style.opacity=a?1:1-s,d.style.boxShadow=`0 ${30*s}px ${80*s}px rgba(0,0,0,${.6*s})`,o<1)return requestAnimationFrame(n);e(d)})(t)})}function de(e,t,n,r,i){let a=getComputedStyle(e),o=a.paddingTop,s=a.paddingBottom,c=e.getBoundingClientRect().height;e.style.overflow=`hidden`;let l={height:`0px`,paddingTop:`0px`,paddingBottom:`0px`},u={height:c+`px`,paddingTop:o,paddingBottom:s},d=e.animate([{...t?u:l,...i[0]},{...t?l:u,...i[1]}],{duration:r,easing:k,fill:`both`});return d.finished.catch(()=>{}).then(()=>{d.cancel(),e.style.overflow=``})}var fe=0;o(`details.w`).forEach(e=>{let t=e.querySelector(`summary`),n=e.querySelector(`.body`);t.addEventListener(`pointerenter`,()=>{clearTimeout(F),e.open?(le=null,O.classList.remove(`on`)):e.dataset.img&&I(e)}),t.addEventListener(`pointerleave`,()=>{le=null,F=setTimeout(()=>O.classList.remove(`on`),90)}),t.addEventListener(`click`,r=>{if(r.preventDefault(),fe)return;if(c){e.open=!e.open;return}fe=1;let i=n.querySelector(`.pic`),a=!s&&!e.open&&i&&O.classList.contains(`on`);if(!e.open)e.open=!0,a&&ue(e,i),de(n,0,1,280,[{opacity:0},{opacity:1}]).then(()=>{fe=0,E()});else{let r=!s&&i&&l>=0?L(e,i,t):0;Promise.all([de(n,1,0,260,[{opacity:1,transform:`none`},{opacity:0,transform:`translateY(-10px)`}]),r]).then(([,n])=>{if(e.open=!1,i&&i.classList.remove(`landed`,`fly`),fe=0,E(),v(),!n)return;let r=t.getBoundingClientRect();if(l>=r.left&&l<=r.right&&u>=r.top&&u<=r.bottom){le=e,clearTimeout(F);let t=oe[0].classList.contains(`a`)?oe[0]:oe[1];t.style.backgroundImage=`url(${e.dataset.img})`,re(),O.style.transition=`none`,O.classList.add(`on`),O.offsetWidth,O.style.transition=``,n.remove()}else n.style.transition=`opacity .15s`,n.style.opacity=0,setTimeout(()=>n.remove(),170)})}let o=()=>{fe&&(E(),requestAnimationFrame(o))};o()}),e.addEventListener(`toggle`,()=>{e.open&&O.classList.remove(`on`),E(),v()})}),o(`details.d`).forEach(e=>{let t=e.querySelector(`summary`),n=e.querySelector(`dl`),r=0;e.addEventListener(`toggle`,()=>{o(`[data-count]`,e).forEach(x),E(),v()}),t.addEventListener(`click`,t=>{if(t.preventDefault(),r)return;if(c){e.open=!e.open;return}r=1;let i=!e.open,a=()=>{r&&(E(),requestAnimationFrame(a))};i&&(e.open=!0),a(),de(n,+!i,+!!i,i?550:400,i?[{opacity:0,transform:`translateY(-6px)`},{opacity:1,transform:`none`}]:[{opacity:1,transform:`none`},{opacity:0,transform:`translateY(-6px)`}]).then(()=>{i||(e.open=!1),r=0,E(),v()})})});var pe=[[`about`,`About`],[`work`,`Work`],...o(`.plate`).map((e,t)=>[e.id,`Pl. 0${t+1} — ${e.dataset.name}`]),[`index`,`More work`],[`rec`,`Recognition`],[`xp`,`Experience`],[`made`,`How this page is made`],[`contact`,`Contact`]].map(([e,t])=>[document.getElementById(e),t,e]),me=o(`#rail a[data-s]`),he=document.getElementById(`where`),ge=document.getElementById(`where2`),_e=``;function ve(){let e=pe[0];for(let t of pe)t[0].getBoundingClientRect().top<innerHeight*.45&&(e=t);if(e[2]===_e)return;_e=e[2],he.textContent=ge.textContent=e[1];let t=pe.map(e=>e[2]),n=t.indexOf(_e),r=null;for(let e of me)t.indexOf(e.dataset.s)<=n&&(r=e);me.forEach(e=>e.classList.toggle(`on`,e===r||e.dataset.s===`work`&&/^p\d/.test(_e)))}ve();var ye=document.getElementById(`bar`);ye.onclick=()=>{let e=document.body.classList.toggle(`menu`);ye.setAttribute(`aria-expanded`,e),ye.lastChild.textContent=e?`Close`:`Menu`},o(`#sheet a`).forEach((e,t,n)=>{e.style.setProperty(`--i`,t),e.style.setProperty(`--n`,n.length)}),o(`#sheet a`).forEach(e=>e.addEventListener(`click`,()=>{document.body.classList.remove(`menu`),ye.lastChild.textContent=`Menu`}));function be(){m()||(_e=``,R.style.opacity=1,window.__pageT=performance.now(),p.scrollTop=0,document.body.classList.add(`page`),b(),setTimeout(()=>{E(),ve(),b()},950))}function xe(e){Se()||(m()&&(window.__pageT=performance.now(),document.body.classList.remove(`page`,`menu`),De=``),e!=null&&window.__goto&&window.__goto(e))}addEventListener(`page:open`,be);var Se=()=>a.classList.contains(`nofilm`);addEventListener(`nofilm`,be);var Ce=document.getElementById(`cue`),we=matchMedia(`(max-width:820px),(hover:none) and (orientation:portrait)`),Te=[`Background`,`Measurement`,`Decisions`,`Practice`],Ee=()=>window.__stage?window.__stage():3;Ce.onclick=()=>{let e=Ee();e<3?window.__goto(e+1):be()};var De=``;function Oe(){if(m())return;let e=Ee(),t=we.matches+`/`+e;t!==De&&(De&&Ce.firstChild.animate&&!matchMedia(`(prefers-reduced-motion:reduce)`).matches&&Ce.firstChild.animate([{opacity:0,transform:`translateY(8px)`},{opacity:1,transform:`none`}],{duration:420,easing:`cubic-bezier(.2,.7,.2,1)`}),De=t,Ce.firstChild.textContent=e<3?`Next — `+Te[e+1]:`See the work`,Ce.setAttribute(`aria-label`,Ce.firstChild.textContent),ge.textContent=Te[e],R.style.opacity=e>0?1:.35)}var R=document.getElementById(`prev`),ke=document.querySelector(`meta[name=theme-color]`);new MutationObserver(()=>{ke.content=m()?`#070707`:`#0a0f18`}).observe(document.body,{attributes:!0,attributeFilter:[`class`]}),R.onclick=()=>{m()?xe(Ee()):window.__goto(Math.max(0,Ee()-1))};var Ae=[[[16,23,34],[7,10,16]],[[17,23,32],[9,13,18]],[[2,3,4],[1,1,2]],[[21,33,46],[5,7,11]]],je=``,Me=!1;function Ne(){let e=document.documentElement,t=document.body;if(m()||!window.__S){Me&&(Me=!1,je=``,e.style.backgroundColor=t.style.backgroundColor=``);return}let n=Math.max(0,Math.min(3,window.__S())),r=Math.min(2,Math.floor(n)),i=n-r,a=i*i*(3-2*i),o=e=>`rgb(`+[0,1,2].map(t=>Math.round(Ae[r][e][t]+(Ae[r+1][e][t]-Ae[r][e][t])*a)).join(`,`)+`)`,s=o(0);s!==je&&(je=s,Me=!0,ke.content=s,e.style.backgroundColor=t.style.backgroundColor=o(1))}var Pe=document.getElementById(`hint`),Fe=0;function Ie(){let e=window.__S&&!m()?window.__S():.5,t=performance.now();if(Math.abs(e-Math.round(e))>.08)Fe=0,Pe.classList.remove(`on`);else if(!Fe)Fe=t;else if(t-Fe>2e3&&!Pe.classList.contains(`on`)){if(Pe.getAnimations)for(let e of Pe.getAnimations({subtree:!0}))e.currentTime=0;Pe.classList.add(`on`)}}var Le=o(`#prog b`),Re=o(`#rail a.film`);(function e(){if(Ne(),Re.forEach((e,t)=>e.classList.toggle(`on`,!m()&&t===Ee())),window.__S){let e=m()?4*p.scrollTop/Math.max(1,p.scrollHeight-p.clientHeight)-1:window.__S();Le.forEach((t,n)=>t.style.width=Math.max(0,Math.min(1,e-n+1))*100+`%`)}Oe(),Ie(),requestAnimationFrame(e)})(),o(`#sheet a:not([data-film]),#rail a[data-s]`).forEach(e=>e.addEventListener(`click`,t=>{if(m())return;t.preventDefault(),be();let n=document.querySelector(e.getAttribute(`href`));p.style.scrollBehavior=`auto`,p.scrollTop=n.getBoundingClientRect().top-p.getBoundingClientRect().top,p.style.scrollBehavior=``,De=``})),document.addEventListener(`click`,e=>{let t=e.target.closest&&e.target.closest(`a[href^="#"]`);if(!t||t.hasAttribute(`data-film`)||(e.preventDefault(),!m()))return;let n=document.querySelector(t.getAttribute(`href`));n&&p.scrollTo({top:p.scrollTop+n.getBoundingClientRect().top-p.getBoundingClientRect().top,behavior:matchMedia(`(prefers-reduced-motion:reduce)`).matches?`auto`:`smooth`})});var ze=0;p.addEventListener(`wheel`,e=>{p.scrollTop>0||e.deltaY>0?ze=0:(ze+=e.deltaMode===1?e.deltaY*33:e.deltaY,ze<-160&&performance.now()-(window.__pageT||0)>900&&(ze=0,xe()))},{passive:!0});var Be=null;p.addEventListener(`touchstart`,e=>{Be=p.scrollTop<=0?e.touches[0].clientY:null},{passive:!0}),p.addEventListener(`touchend`,e=>{Be!==null&&p.scrollTop<=0&&e.changedTouches[0].clientY-Be>90&&xe()},{passive:!0}),addEventListener(`keydown`,e=>{m()&&(e.key===`Escape`||(e.key===`ArrowUp`||e.key===`PageUp`)&&p.scrollTop<=0)&&xe()}),o(`a[data-film]`).forEach(e=>e.addEventListener(`click`,t=>{t.preventDefault(),xe(e.classList.contains(`who`)&&!m()?0:+e.dataset.film)}));var z=0,Ve=0,He=e=>{for(let t of e)z+=t.transferSize===void 0?t.encodedBodySize||0:t.transferSize;Ve||=requestAnimationFrame(()=>{Ve=0,o(`.kb`).forEach(e=>e.textContent=Math.round(z/1024)+` KB`)})};He(performance.getEntriesByType(`navigation`));try{new PerformanceObserver(e=>He(e.getEntries())).observe({type:`resource`,buffered:!0})}catch{He(performance.getEntriesByType(`resource`))}for(let e of[`gesturestart`,`gesturechange`,`gestureend`])addEventListener(e,e=>{m()||e.preventDefault()},{passive:!1});if(addEventListener(`touchmove`,e=>{e.touches.length>1&&!m()&&e.preventDefault()},{passive:!1}),we.matches&&window.__goto){let e=()=>(m()?`p`:``)+Ee(),t=e();history.replaceState({s:Ee(),p:m()},``),(function n(){let r=e();r!==t&&(t=r,history.pushState({s:Ee(),p:m()},``)),requestAnimationFrame(n)})(),addEventListener(`popstate`,e=>{let n=e.state;n&&(t=(n.p?`p`:``)+n.s,n.p?m()||(window.__goto(n.s),be()):xe(n.s),De=``,Oe())}),addEventListener(`pageshow`,()=>{De=``,Oe()})}{let e=new IntersectionObserver(t=>{if(m()){for(let n of t)if(n.isIntersecting){let t=n.target;t.style.backgroundImage=`url(${t.dataset.bg})`,e.unobserve(t)}}},{root:p,rootMargin:`100% 0px`}),t=()=>{if(e.disconnect(),m())for(let t of o(`[data-bg]`))t.style.backgroundImage||e.observe(t)};new MutationObserver(t).observe(document.body,{attributes:!0,attributeFilter:[`class`]}),t()}for(let e of o(`details.w`))e.addEventListener(`toggle`,()=>{for(let t of o(`img[data-src]`,e))t.src=t.dataset.src,t.removeAttribute(`data-src`)});Se()&&be();for(let e of o(`[data-copy]`)){let t=e.textContent,n=0;e.addEventListener(`click`,async()=>{let r=e.dataset.copy;try{await navigator.clipboard.writeText(r)}catch{let e=document.createElement(`textarea`);e.value=r,e.style.cssText=`position:fixed;opacity:0`,document.body.append(e),e.select(),document.execCommand(`copy`),e.remove()}e.textContent=`Copied`,clearTimeout(n),n=setTimeout(()=>e.textContent=t,1600)})}var Ue=matchMedia(`(hover:none)`).matches,B=document.getElementById(`page`),V=()=>document.body.classList.contains(`page`),H=.05,U=1.075,We=120,Ge=Ue?1.5:2,Ke=document.createElement(`canvas`),W=!matchMedia(`(prefers-reduced-motion:reduce)`).matches&&(Ke.getContext(`webgl2`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0})||Ke.getContext(`webgl`,{alpha:!1,antialias:!1,preserveDrawingBuffer:!0})),qe=0;Ke.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),qe=1;for(let e of boxes)e.cv.style.opacity=0});var Je,Ye,Xe,Ze,Qe,$e=!1,et=W&&((e,t)=>{let n=W.createShader(e);return W.shaderSource(n,t),W.compileShader(n),n}),tt=`precision highp float;varying vec2 v;uniform sampler2D c,d;uniform vec2 k,o;
void main(){vec2 u=(v-.5)*k/${U.toFixed(3)}+.5,q=u;
  for(int i=0;i<7;i++)q=u+(texture2D(d,vec2(q.x,1.-q.y)).r-.5)*o;   // textures are uploaded as they come, so y is flipped here
  gl_FragColor=vec4(texture2D(c,vec2(clamp(q.x,0.,1.),1.-clamp(q.y,0.,1.))).rgb,1.);}`,nt=`precision highp float;varying vec2 v;uniform sampler2D c;uniform vec2 k;uniform float s,t;
vec3 at(vec2 q){return texture2D(c,vec2(clamp(q.x,0.,1.),1.-clamp(q.y,0.,1.))).rgb;}
void main(){vec2 u=(v-.5)*k+.5;float a=abs(s),sg=s<0.?-1.:1.;
  float n=sin(u.x*7.+t*1.3+sin(u.y*5.-t))*.5+sin(u.x*17.-u.y*9.+t*2.1)*.25+sin(u.y*23.+u.x*4.-t*1.7)*.15;   // a few slow waves: the flow field
  vec2 q0=u+vec2(n*.022*a,n*.1*a);vec3 acc=vec3(0.);float L=.32*a,ch=.01*a;
  for(int i=0;i<8;i++){float f=float(i)/7.;vec2 q=q0-vec2(0.,sg*L*f);   // taps trail behind the motion
    acc+=vec3(at(q+vec2(ch*.5,ch)).r,at(q).g,at(q-vec2(ch*.5,ch)).b);}
  vec3 col=acc/8.;
  float ph=dot(col,vec3(.299,.587,.114))*1.8+n*.5+u.y*1.2+t*.1,f3=fract(ph)*3.;   // thin film: cyan, lilac, peach, round and round, never a rainbow
  vec3 A=vec3(.643,.871,1.),B=vec3(.776,.678,1.),C=vec3(1.,.776,.627);
  vec3 tint=f3<1.?mix(A,B,f3):f3<2.?mix(B,C,f3-1.):mix(C,A,f3-2.);
  float l=dot(col,vec3(.299,.587,.114));vec3 T=tint*(l/max(dot(tint,vec3(.299,.587,.114)),.2));   // the tint takes the picture's own light, so a hard flick never washes out to white
  col=mix(col,min(T,vec3(1.)),min(1.,a*1.6)*.5);
  gl_FragColor=vec4(col,1.);}`,rt=()=>(Je=W.createProgram(),W.attachShader(Je,et(W.VERTEX_SHADER,`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`)),W.attachShader(Je,et(W.FRAGMENT_SHADER,Ue?nt:tt)),W.linkProgram(Je),W.getProgramParameter(Je,W.LINK_STATUS)?($e=typeof WebGL2RenderingContext<`u`&&W instanceof WebGL2RenderingContext,W.useProgram(Je),W.bindBuffer(W.ARRAY_BUFFER,W.createBuffer()),W.bufferData(W.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),W.STATIC_DRAW),W.enableVertexAttribArray(0),W.vertexAttribPointer(0,2,W.FLOAT,!1,0,0),W.uniform1i(W.getUniformLocation(Je,`c`),0),Ue||W.uniform1i(W.getUniformLocation(Je,`d`),1),Ye=W.getUniformLocation(Je,`k`),Xe=W.getUniformLocation(Je,`o`),Ze=W.getUniformLocation(Je,`s`),Qe=W.getUniformLocation(Je,`t`),1):0);if(W&&rt()){let e=new Map;function t(e,t,n){let r=W.createTexture();return W.activeTexture(W.TEXTURE0+t),W.bindTexture(W.TEXTURE_2D,r),W.texImage2D(W.TEXTURE_2D,0,W.RGBA,W.RGBA,W.UNSIGNED_BYTE,e),n&&W.generateMipmap(W.TEXTURE_2D),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MIN_FILTER,n?W.LINEAR_MIPMAP_LINEAR:W.LINEAR),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MAG_FILTER,W.LINEAR),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_S,W.CLAMP_TO_EDGE),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_T,W.CLAMP_TO_EDGE),r}let n=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=URL.createObjectURL(e)}),r=e=>fetch(e).then(e=>e.blob()).then(e=>self.createImageBitmap?createImageBitmap(e).catch(()=>n(e)):n(e)),i=n=>(e.has(n)||e.set(n,Promise.all([r(n),Ue?0:r(n.replace(`.webp`,`-depth.webp`))]).then(([e,n])=>({c:t(e,0,$e),d:n?t(n,1,!1):null,w:e.naturalWidth||e.width,h:e.naturalHeight||e.height})).catch(()=>null)),e.get(n)),a=e=>e.dataset.depth||e.dataset.smear||e.querySelector(`[data-bg]`)?.dataset.bg,o=[...B.querySelectorAll(Ue?`[data-light],[data-smear]`:`[data-light],[data-depth]`)].filter(a).map(e=>{let t=document.createElement(`canvas`);return t.setAttribute(`aria-hidden`,`true`),t.style.cssText=`position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;transition:opacity ${We}ms`,{e,cv:t,x:t.getContext(`2d`,{alpha:!1}),T:null,vis:!1,on:!1}}),s=0,c=0,l=0,u=0,d=0,f=0,p=0;function m(e,t,n){if(qe)return;let r=e.e.getBoundingClientRect(),i=Math.min(Ge,devicePixelRatio||1),a=Math.round(r.width*i),o=Math.round(r.height*i);if(!a||!o)return;(Ke.width<a||Ke.height<o)&&(Ke.width=Math.max(Ke.width,a),Ke.height=Math.max(Ke.height,o)),(e.cv.width!==a||e.cv.height!==o)&&(e.cv.width=a,e.cv.height=o),W.viewport(0,0,a,o);let s=r.width/r.height,c=e.T.w/e.T.h,l=s>c?1:s/c,u=s>c?c/s:1;W.uniform2f(Ye,l,u),W.activeTexture(W.TEXTURE0),W.bindTexture(W.TEXTURE_2D,e.T.c),Ue?(W.uniform1f(Ze,p),W.uniform1f(Qe,performance.now()/1e3%1e3)):(W.uniform2f(Xe,-t*H*l,-n*H*.7*u),W.activeTexture(W.TEXTURE1),W.bindTexture(W.TEXTURE_2D,e.T.d)),W.drawArrays(W.TRIANGLES,0,3),e.x.drawImage(Ke,0,Ke.height-o,a,o,0,0,a,o)}function h(){for(let e of o)e.on&&e.vis&&m(e,s,c)}function g(e){let t=e.e;t.insertBefore(e.cv,t.querySelector(`.dot`)),e.on=!0,m(e,s,c),e.cv.offsetWidth,e.cv.style.opacity=1}function _(){if(V())for(let e of o)!e.on&&e.vis&&e.T&&!e.e.classList.contains(`fly`)&&g(e)}let v=new IntersectionObserver(e=>{for(let t of e){let e=o.find(e=>e.e===t.target);e.vis=t.isIntersecting}y(),_(),Ue&&T()},{root:B,rootMargin:`100% 0px`});for(let e of o)v.observe(e.e);let y=()=>{if(V())for(let t of o)t.vis&&!t.T&&!t.loading&&(t.loading=1,i(a(t.e)).then(n=>{t.T=n,n||(e.delete(a(t.e)),t.loading=0),_()}))};function b(e){d=0;let t=1-Math.exp(-Math.min(.05,(e-f)/1e3||.016)*3.5);f=e,s+=(l-s)*t,c+=(u-c)*t,h(),Math.abs(l-s)+Math.abs(u-c)>.002&&(d=requestAnimationFrame(b))}let x=B.scrollTop,S=0,C=0;function w(e){d=0;let t=Math.min(.05,(e-C)/1e3||.016);C=e;let n=B.scrollTop-x;x=B.scrollTop,S=Math.abs(n)<300?S*.6+n*.4:0;let r=Math.max(-1,Math.min(1,S/28));p+=(r-p)*(1-Math.exp(-t*(Math.abs(r)>Math.abs(p)?20:8)));let i=Math.abs(p)>.003||Math.abs(S)>.2;i||(p=0),h(),i&&(d=requestAnimationFrame(w))}function T(){d||=Ue?(C=performance.now(),requestAnimationFrame(w)):(f=performance.now(),requestAnimationFrame(b))}Ue?B.addEventListener(`scroll`,T,{passive:!0}):addEventListener(`pointermove`,e=>{l=Math.max(-1,Math.min(1,(e.clientX-innerWidth/2)/(innerWidth/2))),u=-Math.max(-1,Math.min(1,(e.clientY-innerHeight/2)/(innerHeight/2))),T()},{passive:!0}),addEventListener(`resize`,()=>{_(),T()}),addEventListener(`depth:pump`,()=>{_(),T()}),new MutationObserver(()=>{y(),_(),T()}).observe(document.body,{attributes:!0,attributeFilter:[`class`]}),Ke.addEventListener(`webglcontextrestored`,()=>{if(rt()){e.clear();for(let e of o)e.T=null,e.loading=0,e.on=!1,e.cv.style.opacity=0;qe=0,y(),_(),T()}}),document.addEventListener(`visibilitychange`,()=>{document.hidden||T()}),addEventListener(`pageshow`,()=>T())}
// At the start of the final chapter, Back returns to the enclosing exhibition.
document.getElementById("prev").addEventListener("click", event => {
  if (window.parent !== window && !document.body.classList.contains("page") && (window.__stage?.() ?? 0) === 0) {
    event.stopImmediatePropagation();
    window.parent.postMessage("portfolio:return-to-gallery", location.origin);
  }
}, true);
