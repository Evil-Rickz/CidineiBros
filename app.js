(()=>{'use strict';
const $=s=>document.querySelector(s),cv=$('#c'),x=cv.getContext('2d'),app=$('#app'),ui=$('#ui');
const H=450,GY=372,PX=140,FW=124,FH=143,rn=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),td=()=>new Date().toLocaleDateString('sv');
const im=s=>{const i=new Image;i.src='media/'+s;return i},SP=im('sprites.png'),PI=im('pipe-sm.png'),GR=im('ground.jpg'),CL=im('cloud.png');
let W=900;

/* ---------- Save ---------- */
let S={coins:0,best:0,up:{dj:0,mg:0,x2:0,ss:0},own:[0],tr:0,streak:0,last:'',m:null,mute:0};
try{Object.assign(S,JSON.parse(localStorage.cidinei||'{}'))}catch(e){}
const sv=()=>{try{localStorage.cidinei=JSON.stringify(S)}catch(e){}};

/* ---------- Dados ---------- */
const UP=[['dj','Pulo duplo','Pule de novo no ar',1,200],['mg','Ímã','+2s de duração por nível',5,80],['x2','Pontos 2×','+2s de duração por nível',5,80],['ss','Escudo inicial','Comece cada corrida protegido',1,300]];
const TR=[['Nenhum',0],['Fogo 🔥',150],['Gelo ❄️',300],['Arco-íris 🌈',500]];
const MT=[['coin','Colete {g} moedas',[40,70,110]],['score','Faça {g} pontos numa corrida',[800,1500,2500]],['jump','Desvie de {g} obstáculos',[20,35,60]],['pw','Pegue {g} power-ups',[2,4,6]]],MR=40;
const PU=[['sh','🛡️','#5ec8ff'],['mg','🧲','#ff6b6b'],['x2','2×','#ffd43b']];

/* ---------- Áudio (sintetizado) ---------- */
let AC;
const beep=(f,d=.1,ty='square',v=.05,e=0)=>{if(S.mute)return;try{AC=AC||new AudioContext;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=ty;o.frequency.setValueAtTime(f,n);if(e)o.frequency.exponentialRampToValueAtTime(e,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(1e-4,n+d);o.connect(g).connect(AC.destination);o.start();o.stop(n+d)}catch(_){}};
const jingle=a=>a.forEach((f,i)=>setTimeout(()=>beep(f,.12,'triangle',.07),i*90));

/* ---------- Estado ---------- */
let st='menu',scr='',sp=220,sc=0,dist=0,rc=0,cmb=0,cd=0,shk=0,inv=0,spT=0,buf=0,coy=0,sl=0,trT=0,duT=0,tt=0,lt=0,gx=0,cld=0,revived=0,held=0,down=0,nsig='';
let P,ob=[],cn=[],pu=[],pt=[],tx=[],pw,rs;
const ST=Array.from({length:60},()=>({x:Math.random(),y:Math.random()*.6,r:rn(.6,1.8),p:rn(0,6)}));

function reset(){P={y:GY,vy:0,g:1,j:0,sl:0,sq:1,fr:0,dead:0,rot:0};ob=[];cn=[];pu=[];pt=[];tx=[];pw={sh:S.up.ss?1:0,mg:0,x2:0};rs={coin:0,score:0,jump:0,pw:0};sc=dist=rc=cmb=cd=inv=buf=sl=0;spT=520;revived=0}
const bx=()=>{const h=P.sl?50:94;return{x:PX-20,y:P.y-h,w:40,h}};
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const add=v=>{sc+=v*(pw.x2>0?2:1)};
const pop=(s,X,Y,c='#fff')=>tx.push({x:X,y:Y,s,c,l:.9});
const burst=(X,Y,c,n,v=300)=>{for(let i=0;i<n;i++){const a=rn(0,6.28),s=rn(.2,1)*v;pt.push({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-100,l:rn(.4,.9),m:.9,c,r:rn(2,5),g:600})}};
const dust=n=>{for(let i=0;i<n;i++)pt.push({x:PX-10,y:P.y-2,vx:-rn(60,170)-sp*.15,vy:-rn(20,90),l:.4,m:.4,c:'#e0d2b0',r:rn(2,5),g:200})};

/* ---------- Missões / presente ---------- */
function mis(){if(S.m&&S.m.d==td())return S.m;let r=+td().replace(/-/g,'');const q=()=>(r=r*16807%2147483647)/2147483647;
  const ix=[0,1,2,3].sort(()=>q()-.5).slice(0,3);S.m={d:td(),l:ix.map(i=>({i,g:MT[i][2][q()*3|0],p:0,ok:0}))};sv();return S.m}
function fin(){const nb=sc>S.best;if(nb)S.best=sc|0;S.coins+=rc;rs.score=sc|0;S.runs=(S.runs||0)+1;const done=[];
  mis().l.forEach(m=>{if(m.ok)return;const k=MT[m.i][0];m.p=k=='score'?Math.max(m.p,rs[k]):m.p+rs[k];if(m.p>=m.g){m.ok=1;S.coins+=MR;done.push(m)}});sv();return{nb,done}}

/* ---------- Jogo ---------- */
function spawn(){const x0=W+60,r=Math.random();let w;
  if(r<.5||sc<150){const h=rn(52,92)|0;w=h*.84;ob.push({t:'p',x:x0,w,h,y:GY-h});arc(x0+w/2,h)}
  else if(r<.75){const h=rn(52,80)|0,a=h*.84;w=a*2+8;ob.push({t:'p',x:x0,w:a,h,y:GY-h},{t:'p',x:x0+a+8,w:a,h,y:GY-h});arc(x0+w/2,h+10,9)}
  else{const lo=Math.random()<.5;w=46;ob.push({t:'b',x:x0,w,h:34,y:lo?GY-34:GY-98});for(let i=0;i<5;i++)cn.push({x:x0+140+i*34,y:lo?GY-120:GY-28})}
  if(Math.random()<.14){const k=PU[Math.random()*3|0];pu.push({k:k[0],e:k[1],c:k[2],x:x0+rn(240,360),y:GY-rn(100,140)})}
  spT=w+sp*.78+rn(0,sp*.7)+120}
function arc(cx,h,n=7){for(let i=0;i<n;i++)cn.push({x:cx+(i-(n-1)/2)*34,y:GY-h-38-Math.sin(i/(n-1)*Math.PI)*62})}

function doJump(){if(P.g||coy>0){P.vy=-700;P.g=0;coy=0;P.j=1;P.sq=1.3;buf=0;beep(330,.18,'square',.05,700);dust(5)}
  else if(S.up.dj&&P.j<2){P.vy=-620;P.j=2;buf=0;P.sq=1.25;beep(440,.18,'square',.05,900);burst(PX,P.y-10,'#fff',8,160)}}

function hurt(){if(pw.sh){pw.sh=0;inv=1.3;shk=10;burst(PX,P.y-50,'#6cf',24);beep(220,.3,'sawtooth',.08,80);pop('Escudo!',PX,P.y-120,'#5ec8ff')}else die()}
function die(){st='over';P.dead=1;P.vy=-520;P.g=0;shk=16;burst(PX,P.y-50,'#ff5a5a',32,420);beep(200,.5,'sawtooth',.1,40);navigator.vibrate&&navigator.vibrate(120);
  setTimeout(()=>{if(st!='over')return;if(!revived&&S.coins+rc>=50){panel(`<h2>💥 Ops!</h2><p class=sub>Continuar de onde parou?</p><button class="bt big" data-a=rev>💖 Reviver · 50🪙</button><button class=bt data-a=giveup>Desistir</button><small>Você tem 🪙 ${S.coins+rc}</small>`)}else A.giveup()},750)}

function upd(dt){const pl=st=='play';
  sp=pl?Math.min(780,330+sc*.13):st=='menu'?220:Math.max(0,sp-1100*dt);
  gx+=sp*dt;cld+=sp*.1*dt;shk=Math.max(0,shk-30*dt);cd-=dt;if(cd<=0)cmb=0;inv-=dt;
  if(pl){if(buf>0){buf-=dt;doJump()}coy=P.g?.1:coy-dt;
    if(down&&P.g)sl=.3;else if(down)P.vy=Math.max(P.vy,900);sl-=dt;P.sl=sl>0&&P.g?1:0}
  P.vy+=1900*(pl&&P.vy<0&&!held?2.4:1)*dt;P.y+=P.vy*dt;
  if(P.y>=GY){if(!P.g&&P.vy>250&&!P.dead){P.sq=.75;dust(8);beep(120,.06,'triangle',.05)}P.y=GY;P.vy=0;P.g=1;P.j=0}else P.g=0;
  P.sq+=(1-P.sq)*Math.min(1,dt*10);P.fr+=dt*(7+sp/70);if(P.dead&&!P.g)P.rot+=dt*8;
  if(P.g&&!P.dead&&sp>0&&(duT-=dt)<=0){duT=.09;dust(1)}
  if(pl){const d=sp*dt,b=bx();dist+=d;add(d*.05);
    pw.mg=Math.max(0,pw.mg-dt);pw.x2=Math.max(0,pw.x2-dt);if((spT-=d)<=0)spawn();
    if(S.tr&&(trT-=dt)<=0){trT=.025;pt.push({x:PX-26,y:P.y-rn(10,90),vx:-rn(80,200),vy:rn(-30,30),l:.5,m:.5,g:0,r:rn(3,6),c:S.tr==1?(Math.random()<.5?'#ff7a1a':'#ffd43b'):S.tr==2?'#7fe3ff':`hsl(${tt*300%360},95%,60%)`})}
    for(const o of ob){o.x-=(o.t=='b'?sp+150:sp)*dt;
      if(!o.d&&o.x+o.w<PX-20){o.d=1;rs.jump++;add(10);pop('+10',PX+30,P.y-110,'#fff')}
      if(inv<=0&&ov(b,{x:o.x+6,y:o.y+5,w:o.w-12,h:o.h-7}))hurt()}
    for(const c of cn){c.x-=d;if(pw.mg>0){const dx=PX-c.x,dy=P.y-50-c.y,L=Math.hypot(dx,dy)||1;if(L<240){c.x+=dx/L*780*dt;c.y+=dy/L*780*dt}}
      const nx=cl(c.x,b.x,b.x+b.w),ny=cl(c.y,b.y,b.y+b.h);
      if((c.x-nx)**2+(c.y-ny)**2<(14+(pw.mg>0?10:0))**2){c.d=1;rc++;rs.coin++;cmb=Math.min(cmb+1,10);cd=1.4;const g=5*cmb;add(g);if(cmb>1)pop('+'+g,c.x,c.y-16,'#ffd43b');burst(c.x,c.y,'#ffd43b',5,160);beep(880+cmb*70,.07,'square',.04)}}
    for(const u of pu){u.x-=d;if(ov(b,{x:u.x-18,y:u.y-18,w:36,h:36})){u.d=1;rs.pw++;pw[u.k]=u.k=='sh'?1:u.k=='mg'?6+2*S.up.mg:8+2*S.up.x2;burst(u.x,u.y,u.c,16);pop(u.e=='2×'?'Pontos 2×!':u.e,u.x,u.y-24,u.c);jingle([523,659,784,1047])}}
    ob=ob.filter(o=>o.x>-150);cn=cn.filter(c=>!c.d&&c.x>-30);pu=pu.filter(u=>!u.d&&u.x>-40)}
  else if(st=='over'){for(const a of[ob,cn,pu])a.forEach(o=>o.x-=sp*dt)}
  for(const p of pt){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}pt=pt.filter(p=>p.l>0);
  for(const t of tx){t.l-=dt;t.y-=40*dt}tx=tx.filter(t=>t.l>0)}

/* ---------- Render ---------- */
const K=[[109,213,255,205,244,255,0],[255,150,90,255,211,154,.3],[11,18,51,42,58,122,1],[255,150,90,255,211,154,.3],[109,213,255,205,244,255,0]];
const hills=(off,col,amp,base)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<=W+12;i+=12){const p=i+off;x.lineTo(i,base-amp*(.5+.3*Math.sin(p*.006)+.2*Math.sin(p*.017+1)))}x.lineTo(W,H);x.fill()};
const E={sc:$('#sc'),hi:$('#hi'),co:$('#co'),cb:$('#cb'),pw:$('#pw'),mt:$('#mt'),hud:$('#hud')};
function draw(){const k=(sc/1200)%1*4,i=k|0,f=k-i,a=K[i],b=K[i+1],L=(j)=>a[j]+(b[j]-a[j])*f|0,nf=a[6]+(b[6]-a[6])*f;
  x.save();if(shk>0)x.translate(rn(-shk,shk)/2,rn(-shk,shk)/2);
  const g=x.createLinearGradient(0,0,0,GY);g.addColorStop(0,`rgb(${L(0)},${L(1)},${L(2)})`);g.addColorStop(1,`rgb(${L(3)},${L(4)},${L(5)})`);x.fillStyle=g;x.fillRect(-20,-20,W+40,H+40);
  if(nf>.3){x.fillStyle='#fff';for(const s of ST){x.globalAlpha=(nf-.2)*(.6+.4*Math.sin(tt*2+s.p));x.beginPath();x.arc(s.x*W,s.y*H,s.r,0,6.3);x.fill()}x.globalAlpha=1}
  x.fillStyle=nf>.5?'#f4f1d0':'#fff6a8';x.globalAlpha=.95;x.beginPath();x.arc(W*.82,70+nf*20,nf>.5?24:34,0,6.3);x.fill();x.globalAlpha=1;
  if(CL.complete)for(let j=0;j<3;j++){const cx=((j*420-cld*(1+j*.4))%(W+360)+W+360)%(W+360)-240;x.globalAlpha=.9;x.drawImage(CL,cx,10+j*34,200-j*30,195-j*28)}x.globalAlpha=1;
  hills(gx*.15,'#8ccdb0',150,GY-30);hills(gx*.35+300,'#58b078',100,GY-8);
  if(GR.complete){const tw=284,th=160,o=gx%tw,n0=Math.floor(gx/tw);for(let j=-1;j<W/tw+2;j++){const n=n0+j,fl=n%2!=0;x.save();x.translate(j*tw-o+(fl?tw:0),GY-16);x.scale(fl?-1:1,1);x.drawImage(GR,0,0,tw,th);x.restore()}}
  x.fillStyle='#0003';x.beginPath();x.ellipse(PX,GY+2,36-(GY-P.y)*.12,7,0,0,6.3);x.fill();
  for(const o of ob){if(o.t=='p')PI.complete&&x.drawImage(PI,o.x,o.y,o.w,o.h);else{x.fillStyle='#ff9a1a';x.beginPath();x.moveTo(o.x+o.w,o.y+17);x.lineTo(o.x+o.w+30+rn(0,12),o.y+17);x.lineTo(o.x+o.w,o.y+8);x.fill();x.fillStyle='#1b1b24';x.beginPath();x.roundRect(o.x,o.y,o.w,o.h,[o.h/2,6,6,o.h/2]);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(o.x+13,o.y+13,7,0,6.3);x.fill();x.fillStyle='#000';x.beginPath();x.arc(o.x+11,o.y+13,3,0,6.3);x.fill();x.strokeStyle='#e22';x.lineWidth=3;x.beginPath();x.moveTo(o.x+5,o.y+4);x.lineTo(o.x+20,o.y+8);x.stroke()}}
  for(const c of cn){x.fillStyle='#ffd43b';x.strokeStyle='#c98a00';x.lineWidth=2;x.beginPath();x.ellipse(c.x,c.y,Math.max(2.5,Math.abs(Math.cos(tt*5+c.x*.02))*11),11,0,0,6.3);x.fill();x.stroke()}
  x.font='22px sans-serif';x.textAlign='center';x.textBaseline='middle';
  for(const u of pu){const y=u.y+Math.sin(tt*4+u.x)*6;x.fillStyle=u.c;x.globalAlpha=.35+.15*Math.sin(tt*8);x.beginPath();x.arc(u.x,y,26,0,6.3);x.fill();x.globalAlpha=1;x.fillStyle='#fff';x.beginPath();x.arc(u.x,y,19,0,6.3);x.fill();x.fillStyle='#222';x.fillText(u.e,u.x,y+1)}
  /* jogador */
  x.save();x.translate(PX,P.y);if(P.dead){x.translate(0,-55);x.rotate(P.rot);x.translate(0,55)}
  if(P.sl){x.rotate(.3);x.scale(1.15,.62)}else x.scale(2-P.sq,P.sq);
  if(inv>0&&(tt*20|0)%2)x.globalAlpha=.4;
  const fr=P.g||P.dead?(P.fr|0)%9:cl((P.vy+700)/1400*6|0,0,5);
  if(SP.complete)x.drawImage(SP,fr*FW,(P.g||P.dead?0:1)*FH,FW,FH,-52,-120,104,120);x.restore();
  if(pw.sh){x.strokeStyle='#8fdcff';x.fillStyle='#5ec8ff33';x.lineWidth=3;x.beginPath();x.arc(PX,P.y-55,64+Math.sin(tt*6)*2,0,6.3);x.fill();x.stroke()}
  for(const p of pt){x.globalAlpha=cl(p.l/p.m,0,1);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,6.3);x.fill()}x.globalAlpha=1;
  x.font='700 22px Fredoka,sans-serif';x.lineWidth=4;x.strokeStyle='#0008';
  for(const t of tx){x.globalAlpha=cl(t.l*2,0,1);x.fillStyle=t.c;x.strokeText(t.s,t.x,t.y);x.fillText(t.s,t.x,t.y)}x.globalAlpha=1;
  if(nf>0){x.fillStyle=`rgba(4,8,40,${nf*.45})`;x.fillRect(-20,-20,W+40,H+40)}
  x.restore();
  /* HUD */
  E.sc.textContent=sc|0;E.hi.textContent='🏆 '+Math.max(S.best,sc|0);E.co.textContent='🪙 '+(S.coins+rc);
  E.cb.textContent='COMBO ×'+cmb;E.cb.classList.toggle('on',cmb>1&&st=='play');
  const s=(pw.sh?'<div class=pwc>🛡️ Escudo</div>':'')+(pw.mg>0?`<div class=pwc>🧲 ${pw.mg|0}s</div>`:'')+(pw.x2>0?`<div class=pwc>2× ${pw.x2|0}s</div>`:'');if(s!=nsig){nsig=s;E.pw.innerHTML=s}}

