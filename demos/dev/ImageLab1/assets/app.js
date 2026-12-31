
const $=id=>document.getElementById(id),view=$('view'),vx=view.getContext('2d');
let W,H,src,mode='lines',chain=[],paths=null,timer;
const cl=(v,m)=>v<0?0:v>m?m:v;
function gk(n,s){s=s||.3*((n-1)/2-1)+.8;const k=[...Array(n)].map((_,i)=>Math.exp(-((i-(n>>1))**2)/(2*s*s))),t=k.reduce((a,b)=>a+b);return k.map(v=>v/t)}
function sep(a,k,v=k){const r=k.length>>1,T=new Float32Array(W*H),O=new Float32Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let i=-r;i<=r;i++)s+=a[y*W+cl(x+i,W-1)]*k[i+r];T[y*W+x]=s}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let i=-r;i<=r;i++)s+=T[cl(y+i,H-1)*W+x]*v[i+r];O[y*W+x]=s}return O}
const gauss=(a,s)=>sep(a,gk(2*Math.ceil(2.5*s)+1,s));
function median(a,n){const r=n>>1,O=new Float32Array(W*H),b=new Float32Array(n*n);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)b[c++]=a[cl(y+j,H-1)*W+cl(x+i,W-1)];O[y*W+x]=b.sort()[c>>1]}return O}
const binom=n=>{let k=[1];while(k.length<n)k=[...k,0].map((v,i)=>v+(k[i-1]||0));return k};
function dw(k,n){const r=n>>1,sob=k[0]=='s',b=binom(n-2),s=sob?binom(n):Array(n).fill(1),d=[...Array(n)].map((_,i)=>sob?(b[i-2]||0)-(b[i]||0):i-r),a=(sob?4:3)/s.reduce((t,v)=>t+v),m=2/d.reduce((t,v,i)=>t+v*(i-r),0);return[d.map(v=>v*m),s.map(v=>v*a)]}
function raw(a,k,n){if(k=='gauss')return sep(a,gk(n));if(k=='box')return sep(a,Array(n).fill(1/n));if(k=='median')return median(a,n);
if(k=='sharp'||k=='lap'){const b=sep(a,k=='sharp'?gk(n):Array(n).fill(1/n));return a.map((v,i)=>k=='sharp'?v+1.5*(v-b[i]):9*(v-b[i]))}
const[d,s]=dw(k=='emboss'?'sobel':k,n),x=sep(a,d,s),y=sep(a,s,d);return x.map((v,i)=>k=='emboss'?(v+y[i])/2:k.endsWith('x')?v:k.endsWith('y')?y[i]:Math.hypot(v,y[i]))}
function filtered(){let c=[0,1,2].map(j=>Float32Array.from({length:W*H},(_,i)=>src[i*4+j]));for(const{k,n,abs,off}of chain){const fix=v=>cl((abs?Math.abs(v):v)+off,255);
if(k=='canny'){const g=c[0].map((v,i)=>.299*v+.587*c[1][i]+.114*c[2][i]),o=Float32Array.from(canny([g],.3*((n-1)/2-1)+.8,65,10),v=>fix(v*255));c=[o,o,o]}else c=c.map(a=>raw(a,k,n).map(fix))}return c}
let cache,gray;
function prep(){cache=filtered();gray=cache[0].map((v,i)=>.299*v+.587*cache[1][i]+.114*cache[2][i])}
function put(f){const d=vx.createImageData(W,H);for(let i=0;i<W*H;i++){const p=f(i);d.data.set([p[0],p[1],p[2],255],i*4)}vx.putImageData(d,0,0)}
const N8=s=>[-s-1,-s,-s+1,-1,1,s-1,s,s+1];
function channels(){let g=gray;if($('boost').checked){const a=gauss(g,8),v=gauss(g.map((x,i)=>(x-a[i])**2),8);g=g.map((x,i)=>cl(128+48*(x-a[i])/(Math.sqrt(v[i])+16),255))}const[r,q,b]=cache;return[g,r.map((x,i)=>(x-q[i])*.7),b.map((x,i)=>(x-(r[i]+q[i])/2)*.5)]}
const edges=()=>canny(channels(),+$('sm').value,+$('sens').value,+$('min').value,reg);
let reg,fk=1,brush=0;const K=(r,i)=>r&&r[i]==1?fk:1;
function canny(ch,sig,sens,min,r){const G=ch.map(c=>gauss(c,sig)),m=new Float32Array(W*H),dir=new Uint8Array(W*H),n=new Float32Array(W*H),e=new Uint8Array(W*H),off=[1,W+1,W,W-1];
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;let gx=0,gy=0,top=0;for(const g of G){const p=(a,b)=>g[i+a+b*W],u=p(1,-1)+2*p(1,0)+p(1,1)-p(-1,-1)-2*p(-1,0)-p(-1,1),v=p(-1,1)+2*p(0,1)+p(1,1)-p(-1,-1)-2*p(0,-1)-p(1,-1);if(u*u+v*v>top){top=u*u+v*v;gx=u;gy=v}}m[i]=Math.sqrt(top);dir[i]=Math.round(Math.atan2(gy,gx)/(Math.PI/4)+4)%4}
for(let i=W;i<W*H-W;i++){const o=off[dir[i]];if(m[i]>=m[i-o]&&m[i]>m[i+o])n[i]=m[i]}
if(r)r.forEach((v,i)=>{if(v==2)n[i]=0});
const q=n.filter(v=>v>4).sort(),hi=Math.max(12,q[Math.floor((q.length-1)*(.98-.006*sens))]||12),seen=new Uint8Array(W*H),nb=N8(W);
n.forEach((v,i)=>{if(v>hi*K(r,i)&&!seen[i]){const c=[i];seen[i]=1;for(let h=0;h<c.length;h++)for(const o of nb){const j=c[h]+o;if(!seen[j]&&n[j]>hi*.4*K(r,j)){seen[j]=1;c.push(j)}}if(c.length>=min||(r&&c.length>2&&c.some(j=>r[j]==1)))c.forEach(j=>e[j]=1)}});return e}
function trace(e,min=3){const u=e.slice(),out=[],nb=[1,W,-1,-W,W+1,W-1,-W-1,-W+1];
const next=i=>{for(const o of nb){const j=i+o;if(u[j]&&Math.abs(j%W-i%W)<2)return j}return -1};
const walk=i=>{const p=[];while((i=next(i))>=0){u[i]=0;p.push([i%W,i/W|0])}return p};
for(let i=0;i<W*H;i++)if(u[i]){u[i]=0;const a=walk(i),b=walk(i),p=b.reverse().concat([[i%W,i/W|0]],a);if(p.length>=min)out.push(p)}return out}
function smooth(p){const n=Math.round($('sm').value*5);for(let k=0;k<n;k++)p=p.map((q,i)=>i&&i<p.length-1?[(p[i-1][0]+2*q[0]+p[i+1][0])/4,(p[i-1][1]+2*q[1]+p[i+1][1])/4]:q);return p}
function rdp(p,eps){if(p.length<3)return p;const[a,z]=[p[0],p[p.length-1]],dx=z[0]-a[0],dy=z[1]-a[1],L=Math.hypot(dx,dy);let md=0,k=0;
for(let i=1;i<p.length-1;i++){const d=L?Math.abs(dy*(p[i][0]-a[0])-dx*(p[i][1]-a[1]))/L:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]);if(d>md){md=d;k=i}}
return md>eps?rdp(p.slice(0,k+1),eps).slice(0,-1).concat(rdp(p.slice(k),eps)):[a,z]}
function contours(levels){const g=gauss(gray,+$('sm').value);let out=[];for(const t of levels){const e=new Uint8Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(reg[i]!=2&&g[i]<t&&(g[i-1]>=t||g[i+1]>=t||g[i-W]>=t||g[i+W]>=t))e[i]=1}out=out.concat(trace(e,+$('min').value))}return out}
function hough(){const e=edges(),D=Math.ceil(Math.hypot(W,H)),R=2*D+1,A=new Int32Array(180*R),tr=[...Array(180)].map((_,t)=>[Math.cos(t*Math.PI/180),Math.sin(t*Math.PI/180)]);
e.forEach((v,i)=>{if(v)tr.forEach(([c,s],t)=>A[t*R+Math.round(i%W*c+(i/W|0)*s)+D]++)});
const min=Math.max(15,+$('min').value*2),peaks=[];A.forEach((v,i)=>{if(v>=min)peaks.push(i)});peaks.sort((a,b)=>A[b]-A[a]);
const used=[],out=[];for(const i of peaks){if(used.length>=80)break;const t=i/R|0,r=i%R-D;if(used.some(([a,b])=>Math.abs(a-t)<6&&Math.abs(b-r)<10))continue;used.push([t,r]);const[c,s]=tr[t];let a=null,z,gap=0;
for(let q=-D;q<=D+9;q++){const x=Math.round(r*c-q*s),y=Math.round(r*s+q*c),on=x>0&&y>0&&x<W-1&&y<H-1&&(e[y*W+x]||e[y*W+x+1]||e[(y+1)*W+x]);if(on){a=a||[x,y];z=[x,y];gap=0}else if(a&&++gap>6){if(Math.hypot(z[0]-a[0],z[1]-a[1])>=min)out.push([a,z]);a=null}}}return out}
function ink(){const s=+$('sm').value,g=median(channels()[0],3),a=gauss(g,s),b=gauss(g,s*1.6),th=.3+(100-$('sens').value)*.08;clean(a.map((v,i)=>v-b[i]<-th*K(reg,i)?255:0))}
function flow(){const g=channels()[0],G=gauss(g,1),J=[0,1,2].map(()=>new Float32Array(W*H));
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,u=G[i+1]-G[i-1],v=G[i+W]-G[i-W];J[0][i]=u*u;J[1][i]=v*v;J[2][i]=u*v}
const[a,b,c]=J.map(j=>gauss(j,3)),ang=a.map((v,i)=>.5*Math.atan2(2*c[i],v-b[i])),nx=ang.map(Math.cos),ny=ang.map(Math.sin),at=(x,y)=>cl(Math.round(y),H-1)*W+cl(Math.round(x),W-1);
const dog=(g,s)=>{const T=Math.ceil(3.2*s),c1=gk(2*T+1,s),c2=gk(2*T+1,s*1.6),w=gk(13,3),D=new Float32Array(W*H),F=new Float32Array(W*H);
for(let i=0;i<W*H;i++){const x=i%W,y=i/W|0;for(let t=-T;t<=T;t++)D[i]+=g[at(x+t*nx[i],y+t*ny[i])]*(c1[t+T]-c2[t+T])}
for(let i=0;i<W*H;i++){let sum=D[i]*w[6];for(const side of[1,-1]){let x=i%W,y=i/W|0,u=-ny[i]*side,v=nx[i]*side;for(let k=1;k<7;k++){x+=u;y+=v;const j=at(x,y),sg=-ny[j]*u+nx[j]*v<0?-1:1;sum+=D[j]*w[6+k];u=-ny[j]*sg;v=nx[j]*sg}}F[i]=sum}return F};
const s=$('sm').value*.7,th=.3+(100-$('sens').value)*.06,fine=dog(g,s*.55),multi=$('multi').checked;let m,inp=g;
for(let p=0;p<+$('passes').value;p++){const F=dog(inp,s);m=F.map((v,i)=>v<-th*K(reg,i)||((multi||reg[i]==1)&&fine[i]<-th*(reg[i]==1?fk:1.8))?255:0);inp=g.map((v,i)=>m[i]?0:v)}
clean(m)}
function morph(a,r,f){for(const s of[1,W]){const o=a.slice();for(let i=0;i<a.length;i++)for(let t=-r;t<=r;t++){const v=o[i+t*s];if(v!==undefined)a[i]=f(a[i],v)}}return a}
function clean(m){const j0=+$('join').value;if(j0)morph(morph(m,j0,Math.max),j0,Math.min);reg.forEach((v,i)=>{if(v==2)m[i]=0});
const seen=new Uint8Array(W*H),nb=N8(W);
for(let i=0;i<W*H;i++)if(m[i]&&!seen[i]){const c=[i];seen[i]=1;for(let h=0;h<c.length;h++)for(const o of nb){const j=c[h]+o;if(m[j]&&!seen[j]){seen[j]=1;c.push(j)}}if(c.length<$('min').value*2&&!(c.length>3&&c.some(j=>reg[j]==1)))c.forEach(j=>m[j]=0)}
const f=gauss(m,.8),cut=115-$('wt').value*20,inv=$('inv').checked;
put(i=>{let v=cl((f[i]-cut+30)/60,1)*255;v=inv?v:255-v;return[v,v,v]})}
function stroke(){const inv=$('inv').checked;vx.fillStyle=inv?'#000':'#fff';vx.fillRect(0,0,W,H);vx.strokeStyle=inv?'#fff':'#000';vx.lineWidth=$('wt').value;vx.lineCap=vx.lineJoin='round';for(const p of paths)vx.stroke(new Path2D(d(p)))}
const d=p=>'M'+p.map(q=>q.map(v=>+v.toFixed(1)).join(' ')).join('L');
function render(){if(!src)return;paths=null;fk=1-$('fs').value*.09;const t=+$('t').value,inv=$('inv').checked,m=$('method').value;
if(mode=='color')put(i=>[cache[0][i],cache[1][i],cache[2][i]]);
else if(mode=='gray')put(i=>[gray[i],gray[i],gray[i]]);
else if(mode=='binary')put(i=>{const v=(gray[i]>t)!=inv?255:0;return[v,v,v]});
else if(m=='flow')flow();
else if(m=='ink')ink();
else{if(m=='canny')paths=trace(edges()).map(smooth);else if(m=='hough')paths=hough();else{const n=1+($('sens').value/15|0),p=contours([...Array(n)].map((_,i)=>255*(i+1)/(n+1)));paths=m=='poly'?p.map(q=>rdp(q,1+ +$('sm').value*3)):p.map(smooth)}stroke()}
$('svg').disabled=!paths;hist();$('info').textContent=W+' × '+H+' px'+(paths?', '+paths.length+' strokes':'')}
function hist(){const h=Array(256).fill(0);gray.forEach(v=>h[cl(Math.round(v),255)]++);const x=$('hist').getContext('2d'),mx=Math.max(...h),t=+$('t').value;x.clearRect(0,0,768,150);
h.forEach((v,i)=>{x.fillStyle=i<=t?'#2447d8':'#9aa3b5';x.fillRect(i*3,150-v/mx*140,3,v/mx*140)});x.fillStyle='#e0372f';x.fillRect(t*3,0,3,150);$('tv').textContent=t+' ('+Math.round(h.slice(0,t+1).reduce((a,b)=>a+b)/W/H*100)+'% of pixels at or below)'}
function go(re){clearTimeout(timer);$('info').textContent='Processing…';timer=setTimeout(()=>{if(re)prep();render();preview()},60)}
function load(img){const k=Math.min(1,1200/Math.max(img.width,img.height));W=view.width=Math.max(3,img.width*k|0);H=view.height=Math.max(3,img.height*k|0);vx.fillStyle='#fff';vx.fillRect(0,0,W,H);vx.drawImage(img,0,0,W,H);src=vx.getImageData(0,0,W,H).data;reg=new Uint8Array(W*H);$('mask').width=W;$('mask').height=H;go(1)}
function open(f){if(!f)return;const i=new Image;i.onload=()=>{load(i);URL.revokeObjectURL(i.src)};i.onerror=()=>$('msg').textContent='That file could not be read. Try a JPG or PNG.';i.src=URL.createObjectURL(f)}
$('file').onchange=e=>open(e.target.files[0]);
ondragover=e=>e.preventDefault();ondrop=e=>{e.preventDefault();open(e.dataTransfer.files[0])};
function chips(){$('chain').replaceChildren(...chain.map((f,i)=>{const b=document.createElement('button');b.textContent=f.k+' '+f.n+'×'+f.n+(f.abs?' abs':'')+(f.off?' offset '+f.off:'')+' ✕';b.onclick=()=>{chain.splice(i,1);chips();go(1)};return b}))}
$('add').onclick=()=>{chain.push({k:$('kind').value,n:+$('size').value,abs:$('abs').checked,off:+$('off').value});chips();if(mode=='lines')$('modes').children[0].click();go(1)};
$('off').oninput=()=>$('ov').textContent=$('off').value;
function matrix(){const k=$('kind').value,n=+$('size').value,c=n>>1,g=gk(n),grid=f=>[...Array(n)].map((_,y)=>[...Array(n)].map((_,x)=>+f(x,y).toFixed(3)).join(' ')).join('\n'),mid=(x,y)=>x==c&&y==c;let t;
if(k=='median')t='Middle value of each window';else if(k=='canny')t='Gaussian blur, Sobel gradient, thinning, two thresholds';
else if(k=='box')t=grid(()=>1)+'\n÷ '+n*n;else if(k=='gauss')t=grid((x,y)=>g[x]*g[y]);else if(k=='sharp')t=grid((x,y)=>(mid(x,y)?2.5:0)-1.5*g[x]*g[y]);else if(k=='lap')t=grid((x,y)=>mid(x,y)?n*n-1:-1)+'\n× 9/'+n*n;
else{const[d,s]=dw(k=='emboss'?'sobel':k,n),X=(x,y)=>d[x]*s[y],Y=(x,y)=>s[x]*d[y];t=k=='emboss'?grid((x,y)=>(X(x,y)+Y(x,y))/2):k.endsWith('x')?grid(X):k.endsWith('y')?grid(Y):grid(X)+'\n\n'+grid(Y)+'\n√(X² + Y²)'}$('matrix').textContent=t}
$('size').onchange=matrix;$('kind').onchange=()=>{const k=$('kind').value;$('abs').checked=k=='lap';$('off').value=k=='emboss'?128:0;$('off').oninput();matrix()};
function ui(){$('mask').style.display=mode=='lines'?'':'none';$('bin').hidden=mode!='binary';$('line').hidden=mode!='lines'}
$('modes').onclick=e=>{if(!e.target.dataset.m)return;mode=e.target.dataset.m;[...$('modes').children].forEach(b=>b.classList.toggle('on',b==e.target));ui();go()};
['passes','multi','join','fs','boost','t','method','sm','sens','min','wt','inv'].forEach(i=>$(i).onchange=()=>go());$('t').oninput=()=>go();
$('hist').onpointerdown=e=>{const r=e.target.getBoundingClientRect();$('t').value=(e.clientX-r.left)/r.width*255;if(mode!='binary')$('modes').children[2].click();else go()};
$('otsu').onclick=()=>{const h=Array(256).fill(0);gray.forEach(v=>h[cl(Math.round(v),255)]++);const N=W*H,S=h.reduce((a,v,i)=>a+v*i,0);let w=0,s=0,best=0,t=0;h.forEach((v,i)=>{w+=v;s+=v*i;if(w&&w<N){const q=w*(N-w)*(s/w-(S-s)/(N-w))**2;if(q>best){best=q;t=i}}});$('t').value=t;go()};
$('orig').onpointerdown=()=>{$('over').hidden=true;if(src)vx.putImageData(new ImageData(src,W,H),0,0)};$('orig').onpointerup=$('orig').onpointerleave=()=>go();
function save(name,data){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('png').onclick=()=>view.toBlob(b=>save('processed.png',b));
$('svg').onclick=()=>{const inv=$('inv').checked;save('lines.svg',new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="${inv?'#000':'#fff'}"/><g fill="none" stroke="${inv?'#fff':'#000'}" stroke-width="${$('wt').value}" stroke-linecap="round" stroke-linejoin="round">${paths.map(p=>`<path d="${d(p)}"/>`).join('')}</g></svg>`],{type:'image/svg+xml'}))};
const s=document.createElement('canvas');s.width=600;s.height=450;const q=s.getContext('2d');
[['#cfd8e6',300,225,500,500],['#35507a',300,470,190,150],['#d8a382',300,210,110,145],['#3b2a24',300,110,125,70],['#222',258,195,18,10],['#222',342,195,18,10],['#9c4a42',300,285,42,12]].forEach(([c,x,y,a,b])=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,a,b,0,0,7);q.fill()});
const M=$('mask'),mx=M.getContext('2d');let last;
$('tools').onclick=e=>{const b=e.target.dataset.b;if(b===undefined)return;brush=+b;[...$('tools').children].forEach(x=>x.classList.toggle('on',x==e.target));M.style.pointerEvents=brush?'auto':'none';M.style.touchAction=brush?'none':'auto';if(brush){$('hide').checked=false;M.style.opacity=''}};
function paint(e){const c=M.getBoundingClientRect(),k=W/c.width,x=(e.clientX-c.left)*k,y=(e.clientY-c.top)*k,r=$('brush').value*k,[px,py]=last||[x,y],n=Math.ceil(Math.hypot(x-px,y-py)/(r/3))||1,v=brush%3;
for(let s=1;s<=n;s++){const cx=px+(x-px)*s/n,cy=py+(y-py)*s/n;for(let j=Math.max(0,cy-r|0);j<Math.min(H,cy+r);j++)for(let i=Math.max(0,cx-r|0);i<Math.min(W,cx+r);i++)if((i-cx)**2+(j-cy)**2<=r*r)reg[j*W+i]=v;
mx.beginPath();mx.arc(cx,cy,r,0,7);mx.globalCompositeOperation='destination-out';mx.fill();if(v){mx.globalCompositeOperation='source-over';mx.fillStyle=v==1?'#00a84f':'#e0261c';mx.fill()}}last=[x,y]}
M.onpointerdown=e=>{M.setPointerCapture(e.pointerId);last=null;paint(e)};M.onpointermove=e=>{if(M.hasPointerCapture(e.pointerId))paint(e)};M.onpointerup=()=>go();
$('clear').onclick=()=>{reg.fill(0);mx.clearRect(0,0,W,H);go()};
matrix();ui();load(s);

function composite(c=document.createElement('canvas')){c.width=W;c.height=H;const x=c.getContext('2d');x.putImageData(new ImageData(src,W,H),0,0);x.globalCompositeOperation=$('inv').checked?'screen':'multiply';x.drawImage(view,0,0);return c}
function preview(){const on=$('olay').checked&&!!src;$('over').hidden=!on;if(on)composite($('over'))}
$('olay').onchange=preview;
$('olsave').onclick=()=>composite().toBlob(b=>save('overlay.png',b));
$('hide').onchange=()=>{const h=$('hide').checked;if(h)$('tools').children[0].click();M.style.opacity=h?'0':''};
