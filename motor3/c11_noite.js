// Integrado sem alterações (autoria: ChatGPT, entrega C11.4)
// C11.4 - ChatGPT. Terra firme cinematografica. Sem rede, sem estado temporal.
const C114 = (() => {
  const P = Math.PI, Q = 2*P;
  const mix = (a,b,k)=>a+(b-a)*k;
  const sat = v=>Math.max(0,Math.min(1,v));
  const h = n=>hash(n);
  const col=(a,b,k)=>mixc(a,b,sat(k));
  function lunar(k=1){k=sat(k);return {k, sky:[col('#02060d','#06101f',k),col('#0b1626','#1c3150',k)], ground:col('#080d13','#35485a',k), ridge:col('#080e18','#24364c',k), grass:col('#111820','#62747e',k)};}
  function path(ctx,pts,fill){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
  function disk(ctx,x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Q);ctx.fillStyle=c;ctx.fill();}
  function sky(L,seed,ax,ay){
    X.save(); X.setTransform(1,0,0,1,0,0); X.globalAlpha=1; X.globalCompositeOperation='source-over';
    const horizon=camTela(0,PERSP.hz,1)[1]; const g=X.createLinearGradient(0,0,0,Math.max(1,horizon));g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);X.fillStyle=g;X.fillRect(0,0,W,H);
    for(let i=0;i<300;i++){const n=seed+i*13;const y=h(n+1)*Math.max(0,horizon-12),b=h(n+2);X.globalAlpha=(.20+.67*b)*(1-.45*L.k);disk(X,h(n)*W,y,.65+1.6*b**4,'#eaf2ff');}X.globalAlpha=1;
    if(L.k>0){const [x,y]=camTela(ax,ay,1),r=42*CAM.z;const glow=X.createRadialGradient(x,y,r*.2,x,y,r*4);glow.addColorStop(0,`rgba(170,202,242,${.27*L.k})`);glow.addColorStop(1,'rgba(170,202,242,0)');disk(X,x,y,r*4,glow);X.globalAlpha=L.k;disk(X,x,y,r,'#e9eef7');X.globalAlpha=.14*L.k;disk(X,x-r*.25,y-r*.15,r*.34,'#68758a');disk(X,x+r*.32,y+r*.18,r*.22,'#68758a');}
    X.restore();
  }
  function ridge(base,amp,seed,c){const pts=[[-12000,5000]];for(let x=-12000;x<=12000;x+=90)pts.push([x,base-amp*(.55+.34*noise1(x*.0019+seed)+.14*noise1(x*.006+seed))]);pts.push([12000,5000]);path(X,pts,c);}
  function tree(x,y,s,seed,L,pine){
    X.save();X.translate(x,y);X.scale(s,s);const bark=col('#080b10','#35404a',L.k*.65),leaf=col('#080e13','#263a42',L.k*.7);
    path(X,[[-10,0],[-7,-168],[5,-204],[11,0]],bark);
    for(let j=0;j<5;j++){const side=j%2?1:-1,yy=-60-j*25;path(X,[[0,yy+12],[side*(48+j*5),yy-50],[side*8,yy-9]],bark);}
    if(pine){for(let j=0;j<5;j++){const yy=-210+j*32,ww=20+j*16;path(X,[[0,yy-60],[-ww,yy+30],[-ww*.45,yy+22],[ww,yy+34]],leaf);}}
    else{for(let j=0;j<24;j++){const n=seed+j*9;const a=h(n)*Q,r=Math.sqrt(h(n+1))*62;const xx=Math.cos(a)*r,yy=-180+Math.sin(a)*r*.65;disk(X,xx,yy,19+h(n+2)*25,col(leaf,'#536876',L.k*h(n+3)*.20));}}
    X.restore();
  }
  function ground(L,mode,seed,T,ax){
    const hz=PERSP.hz;const g=X.createLinearGradient(0,hz,0,900);g.addColorStop(0,col(L.sky[1],L.ground,.5));g.addColorStop(.38,L.ground);g.addColorStop(1,col('#030609',L.ground,.35));X.fillStyle=g;X.fillRect(-12000,hz-1,24000,6000);
    ridge(hz+48,150,seed+2,col(L.ridge,L.sky[1],.32));ridge(hz+85,110,seed+13,L.ridge);
    if(mode==='floresta'){
      const pts=[];for(let z=0;z<=4000;z+=100){const center=130*Math.sin(z*.001);pts.push(persp(center-140,0,z));}for(let z=4000;z>=0;z-=100){const center=130*Math.sin(z*.001);pts.push(persp(center+140,0,z));}path(X,pts,col('#11141a','#53606a',L.k*.65));
    }
    // Casas afastadas, luz artificial independente do luar.
    if(mode==='cidade'){
      const [cx,cy]=persp(200,0,3500);const glow=X.createRadialGradient(cx,cy-45,0,cx,cy-45,320);glow.addColorStop(0,'rgba(246,184,106,.15)');glow.addColorStop(1,'rgba(246,184,106,0)');disk(X,cx,cy-45,320,glow);
      for(let i=0;i<23;i++){const n=seed+700+i*19,z=4200+h(n)*2100,x=(h(n+1)-.5)*4800;const [px,py]=persp(x,0,z),s=perspEsc(z),w=(100+h(n+2)*130)*s,hh=(80+h(n+3)*100)*s;X.fillStyle=col('#10151e','#34434f',L.k*.7);X.fillRect(px-w/2,py-hh,w,hh);path(X,[[px-w*.62,py-hh],[px,py-hh-w*.28],[px+w*.62,py-hh]],'#111722');for(let j=0;j<3;j++)if(h(n+j+8)>.27){X.fillStyle=j%2?'#e4b879':'#f6d29e';X.fillRect(px-w*.36+j*w*.28,py-hh*.68,w*.16,hh*.23);}}
    }
    const trees=[];const count=mode==='floresta'?52:mode==='cidade'?14:22;
    for(let i=0;i<count;i++){const n=seed+i*23,z=150+h(n)*6500,side=i%2?1:-1;const x=mode==='floresta'?side*(350+h(n+1)*1800):(h(n+1)-.5)*8500;trees.push({x,z,s:.7+h(n+2)*1.4,n});}trees.sort((a,b)=>b.z-a.z);
    for(const t of trees){const [x,y]=persp(t.x,0,t.z),s=perspEsc(t.z)*t.s;if(L.k>.001){const dir=ax>=t.x?-1:1;X.save();X.globalAlpha=.24*L.k;path(X,[[x-9*s,y],[x+12*s,y],[x+dir*180*s,y+55*s],[x+dir*220*s,y+62*s]],'#02050b');X.restore();}tree(x,y,s,t.n,L,mode==='floresta');}
    // Relva em perspectiva, pequenas oscilações determinísticas.
    for(let i=0;i<650;i++){const n=seed+9000+i*11,z=40+h(n)**2*4200,xx=(h(n+1)-.5)*10000;if(mode==='floresta'&&Math.abs(xx-130*Math.sin(z*.001))<155)continue;const [x,y]=persp(xx,0,z),s=perspEsc(z),a=(5+h(n+2)*24)*s;X.strokeStyle=L.grass;X.globalAlpha=.15+h(n+3)*.35;X.lineWidth=Math.max(.7,1.5*s);X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x-2*s,y-a*.6,x+Math.sin(T*.9+n)*4*s,y-a);X.stroke();}X.globalAlpha=1;
  }
  function draw(T,o={}){const L=lunar(o.lua??1),seed=o.seed??114,mode=o.tipo??'campo',ax=o.astroX??420,ay=o.astroY??-980; if(!['campo','cidade','floresta'].includes(mode))throw Error('C114: tipo invalido');const prev={...PERSP};X.save();try{perspDef({hz:o.hz??-560,fx:CAM.x,d:1600});sky(L,seed,ax,ay);camada(1,()=>{X.save();try{ground(L,mode,seed,T,ax);}finally{X.restore();}});}finally{perspDef(prev);X.restore();}}
  return {draw,luzLunar:lunar};
})();
function noiteTerra(T,o={}){return C114.draw(T,o);}
