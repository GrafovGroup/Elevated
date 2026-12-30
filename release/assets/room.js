'use strict'
// Cab coordinates in metres. The entry faces +Z and the ceiling is +Y.
// Surfaces use a shared material atlas. Hardware is separate, depth-tested geometry.
const cabRoom=(()=>{
 const X=1.05,Z=.96,H=2.36,railY=.94
 const buttons=[9,10,7,8,5,6,3,4,1,2,'open','close'].map((key,i)=>({
   key,point:[X-.038,1.458-Math.floor(i/2)*.109,.41+(i%2?.061:-.061)]
 }))
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 texcoord;
 layout(location=3) in float kind;
 uniform vec3 eye;
 uniform mat3 view;
 uniform float focus,opening;
 uniform int pressed;
 out vec3 p,n;
 out vec2 uv;
 flat out int type;
 void main(){
   p=position;n=normal;uv=texcoord;type=int(kind);
   if(type==8||type==10)p.x+=(type==8 ? .625 : -.625)*opening;
   if(type>=20 && (type-20)%12==pressed)p.x+=.003;
   vec3 q=(p-eye)*view;
   // Forward-positive depth, near=0.015, far=8.
   gl_Position=vec4(q.xy*focus,q.z*1.003757-.030056,q.z);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec3 p,n;
 in vec2 uv;
 flat in int type;
 uniform sampler2D atlas,graphics,lower,upper;
 uniform float opening;
 uniform int level,lit;
 uniform vec3 eye,white,rail;
 uniform float brightness;
 uniform int wall,ceiling,flooring;
 out vec4 colour;
 const float X=1.05,Z=.96,H=2.36;
 const vec3 gold=vec3(.96,.735,.51);
 float sat(float x){return clamp(x,0.,1.);}
 float sq(float x){return x*x;}
 float noise(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 vec3 sampleTile(vec2 offset,vec2 coord){
   return texture(atlas,offset*.5+.006+.488*clamp(coord,vec2(0.),vec2(1.))).rgb;
 }
 vec3 frame(){
   return wall==0 ? gold : wall==1 ? vec3(.96,.896,.795) : vec3(.79,.8,.83);
 }
 // Analytic reflections of the ceiling strips and vertical cove lights.
 vec3 metal(vec3 N,vec3 V,vec3 tint,bool polished){
   vec3 r=reflect(-V,N);
   float a=atan(r.x,r.z);
   float u=a+.16*sin(r.y*4.);
   float shine=.44+.12*cos(6.*u)+.12*sin(12.*u)+.095*sin(u*4.);
   shine+=.36*pow(abs(cos(2.*a-.3)),18.)+.32*pow(abs(cos(4.*u+.9)),36.);
   shine+=.47*exp(-sq((r.y-.66)*8.))+.18*exp(-sq((r.y+.73)*14.));
   float glint=.61*pow(abs(cos(2.*a+1.63)),92.)+.35*exp(-sq((r.y-.52)*46.));
   if(polished){
     shine=.24+.26*cos(7.*r.y+.25)+.18*cos(12.*r.y-.6)+.21*cos(3.*a)+.4*sat(r.y+.14);
     shine=max(shine,.16);
     glint+=1.48*exp(-sq((r.y-.79)*6.))+.47*exp(-sq((r.y+.48)*22.))+.15;
   }
   float grain=noise(vec2((p.x+p.z)*3700.,p.y*125.))-.5;
   float rim=pow(1.-abs(dot(N,V)),3.);
   return tint*(shine+grain*.073)+vec3(.97,.92,.84)*(glint*(polished?.59:.28)+rim*.19);
 }
 float seam(float x,float w){
   return 1.-smoothstep(w,w+max(fwidth(x),.00025),abs(x));
 }
 vec3 cladding(vec3 N,vec3 V){
   bool side=abs(N.x)>.5;
   float u=side?p.z:p.x;
   float extent=side?Z:X;
   float edge=extent-abs(u);
   float top=H-p.y;
   vec2 coords=vec2(.5+u/(2.*extent),1.-p.y/H);
   if(side)coords.x=(p.x>0.?.92:.82)-coords.x*.69;
   vec3 base;
   if(wall==0){
     base=sampleTile(vec2(0),coords)*vec3(1.12,1.16,1.13);
   }else if(wall==2){
     base=sampleTile(vec2(1,0),coords)*1.16;
     base+=.08*pow(1.-abs(dot(V,N)),2.);
   }else if(side){
     base=wall==1?vec3(.84,.818,.765):vec3(.235,.22,.198);
   }else{
     base=sampleTile(vec2(0,1),coords);
     if(wall==3)base=vec3(.38,.41,.45)*base;
     float t=fract((p.x+.01)/.042);
     base*=.95+.1*cos(t*5.)-.31*smoothstep(.76,1.,t)+.10*exp(-sq((t-.067)*35.));
   }
   // Grazing highlights, natural falloff, contact shadows and cove wash.
   float ao=(1.-.43*exp(-max(0.,p.y-.072)*18.))*(1.-.35*exp(-edge*17.));
   float down=.84+.19*p.y/H+.20*exp(-top*6.);
   float wash=exp(-edge*9.)+.14*exp(-edge*2.);
   vec3 light=base*ao*down;
   light+=vec3(1.,.855,.62)*(.48*wash+.06*exp(-top*11.));
   float shine=smoothstep(.04,.82,1.-abs(dot(V,N)));
   light+=vec3(.13,.12,.094)*shine;
   light+=vec3(.11,.09,.06)*pow(sat(dot(reflect(-V,N),normalize(vec3(.23,.5,-.86)))),15.);
   if(side||wall==0||wall==2){
     float d=abs(u)-extent/3.;
     light*=1.-.77*seam(d,.0022);
     light+=.10*seam(d-.004,.0006);
   }
   if((!side&&p.z<0.)||(side&&p.x<0.)){
     float ends=smoothstep(0.,.065,edge-.10);
     float shadow=.38*exp(-sq((p.y-.895)*20.))+.15*exp(-sq((p.y-.865)*10.));
     light*=1.-ends*shadow;
     light*=1.-.52*exp(-length(vec2(abs(u)-extent+.232,p.y-.904))*30.);
   }
   if(side&&p.x>0.){
     vec2 b=abs(vec2(p.z-.41,p.y-1.285))-vec2(.168,.655);
     light*=1.-.38*exp(-length(max(b,vec2(0)))*54.);
   }
   return light;
 }
 vec3 floorLight(vec3 V){
   float dx=X-abs(p.x),dz=Z-abs(p.z);
   vec2 t=vec2(p.x/(2.*X)+.5,p.z/(2.*Z)+.5);
   vec3 base=sampleTile(vec2(1),t);
   if(flooring==0)base=mix(base,vec3(.82,.72,.6),.50);
   if(flooring==1){
     vec2 g=p.xz*114.;
     vec2 loc=fract(g)-.5;
     float v=noise(floor(g));
     float chip=1.-smoothstep(.13,.26,length(loc*vec2(1.,1.3)));
     base=mix(base,vec3(.895,.873,.835),.82)+chip*(v-.66)*.54;
   }
   if(flooring==2){
     float s=dot(base,vec3(.33));
     base=vec3(.22,.222,.224)+(s-.8)*.48;
   }
   vec2 d=abs(fract(p.xz/vec2(.7,.64)+.5)-.5);
   float joint=max(seam(d.x,.0014),seam(d.y,.0014));
   base*=1.-joint*.32;
   float edge=min(dx,dz);
   base*=.96-.37*exp(-edge*10.);
   // Project each corner along the eye-to-light line on the polished floor.
   vec2 ray=p.xz-eye.xz;
   for(int i=0;i<4;i++){
     vec2 lamp=vec2(i<2?-X:X,i%2==0?-Z:Z)-eye.xz;
     float t=dot(lamp,ray)/dot(lamp,lamp);
     float d=length(ray-t*lamp);
     base+=vec3(.155,.139,.115)*exp(-sq(d*16.))*smoothstep(.39,.88,t);
   }
   float angle=1.-abs(V.y);
   base+=.12*pow(angle,1.3);
   base+=vec3(.28,.24,.18)*opening*exp(-dz*2.)*(1.-smoothstep(.4,.84,abs(p.x)));
   return base;
 }
 vec3 canopy(vec3 V){
   float dx=X-abs(p.x),dz=Z-abs(p.z);
   float edge=min(dx,dz);
   float light=0.;
   vec3 base=vec3(0.);
   if(ceiling==0){
     float d=abs(edge-.158);
     light=seam(d,.009);
     float shine=.47+.18*p.z+.20*pow(abs(V.x),.6)+.14*sin(p.x*4.+.4);
     base=gold*(shine+.38*exp(-d*20.)+.06*noise(p.xz*vec2(3800,60)));
     base*=1.-.76*seam(edge-.075,.001);
     base+=vec3(.24,.16,.09)*exp(-d*58.);
   }else if(ceiling==1){
     float d=min(abs(p.x),abs(fract(p.z/.64)-.5)*.64);
     light=1.-max(seam(d,.011),seam(edge,.042));
     base=vec3(.52,.49,.42);
   }else{
     float d=abs(fract(p.z/.36)-.5)*.36;
     light=seam(d,.018)*smoothstep(.12,.124,dx)*(1.-smoothstep(.84,.85,abs(p.z)));
     base=vec3(.087,.083,.08)+.11*exp(-d*29.)*smoothstep(.08,.2,dx);
   }
   return mix(base*(1.-.44*exp(-edge*37.)),vec3(1.22,1.19,1.14),light);
 }
 void main(){
   vec3 V=normalize(eye-p),N=normalize(n);
   vec3 c;
   if(type==0)c=cladding(N,V);
   else if(type==1)c=floorLight(V);
   else if(type==2)c=canopy(V);
   else if(type==3)c=metal(N,V,rail,true);
   else if(type==4)c=metal(N,V,frame(),false);
   else if(type==5)c=vec3(.042,.038,.034);
   else if(type==6)c=vec3(1.25,1.15,1.09);
   else if(type==7||type>=44)c=texture(graphics,uv).rgb;
   else if(type==9){
     // Project the room beyond the sill. Keep sampling inside a single floor.
     float i=mod(float(level-1),6.);
     vec2 view=vec2(.5-p.x*.40,.94-p.y*.41)+V.xy*vec2(.14,.044);
     vec2 tile=(vec2(mod(i,3.),floor(i/3.))+clamp(view,.012,.988))/vec2(3.,2.);
     vec3 room=level<=6?texture(lower,tile).rgb:texture(upper,tile).rgb;
     colour=vec4(room*(1.-.32*exp(-max(.0,.62-abs(p.x))*40.)),1.);
     return;
   }
   else if(type>=32)c=vec3(.048,.044,.04);
   else if(type>=20){
     if((lit & (1<<(type-20)))!=0){colour=vec4(1.,.81,.46,1.);return;}
     c=metal(N,V,frame(),false);
   }
   else {
     if(abs(p.x)>.62)discard;
     c=metal(N,V,frame(),false);
     float x=abs(p.x)-.625*opening;
     c*=.81+.22*sin(sign(p.x)*x*9.);
     c*=1.-.58*exp(-min(x,abs(.62-abs(p.x)))*50.)-.42*exp(-max(0.,2.1-p.y)*19.);
   }
   // Surface luminance changes with the selected light and dimmer.
   vec3 warm=mix(white,vec3(1.),smoothstep(.82,1.6,max(c.r,c.b))*.58);
   c*=warm*brightness;
   c+=.006*(noise(gl_FragCoord.xy)-.5);
   colour=vec4(c,1.);
 }`


 function mesh(){
   const data=[]
   const add=(p,n,uv,m)=>data.push(...p,...n,...uv,m)
   function quad(a,b,c,d,n,m,crop=[0,0,1,1]){
     const [u,v,r,s]=crop
     add(a,n,[u,v],m);add(b,n,[r,v],m);add(c,n,[r,s],m)
     add(a,n,[u,v],m);add(c,n,[r,s],m);add(d,n,[u,s],m)
   }
   function box(x,y,z,w,h,d,m){
     const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,k=z-d/2,f=z+d/2
     quad([a,t,f],[b,t,f],[b,l,f],[a,l,f],[0,0,1],m)
     quad([b,t,k],[a,t,k],[a,l,k],[b,l,k],[0,0,-1],m)
     quad([a,t,k],[a,t,f],[a,l,f],[a,l,k],[-1,0,0],m)
     quad([b,t,f],[b,t,k],[b,l,k],[b,l,f],[1,0,0],m)
     quad([a,t,k],[b,t,k],[b,t,f],[a,t,f],[0,1,0],m)
     quad([a,l,f],[b,l,f],[b,l,k],[a,l,k],[0,-1,0],m)
   }
   function tube(axis,o,len,r,m){
     const a=(axis+1)%3,b=(axis+2)%3
     const norm=i=>{
       const p=[0,0,0]
       p[a]=Math.cos(i*Math.PI/18);p[b]=Math.sin(i*Math.PI/18)
       return p
     }
     for(let i=0;i<36;i++){
       const n=norm(i),q=norm(i+1)
       const pos=(N,t)=>o.map((x,j)=>x+(axis===j?t*len/2:N[j]*r))
       const A=pos(n,-1),B=pos(q,-1),C=pos(q,1),D=pos(n,1)
       for(const [pt,N] of [[A,n],[B,q],[C,q],[A,n],[C,q],[D,n]])add(pt,N,[0,0],m)
       for(const s of [-1,1]){
         const dir=[0,0,0];dir[axis]=s
         for(const pt of [pos(dir,s),pos(n,s),pos(q,s)])add(pt,dir,[0,0],m)
       }
     }
   }
   // Panelled shell, illuminated reveals and kick plates.
   box(0,H/2,-Z-.02,2*X,H,.04,0)
   box(0,2.1+(H-2.1)/2,Z+.02,1.24,H-2.1,.04,0)
   box(0,-.02,0,X*2,.04,Z*2,1)
   box(0,H+.02,0,X*2,.04,Z*2,2)
   for(const s of [-1,1]){
     box(s*(X+.02),H/2,0,.04,H,2*Z,0)
     box(s*(X-.005),.038,0,.012,.076,Z*2,4)
     if(s<0)box(0,.038,-Z+.005,2*X,.076,.012,4)
     box(s*(X+.62)/2,H/2,Z+.02,X-.62,H,.04,0)
     box(s*(X+.62)/2,.038,Z-.005,X-.62,.076,.012,4)
     for(const k of [-1,1]){
       box(s*(X-.015),H/2,k*(Z-.015),.03,H,.03,4)
       box(s*(X-.015),H/2,k*(Z-.015),.019,H,.035,6)
       box(s*(X-.015),H/2,k*(Z-.015),.035,H,.019,6)
     }
   }
   // Round rear and side rails, posts and escutcheons.
   tube(0,[0,railY,-Z+.081],1.86,.024,3)
   tube(2,[-X+.081,railY,0],1.68,.024,3)
   for(const s of [-1,1]){
     tube(2,[s*.818,railY,-Z+.035],.07,.017,3)
     tube(2,[s*.818,railY,-Z+.008],.016,.035,3)
     tube(0,[-X+.035,railY,s*.728],.07,.017,3)
     tube(0,[-X+.008,railY,s*.728],.016,.035,3)
   }
   // Centre-opening doors. The leaves slide into pockets behind the jambs.
   quad([.62,2.1,Z+.04],[-.62,2.1,Z+.04],[-.62,0,Z+.04],[.62,0,Z+.04],[0,0,-1],9)
   box(0,-.01,Z+.02,1.24,.02,.04,4)
   for(const s of [-1,1]){
     box(s*.31,1.05,Z-.020,.620,2.10,.018,s>0?8:10)
     box(s*.658,1.067,Z-.05,.071,2.134,.101,4)
     box(s*.625,1.055,Z-.09,.008,2.11,.022,5)
     box(s*.693,1.063,Z-.087,.009,2.126,.018,4)
   }
   box(0,2.135,Z-.05,1.388,.063,.101,4)
   box(0,.005,Z-.069,1.302,.01,.134,4)
   for(let i=0;i<4;i++)box(0,.011,Z-.045-i*.022,1.227,.002,.005,5)
   box(0,2.256,Z-.01,.355,.129,.022,4)
   quad([.17,2.313,Z-.022],[-.17,2.313,Z-.022],[-.17,2.199,Z-.022],[.17,2.199,Z-.022],[0,0,-1],7,[.50,0,1,.17])
   // Operating panel, recessed screen and individual raised buttons.
   box(X-.008,1.285,.41,.017,1.31,.336,5)
   box(X-.017,1.285,.41,.01,1.298,.326,4)
   function decal(y,z,w,h,u,v,r,s,depth=.023,type=7){
     const x=X-depth
     quad([x,y+h/2,z-w/2],[x,y+h/2,z+w/2],[x,y-h/2,z+w/2],[x,y-h/2,z-w/2],[-1,0,0],type,[u,v,r,s])
   }
   decal(1.733,.41,.244,.224,0,0,.5,.46)
   decal(.757,.41,.20,.046,.5,.19,1,.305)
   for(const [i,{point:[,y,z]}] of buttons.entries()){
     tube(0,[X-.025,y,z],.009,.037,5)
     tube(0,[X-.031,y,z],.004,.034,20+i)
     tube(0,[X-.035,y,z],.005,.028,32+i)
     const u=i%4*.25,v=.5+Math.floor(i/4)/6
     decal(y,z,.039,.039,u+.044,v+.002,u+.206,v+.164,.038,44+i)
   }
   return new Float32Array(data)
 }

 function graphics(level=1,dir=0,face=document.createElement('canvas')){
   if(face.width!==1024)face.width=face.height=1024
   const ctx=face.getContext('2d')
   ctx.fillStyle='#0d0e10';ctx.fillRect(0,0,1024,1024)
   function text(str,x,y,size,spaced=false){
     ctx.font=(spaced?'600 ':'400 ')+size+'px Arial'
     ctx.fillStyle='#ffedcf';ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.fillText(str,x,y)
   }
   if(dir){
     const arrow=new Path2D(document.querySelector('[data-direction] .up path').getAttribute('d'))
     for(const x of [255,670]){
       ctx.save()
       ctx.translate(x,95)
       ctx.scale(1.75,dir*1.75)
       ctx.translate(-19,-20)
       ctx.fillStyle='#ffedcf'
       ctx.fill(arrow)
       ctx.restore()
     }
   }
   text(level,255,dir?257:210,185);text('E L E V A T E D',255,414,29,true)
   text(level,dir?820:766,95,119)
   text('E L E V A T E D',766,254,42,true)
   for(const [i,{key}] of buttons.entries())
     text(key==='open'?'◀▶':key==='close'?'▶◀':key,128+i%4*256,600+Math.floor(i/4)*1024/6,i>9?75:120,true)
   return face
 }
 // A perspective camera travels along a small arc inside the car as it turns.
 // The same basis projects controls into the viewport, including at the poles.
 function camera({yaw,pitch,zoom},lift=0){
   const a=yaw*Math.PI/180,b=pitch*Math.PI/180
   const c=Math.cos(a),s=Math.sin(a),t=Math.cos(b),u=Math.sin(b)
   const forward=[s*t,u,-c*t],right=[c,0,s],up=[-s*u,t,c*u]
   const eye=[-.86*s*t,H/2-.49*u+lift,.78*c*t],focus=.975*zoom
   function project(point){
     const dot=v=>v[0]*(point[0]-eye[0])+v[1]*(point[1]-eye[1])+v[2]*(point[2]-eye[2])
     const z=dot(forward)
     return z>.03?[.5+.5*focus*dot(right)/z,.5-.5*focus*dot(up)/z]:[-1,-1]
   }
   return {eye,basis:[...right,...up,...forward],focus,project}
 }

 function create(canvas,image){
   const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:true})
   if(!gl)throw Error('WebGL 2 unavailable')
   const program=gl.createProgram()
   for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
     const shader=gl.createShader(kind)
     gl.shaderSource(shader,src)
     gl.compileShader(shader)
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
     gl.attachShader(program,shader)
     gl.deleteShader(shader)
   }
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   gl.useProgram(program)
   gl.enable(gl.DEPTH_TEST)
   const data=mesh()
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
   for(const [i,size,offset] of [[0,3,0],[1,3,3],[2,2,6],[3,1,8]]){
     gl.enableVertexAttribArray(i)
     gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,offset*4)
   }
   const loc={}
   for(const id of ['eye','view','focus','white','brightness','wall','flooring','ceiling','rail','atlas','graphics','opening','level','lower','upper','lit','pressed'])
     loc[id]=gl.getUniformLocation(program,id)
   const face=graphics()
   let indicator=1,direction=0,ready=false
   function upload(i,source,key){
     gl.activeTexture(gl.TEXTURE0+i)
     gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
     gl.generateMipmap(gl.TEXTURE_2D)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
     gl.uniform1i(loc[key],i)
   }
   upload(0,image,'atlas')
   upload(1,face,'graphics')
   const temp={warm:[1.055,.953,.812],neutral:[1.015,1,.972],cool:[.87,.965,1.085]}
   const metal={bronze:[1,.72,.414],steel:[.9,.925,.95],black:[.106,.101,.096],copper:[1,.49,.28]}
   function paint(design,pose,{level=1,dir=0,opening=0,lift=0,pressed=-1,lit=1<<8}={}){
     const cam=camera(pose,lift)
     if(indicator!==level||direction!==dir){
       indicator=level
       direction=dir
       gl.activeTexture(gl.TEXTURE1)
       gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,graphics(level,dir,face))
       gl.generateMipmap(gl.TEXTURE_2D)
     }
     gl.uniform1f(loc.opening,opening)
     gl.uniform1i(loc.level,level)
     gl.uniform1i(loc.lit,lit)
     gl.uniform1i(loc.pressed,pressed)
     gl.viewport(0,0,canvas.width,canvas.height)
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     gl.uniform3fv(loc.eye,cam.eye)
     gl.uniformMatrix3fv(loc.view,false,cam.basis)
     gl.uniform1f(loc.focus,cam.focus)
     gl.uniform1i(loc.wall,['walnut','oak','marble','smoke'].indexOf(design.walls))
     gl.uniform1i(loc.flooring,['stone','terrazzo','slate'].indexOf(design.floor))
     gl.uniform1i(loc.ceiling,['perimeter','panel','linear'].indexOf(design.ceiling))
     gl.uniform3fv(loc.white,temp[design.light])
     gl.uniform1f(loc.brightness,design.level/100)
     gl.uniform3fv(loc.rail,metal[design.rail])
     gl.drawArrays(gl.TRIANGLES,0,data.length/9)
     return cam
   }
   paint.prepare=async()=>{
     if(ready)return
     const rooms=await Promise.all(['lower','upper'].map(async name=>{
       const img=new Image()
       img.src='/assets/images/elevator-ride-'+name+'-floors.webp'
       await img.decode()
       return img
     }))
     upload(2,rooms[0],'lower')
     upload(3,rooms[1],'upper')
     ready=true
   }
   return paint
 }
 // Alternate anchor points on each physical surface for reverse angles.
 const pins={
   walls:[[-.49,1.55,-Z],[X,1.48,-.32],[-X,1.59,.23],[-.85,1.6,Z]],
   floor:[[.26,0,-.63],[.49,0,-.71],[.36,0,-.74],[0,0,.65],[-.71,0,0],[.71,0,0],[.12,0,.1]],
   ceiling:[[0,H,-.62],[-.17,H,-.8],[.32,H,.69],[-.71,H,0],[.71,H,0],[0,H,0]],
   light:[[-1.03,1.99,-.94],[1.03,1.99,-.94],[-1.03,1.99,.94],[1.03,1.99,.94]],
   rail:[[.47,railY,-Z+.081],[-X+.081,railY,.19],[-.52,railY,-Z+.081],[-X+.081,railY,.72]]
 }
 const home={yaw:0,pitch:0,zoom:1}
 const pose=raw=>{
   try{
     const state=JSON.parse(raw)
     if(['yaw','pitch','zoom'].every(k=>Number.isFinite(state[k]))&&Math.abs(state.pitch)<=90&&state.zoom>=.82&&state.zoom<=1.7)return state
   }catch{}
   return {...home}
 }
 let atlas
 async function load(canvas){
   if(!atlas){
     atlas=new Image()
     atlas.src='/assets/images/elevator-cab-materials.webp'
   }
   await atlas.decode()
   return create(canvas,atlas)
 }
 return {load,pose,home,pins,buttons}
})()