/* ---------- UI ---------- */
const panel=(h,s='')=>{scr=s;ui.className='on';ui.innerHTML=`<div class=pn>${h}</div>`},clear=()=>{scr='';ui.className='';ui.innerHTML=''},hud=v=>E.hud.classList.toggle('hide',!v);
const toast=m=>{const d=document.createElement('div');d.id='toast';d.textContent=m;app.append(d);setTimeout(()=>d.remove(),1900)};
function menu(){st='menu';reset();hud(0);const g=S.last!=td();
  panel(`<h1>CIDINEI<b>BROS</b></h1><p class=sub>🏆 ${S.best} &nbsp;·&nbsp; 🪙 ${S.coins}</p><button class="bt big" data-a=play>▶ JOGAR</button><div class=row><button class=bt data-a=shop>🛒 Loja</button><button class=bt data-a=mis>🎯 Missões</button>${g?'<button class="bt glow" data-a=gift>🎁 Presente</button>':''}</div><small>Espaço/↑ pula (segure = mais alto) · ↓ desliza · P pausa<br>Toque: direita pula · esquerda desliza</small>`,'menu')}
function shop(){panel(`<h2>🛒 Loja <span>🪙 ${S.coins}</span></h2><div class=list>${UP.map(([k,n,d,mx,c])=>{const l=S.up[k],f=l>=mx,p=c*(l+1);return`<div class=it><div><b>${n}</b><small>${d}${mx>1?` (${l}/${mx})`:''}</small></div><button class=bt data-a=up data-k=${k} ${f||S.coins<p?'disabled':''}>${f?'MAX':'🪙 '+p}</button></div>`}).join('')}${TR.map(([n,c],i)=>{const o=S.own.includes(i);return`<div class=it><div><b>Rastro: ${n}</b></div><button class=bt data-a=tr data-k=${i} ${S.tr==i||(!o&&S.coins<c)?'disabled':''}>${S.tr==i?'Em uso':o?'Usar':'🪙 '+c}</button></div>`}).join('')}</div><button class=bt data-a=menu>← Voltar</button>`)}
function missions(){const m=mis();panel(`<h2>🎯 Missões do dia</h2><div class=list>${m.l.map(q=>{const t=MT[q.i];return`<div class="it ${q.ok?'ok':''}"><div><b>${t[1].replace('{g}',q.g)}</b><div class=bar><i style="width:${cl(q.p/q.g*100,0,100)}%"></i></div></div><b>${q.ok?'✅':'+'+MR+'🪙'}</b></div>`}).join('')}</div><small>Novas missões todo dia · recompensa ao fim da corrida</small><button class=bt data-a=menu>← Voltar</button>`)}
function over(r){panel(`<h2>Fim de jogo</h2><div class=score>${sc|0}</div>${r.nb?'<div class=rec>🎉 NOVO RECORDE!</div>':`<p class=sub>🏆 Recorde: ${S.best}</p>`}<p class=sub>🪙 +${rc} moedas · 🚧 ${rs.jump} desvios</p>${r.done.map(m=>`<p class=sub>✅ ${MT[m.i][1].replace('{g}',m.g)} <b>+${MR}🪙</b></p>`).join('')}<button class="bt big" data-a=play>↻ DE NOVO</button><button class=bt data-a=menu>Menu</button>`)}
function start(){reset();st='play';clear();hud(1);sp=330}

