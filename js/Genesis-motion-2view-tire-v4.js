/* Genesis 2-view TIRE DUST V4. 48-frame tire/rim atlases + persistent road-contact dust. */
(function(global){
'use strict';
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), mix=(a,b,t)=>a+(b-a)*t, TAU=2*Math.PI;

function image(url){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Cannot load '+url));i.src=url;});}
class Wheel{
 constructor(meta,atlas){this.w=meta;this.atlas=atlas;this.lastFrame=0;const a=meta.atlas;if(!a||atlas.naturalWidth!==a.cols*a.width||atlas.naturalHeight!==a.rows*a.height)throw Error('Invalid wheel atlas: '+meta.part);}
 frameAt(angle){const n=this.w.atlas.frames;const k=Math.round(angle/TAU*n);return ((k % n)+n)%n;}
 draw(ctx,angle){const w=this.w,a=w.atlas,R=w.rect,k=this.frameAt(angle);this.lastFrame=k;
 // The opaque source rim center was removed from the body at build time.
 // Always draw exactly one real, perspective-projected frame into this slot.
 ctx.drawImage(this.atlas,(k%a.cols)*a.width,Math.floor(k/a.cols)*a.height,a.width,a.height,R.x,R.y,R.w,R.h);
 }
}
class Assets{
 constructor(baseUrl){this.baseUrl=baseUrl.replace(/\/$/,'')+'/';this.cache=new Map();this.manifest=null;}
 async ready(){if(!this.manifest){if(global.GENESIS_MOTION_TIRE_V4_MANIFEST){this.manifest=global.GENESIS_MOTION_TIRE_V4_MANIFEST;}else{const r=await fetch(this.baseUrl+'vehicles-tire-v4.json');if(!r.ok)throw Error('vehicles-tire-v4.json '+r.status);this.manifest=await r.json();}if(this.manifest.engine!=='tire-dust-v4')throw Error('Incorrect wheel atlas manifest');}return this.manifest;}
 async get(id,view){await this.ready();const key=id+'/'+view;if(this.cache.has(key)){const recent=this.cache.get(key);this.cache.delete(key);this.cache.set(key,recent);return recent;}const promise=(async()=>{const m=this.manifest.models.find(x=>x.id===id);if(!m||!m.views[view])throw Error('Unknown model/view '+key);const v=m.views[view],url=this.baseUrl+v.path;
 const [body,wheels]=await Promise.all([image(url+v.rollingBody),Promise.all(v.wheels.map(async w=>new Wheel(w,await image(url+w.atlas.file))))]);return {meta:v,body,wheels};})();this.cache.set(key,promise);try{const asset=await promise;while(this.cache.size>6){const oldest=this.cache.keys().next().value;if(oldest===key)break;this.cache.delete(oldest);}return asset;}catch(e){this.cache.delete(key);throw e;}}
}
function ease(q){ // constant-looking cruise then smooth brake; analytic integral with a short acceleration ramp
 q=clamp(q);const a=.12,b=.58,total=(b-a)+a/2+(1-b)/2;
 if(q<a)return (q*q/(2*a))/total;
 if(q<b)return (a/2+q-a)/total;
 const t=(q-b)/(1-b);return (a/2+b-a+(1-b)*(t-t*t/2))/total;
}
function smoothDust(u){return Math.min(1,u/.12)*Math.pow(Math.max(0,1-u),1.15);}
function velocity(q){q=clamp(q);return q<.12?q/.12:q<.58?1:1-(q-.58)/.42;}
class Stage{
 constructor(canvas,options={}){
 if(!canvas||typeof canvas.getContext!=='function')throw TypeError('A single full-width canvas is required');
 this.canvas=canvas;this.ctx=canvas.getContext('2d');this.options={baseUrl:'./assets/genesis-motion/',direction:'left',duration:2200,travel:480,ground:.82,widthFraction:.405,centers:[.255,.745],delay:110,dust:true,dustIntensity:1.15,wheelRate:1,...options};
 this.assets=new Assets(this.options.baseUrl);this.current=[];this.view='three';this.raf=0;this.token=0;this.disposed=false;this.anim=null;this.dustCount=0;this.vehicleMotionActive=false;
 this.resize=()=>{const rect=canvas.getBoundingClientRect();const dpr=Math.min(2,global.devicePixelRatio||1);const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}this.render(performance.now());};
 this.ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(this.resize):null;if(this.ro)this.ro.observe(canvas);else global.addEventListener('resize',this.resize);this.media=global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)');this.resize();
 }
 async ready(){return this.assets.ready();}
 setOptions(opts){Object.assign(this.options,opts);this.render(performance.now());}
 async setVehicles(left,right,{view=this.view,animate=true,replay=false,...opts}={}){
 if(this.disposed)return;const t=++this.token;Object.assign(this.options,opts);const ids=[left,right];
 const loaded=await Promise.all(ids.map(id=>id?this.assets.get(id,view):null));if(this.disposed||t!==this.token)return;
 const same=this.current.length&&this.view===view&&ids.every((id,i)=>(this.current[i]&&this.current[i].asset.meta.id||null)===(id||null));if(same&&!replay&&!Object.keys(opts).length)return;
 if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.view=view;
 this.current=loaded.map((asset,i)=>asset?{asset,i,angle:0}:null);
 if(animate&&!(this.media&&this.media.matches)){this.canvas.dataset.motionVersion='tire-dust-v4';this.canvas.dataset.motionState='playing';this.anim={start:performance.now(),duration:this.options.duration};this.frame(this.anim.start);}else{this.anim=null;this.canvas.dataset.motionVersion='tire-dust-v4';this.canvas.dataset.motionState='settled';this.render(performance.now());}
 }
 frame=(now)=>{if(this.disposed)return;this.render(now);if(this.anim)this.raf=requestAnimationFrame(this.frame);else this.raf=0;};
 layout(entry){const {width:W,height:H}=this.canvas,v=entry.asset.meta,o=this.options,b=v.bounds;
 const desiredHeading=o.direction==='original'?v.heading:o.direction==='right'?1:-1,flip=desiredHeading!==v.heading;
 const width=(this.current.filter(Boolean).length===1?.66:o.widthFraction)*W;
 const scale=Math.min(width/(b.maxX-b.minX),H*.72/(v.ground-b.minY));
 const anchorX=(b.minX+b.maxX)/2,anchorY=v.ground,center=this.current.filter(Boolean).length===1?.50:o.centers[entry.i];
 const f=v.wheels[0],r=v.wheels[1],slope=this.view==='three'?clamp(Math.abs((f.cy+f.tireRy-r.cy-r.tireRy)/(f.hx-r.hx)),.045,.19):0;
 return {v,scale,anchorX,anchorY,desiredHeading,flip,x:center*W,y:o.ground*H,slope};
 }

 pose(item,L,elapsed,travel,run){
 const {v,scale,anchorX,anchorY,desiredHeading,flip,x,y,slope}=L,o=this.options;
 const q=run?clamp(elapsed/run.duration):1,p=run?ease(q):1;
 const dx=run?-desiredHeading*travel*(1-p):0,dy=run?-Math.abs(dx)*slope:0,approach=this.view==='three'&&run?mix(.965,1,p):1;
 return {q,p,dx,dy,approach,anchor:x+dx,y:y+dy,scale:scale*approach,flip,desiredHeading};
 }
 dustFor(item,L,elapsed,travel,run,dpr){
 const ctx=this.ctx,o=this.options,intensity=clamp(Number(o.dustIntensity)||0,0,2.5);
 if(!o.dust||!run||!intensity||this.media?.matches||travel<2||elapsed<0)return 0;
 const interval=54,ttlMax=1000,first=Math.max(0,Math.floor((elapsed-ttlMax)/interval)),last=Math.min(Math.floor(elapsed/interval),Math.ceil(run.duration/interval));
 const rand=(k)=>{const a=Math.sin(k*127.1+311.7)*43758.5453123;return a-Math.floor(a);};
 const sizeUnit=clamp(L.v.wheels[0].ry*L.scale/(40*dpr),.65,1.35)*dpr,movePower=clamp(travel/(180*dpr),.35,1.15);
 let drawn=0;
 for(let wi=0;wi<L.v.wheels.length;wi++){
 const w=L.v.wheels[wi],weight=wi===0?.66:1;
 for(let i=first;i<=last;i++){
 const key=1+item.i*1301+wi*401+i*11,t=i*interval+rand(key)*interval*.5;if(t>elapsed||t>=run.duration)continue;
 const speed=velocity(t/run.duration);if(speed<.1)continue;
 const life=(.64+rand(key+1)*.31),age=(elapsed-t)/1000;if(age<0||age>=life)continue;
 const u=age/life,fade=smoothDust(u),P=this.pose(item,L,t,travel,run);
 const gx=P.anchor+(w.hx-L.anchorX)*(P.flip?-1:1)*P.scale,gy=P.y+(w.cy+w.tireRy-L.anchorY)*P.scale;
 const back=-P.desiredHeading,drift=(35+rand(key+2)*78)*sizeUnit,spread=(rand(key+3)-.5)*12*sizeUnit;
 const px=gx+back*((3+rand(key+4)*8)*sizeUnit+drift*age)+spread*u;
 const py=gy-(3+(13+rand(key+5)*27)*age)*sizeUnit+(rand(key+6)-.5)*7*sizeUnit;
 const radius=(10+rand(key+7)*8+(25+rand(key+8)*23)*u)*sizeUnit;
 // Soft, ground-hugging dust. World-space drift from the contact position at birth,
 // not a cloud attached to the current position of the vehicle.
 ctx.save();ctx.translate(px,py);ctx.scale(1.23,.48+rand(key+9)*.19);
 ctx.globalAlpha=clamp(.44*intensity*weight*speed*fade*movePower,0,.72);
 const grad=ctx.createRadialGradient(0,0,radius*.08,0,0,radius);grad.addColorStop(0,'rgba(192,166,133,0.55)');grad.addColorStop(.35,'rgba(174,147,113,0.40)');grad.addColorStop(.72,'rgba(155,134,109,0.16)');grad.addColorStop(1,'rgba(155,134,109,0)');
 ctx.fillStyle=grad;ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();
 // tiny drifting grit near the road: secondary detail, not opaque circles
 if(i%2===0){ctx.save();ctx.globalAlpha=clamp(.30*intensity*fade*speed*weight,0,.48);ctx.fillStyle='#c9b18d';const rr=(.55+rand(key+10)*.9)*sizeUnit;ctx.beginPath();ctx.ellipse(px-back*radius*.31,py+radius*.16,rr*1.7,rr*.66,0,0,TAU);ctx.fill();ctx.restore();}
 drawn++;
 }
 }
 return drawn;
 }
 render(now){const c=this.canvas,ctx=this.ctx,W=c.width,H=c.height,o=this.options;if(!W||!H)return;ctx.clearRect(0,0,W,H);this.dustCount=0;this.vehicleMotionActive=false;if(!this.current.length)return;
 const dpr=W/Math.max(1,c.getBoundingClientRect().width),run=this.anim,age=run?now-run.start:0;
 const poses=[];
 for(const item of this.current){
 if(!item)continue;const L=this.layout(item),{v,scale,desiredHeading}=L,delay=run?(desiredHeading<0?item.i:1-item.i)*o.delay:0,elapsed=age-delay;
 const gap=(o.centers[1]-o.centers[0]-o.widthFraction)*W;let travel=Math.min(o.travel*dpr,W*.28);
 if(o.direction==='original'&&this.current.filter(Boolean).length===2&&this.current[0].asset.meta.heading!==this.current[1].asset.meta.heading)travel=Math.min(travel,Math.max(0,gap*.45));
 const P=this.pose(item,L,elapsed,travel,run);
 if(run&&P.q<1)this.vehicleMotionActive=true;
 const rr=v.wheels[0].rx*1.25,meanScale=scale*(this.view==='three'?.9825:1);
 if(run)item.angle=v.heading*(travel*P.p)/(Math.max(.01,meanScale)*rr)*Math.max(.1,Number(o.wheelRate)||1);
 poses.push({item,L,P,elapsed,travel});
 }
 // Draw every cloud first, then all vehicle rigs: no dust layer covers the body.
 for(const z of poses)this.dustCount+=this.dustFor(z.item,z.L,z.elapsed,z.travel,run,dpr);
 for(const {item,L,P} of poses){
 ctx.save();ctx.translate(P.anchor,P.y);ctx.scale(P.scale*(P.flip?-1:1),P.scale);ctx.translate(-L.anchorX,-L.anchorY);
 ctx.drawImage(item.asset.body,0,0);
 for(const wheel of item.asset.wheels)wheel.draw(ctx,item.angle);
 ctx.restore();
 }
 // Preserve final wheel pose while existing airborne dust dissipates.
 this.canvas.dataset.dustParticles=String(this.dustCount);
 if(this.current.length){this.canvas.dataset.wheelInspect=this.current.filter(Boolean).map(v=>v.asset.meta.id+':'+Math.round(v.angle*180/Math.PI)+'deg['+v.asset.wheels.map(w=>w.w.part+'='+w.lastFrame).join(',')+']').join('|');}
 if(run&&!this.vehicleMotionActive&&!this.dustCount){this.anim=null;this.canvas.dataset.motionState='settled';}
 }
 inspect(){return {version:'tire-dust-v4',view:this.view,animating:!!this.anim,vehicleMotionActive:this.vehicleMotionActive,dustParticles:this.dustCount,dustIntensity:this.options.dustIntensity,wheelRate:this.options.wheelRate,vehicles:this.current.filter(Boolean).map(v=>({id:v.asset.meta.id,rotationDegrees:Math.round(v.angle*180/Math.PI),frames:v.asset.wheels.map(w=>({part:w.w.part,frame:w.lastFrame,total:w.w.atlas.frames}))}))};}
 async replay(){if(!this.current.length)return;return this.setVehicles(this.current[0]?.asset.meta.id||null,this.current[1]?.asset.meta.id||null,{view:this.view,animate:true,replay:true});}
 destroy(){this.disposed=true;this.token++;if(this.raf)cancelAnimationFrame(this.raf);if(this.ro)this.ro.disconnect();else global.removeEventListener('resize',this.resize);this.current=[];}
}
global.GenesisMotion2View={version:'tire-dust-v4',mount:(canvas,options)=>new Stage(canvas,options),Stage,Assets};
})(window);