const A={play:start,menu,shop,mis:missions,
  rev(){S.coins+=rc;rc=0;S.coins-=50;sv();revived=1;P.dead=0;P.rot=0;P.y=GY;P.vy=0;ob=ob.filter(o=>o.x>PX+420);cn=cn.filter(c=>c.x>PX+100);inv=2.5;pw.sh=0;st='play';clear();pop('Vamos lá!',PX,P.y-130,'#ff8aa8');jingle([392,523,659])},
  giveup(){over(fin())},
  gift(){S.streak=S.last==new Date(Date.now()-864e5).toLocaleDateString('sv')?S.streak+1:1;const r=25*Math.min(S.streak,7);S.coins+=r;S.last=td();sv();jingle([659,784,988,1319]);toast(`🎁 +${r} moedas! Sequência: ${S.streak} dia(s)`);menu()},
  up(k){const l=S.up[k],u=UP.find(v=>v[0]==k),p=u[4]*(l+1);if(l<u[3]&&S.coins>=p){S.coins-=p;S.up[k]++;sv();jingle([523,784]);shop()}},
  tr(k){k=+k;if(!S.own.includes(k)){if(S.coins<TR[k][1])return;S.coins-=TR[k][1];S.own.push(k)}S.tr=k;sv();beep(660,.1);shop()},
  pause(){if(st=='play'){st='pause';panel(`<h2>⏸ Pausado</h2><button class="bt big" data-a=pause>▶ Continuar</button><button class=bt data-a=menu>Sair</button>`)}else if(st=='pause'){st='play';clear()}},
  mute(){S.mute=S.mute?0:1;E.mt.textContent=S.mute?'🔇':'🔊';sv()}};

app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;b.blur();beep(520,.06,'triangle',.05);A[b.dataset.a](b.dataset.k)});
const JK=['Space','ArrowUp','KeyW'],DK=['ArrowDown','KeyS'];
addEventListener('keydown',e=>{const k=e.code;
  if(JK.includes(k)){e.preventDefault();if(e.repeat)return;if(st=='play'){buf=.12;held=1}else if(scr=='menu')start()}
  else if(DK.includes(k)){e.preventDefault();down=1}else if((k=='KeyP'||k=='Escape')&&!e.repeat)A.pause();else if(k=='KeyM')A.mute()});
addEventListener('keyup',e=>{if(JK.includes(e.code))held=0;if(DK.includes(e.code))down=0});
app.addEventListener('pointerdown',e=>{if(st!='play'||e.target.closest('button'))return;const r=app.getBoundingClientRect();if(e.clientX-r.left<r.width*.33)down=1;else{buf=.12;held=1}});
['pointerup','pointercancel'].forEach(v=>addEventListener(v,()=>{held=0;down=0}));
addEventListener('blur',()=>st=='play'&&A.pause());document.addEventListener('visibilitychange',()=>document.hidden&&st=='play'&&A.pause());

function fit(){W=Math.round(H*cl(innerWidth/innerHeight,1.3,2.3));cv.width=W;cv.height=H;const s=Math.min(innerWidth/W,innerHeight/H);app.style.width=W*s+'px';app.style.height=H*s+'px';app.style.fontSize=s*16+'px'}
addEventListener('resize',fit);fit();
E.mt.textContent=S.mute?'🔇':'🔊';
const loop=ts=>{const dt=Math.min(.033,(ts-lt)/1000||0);lt=ts;tt+=dt;if(st!='pause')upd(dt);draw();requestAnimationFrame(loop)};
menu();requestAnimationFrame(loop);
})();
