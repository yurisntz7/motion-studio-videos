// C7.2 — ChatGPT + Claude | carregar após moveis_persp.js
// Mundo: x = esquerda do móvel (exceto monitor e cavalete: centro), z = frente.
// Todas as âncoras retornadas são 2D no referencial da camada; mundo contém 3D.
// Não redefine PERSP, não posiciona personagens, não altera C7.1.
function ancoraC72(x,y,z){return {p:persp(x,y,z),mundo:[x,y,z]};}
function tampoC72(x,y,z,w,p,cor,lw=0){poliPersp([[x,y,z],[x+w,y,z],[x+w,y,z+p],[x,y,z+p]],cor,lw);}
function caixaC72(x,y,z,w,h,p,cor,lw=3){blocoPerspC7(x,y,z,w,h,p,{frente:cor},lw);}
const CORES_PROD_C72=['#d85b56','#e9b84f','#61a77c','#629ac7','#b58ac3','#e29a62'];

// 1. Produtos genéricos: caixas, latas e garrafas sem marcas.
// y é a superfície de apoio; desenho em coordenadas locais projetadas.
function produtoPerspC72(x,y,z,o={}){
 const w=o.largura??38,h=o.altura??76,p=o.profundidade??30;
 const cor=o.cor??CORES_PROD_C72[0],tipo=o.tipo??'caixa';
 if(tipo==='caixa'){
  caixaC72(x,y-h,z,w,h,p,cor,1.6);
  planoLocalC7(x,y,z,()=>{rr(4,-h*.64,w-8,h*.29,2,'#f5eddb',0);line(8,-h*.49,w-8,-h*.49,1.7,shade(cor,-.25));});
 }else{
  // Cilindro aproximado, com base no plano de apoio.
  planoLocalC7(x+w/2,y,z+p/2,()=>{
   const r=w/2, e=Math.min(6,p*.16);
   if(tipo==='garrafa'){
    X.beginPath();X.moveTo(-r, -e);X.lineTo(-r,-h*.66);X.quadraticCurveTo(-r,-h*.76,-r*.38,-h*.82);X.lineTo(-r*.38,-h+8);X.lineTo(r*.38,-h+8);X.lineTo(r*.38,-h*.82);X.quadraticCurveTo(r,-h*.76,r,-h*.66);X.lineTo(r,-e);X.quadraticCurveTo(0,0,-r,-e);X.closePath();fs(cor,1.6);rr(-r*.43,-h,r*.86,10,2,shade(cor,-.24),1.3);
   }else{rr(-r,-h,w,h-e,3,cor,1.6);el(0,-h,w/2,e,shade(cor,.22),1.3);}
   rr(-r+3,-h*.57,w-6,h*.27,2,'#f4ecdc',0);
   line(-r*.48,-h*.45,r*.48,-h*.45,1.6,shade(cor,-.22));
  });
 }
 return ancoraC72(x+w/2,y-h*.5,z+p/2);
}

// 2. Prateleira: fundo sólido, níveis com espessura, mercadorias determinísticas.
function prateleiraPersp(x,z=0,o={}){
 const w=o.largura??620,h=o.altura??790,p=o.profundidade??160,n=o.niveis??4;
 const metal='#8594a3',fundo='#d7dfe1',t=18,base=45,passo=(h-base)/n;
 contatoC7(x,z,w,p,.16);
 caixaC72(x,-h,z+p-14,w,h,14,fundo,2);
 const apoios=[];
 for(let j=n-1;j>=0;j--){
  const y=-base-j*passo;
  caixaC72(x,y,z,w,t,p,metal,2.5);
  const qtd=Math.max(1,Math.floor((w-40)/62)),dx=(w-40)/qtd;
  for(let fila=1;fila>=0;fila--){
   for(let i=0;i<qtd;i++){
    const id=i+j*17+(o.semente??0),pw=Math.min(39,dx-8),ph=Math.min(passo-30,64+(id%4)*13);
    const px=x+20+i*dx+(fila?5:0),pz=z+18+fila*(p*.45);
    produtoPerspC72(px,y,pz,{largura:pw,altura:ph,profundidade:Math.min(28,p*.2),cor:CORES_PROD_C72[id%6],tipo:['caixa','lata','garrafa'][id%3]});
    if(!fila)apoios.push({nivel:j,indice:i,...ancoraC72(px+pw/2,y,pz+14)});
   }
  }
  // Borda frontal da prateleira (sem sobrepor produtos).
  caixaC72(x,y,z,w,t,7,'#b9c4cd',1.5);
  for(let i=0;i<qtd;i+=2)planoLocalC7(x+20+i*dx,y+4,z,()=>rr(0,0,24,9,1,'#f8f6eb',0));
 }
 for(const px of [x,x+w-15])caixaC72(px,-h,z,15,h,p,metal,2.5);
 caixaC72(x,-h,z,w,19,p,metal,2.5);
 return {apoios,etiqueta:(dx,y)=>ancoraC72(x+dx,y,z),altura:h};
}

// 3. Caixa com esteira e scanner; fases para oclusão do operador.
function caixaMercadoPersp(x,z=0,o={}){
 const w=o.largura??600,h=o.altura??270,p=o.profundidade??210,T=o.T??0;
 const etapa=o.etapa??'tudo';
 if(etapa!=='frente'){
  contatoC7(x,z,w,p,.18);
  caixaC72(x+16,-h+24,z+18,w-32,h-24,p-36,'#d5dde3',3);
  caixaC72(x,-h,z,w,24,p,'#9aa6b2',3);
  tampoC72(x+24,-h-1,z+22,w*.59,p-44,'#454b57',2);
  // Faixas transversais que seguem a superfície da esteira.
  const L=w*.59,desloc=((T*45)%42+42)%42;
  for(let d=desloc;d<L;d+=42)linhaPerspC7([x+24+d,-h-2,z+25],[x+24+d,-h-2,z+p-25],1.6,'#626975');
  tampoC72(x+w*.66,-h-2,z+55,70,64,'#303746',2);
  linhaPerspC7([x+w*.66+8,-h-3,z+86],[x+w*.66+62,-h-3,z+86],2,'#e45a53');
  for(let i=0;i<3;i++)produtoPerspC72(x+38+i*72,-h,z+65,{largura:39,altura:58+i*8,cor:CORES_PROD_C72[i],tipo:['caixa','garrafa','lata'][i]});
  monitorPerspC72(x+w*.84,-h,z+p-65,{largura:116,altura:77,modo:'caixa'});
 }
 if(etapa!=='fundo'){
  // Frente opaca: utilizar depois do operador apenas se ele estiver atrás.
  caixaC72(x,-h,z,w,24,8,'#aab7c0',3);
  planoLocalC7(x,-h+28,z+18,()=>{rr(14,10,w-60,h-62,7,'#e8edf0',2);rr(w*.67,25,w*.18,18,4,'#668798',0);});
 }
 return {esteira:ancoraC72(x+w*.33,-h,z+p*.5),scanner:ancoraC72(x+w*.66+35,-h,z+87),apoio:(dx,dz=0)=>persp(x+dx,-h,z+dz)};
}

// 4. Monitor sobre superfície: base, haste e tela.
function monitorPerspC72(x,y,z,o={}){
 const w=o.largura??225,h=o.altura??145,modo=o.modo??'executivo';
 caixaC72(x-w*.25,y-8,z-20,w*.5,8,46,'#555b67',2);
 caixaC72(x-10,y-48,z,20,40,18,'#555b67',2);
 caixaC72(x-w/2,y-48-h,z+5,w,h,15,'#272d39',3);
 planoLocalC7(x,y-48,z+5,()=>{
  rr(-w/2+8,-h+8,w-16,h-16,4,'#182638',0);
  if(modo==='caixa'){txt('R$',0,-h*.57,Math.min(28,w*.24),'#7fe0a8');line(-w*.28,-h*.28,w*.28,-h*.28,3,'#7fe0a8');}
  else{for(let i=0;i<5;i++)rr(-w*.38+i*w*.15,-h*.2-(i%3+1)*h*.14,w*.085,(i%3+1)*h*.14,2,['#70b3ad','#e4ba66'][i%2],0);line(-w*.4,-h*.19,w*.4,-h*.19,1.5,'#9caab7');}
 });
 return {base:ancoraC72(x,y,z),tela:ancoraC72(x,y-48-h/2,z+5)};
}

// 5. Mesa executiva: tampo, pedestal e painel frontal opcional.
function mesaExecutivoPersp(x,z=0,o={}){
 const w=o.largura??720,h=o.altura??270,p=o.profundidade??250,etapa=o.etapa??'tudo';
 if(etapa!=='frente'){
  contatoC7(x,z,w,p,.20);
  for(const px of [x+25,x+w-110])caixaC72(px,-h+30,z+25,85,h-30,p-50,'#593c2d',3);
  caixaC72(x,-h,z,w,30,p,'#876044',4);
  linhaPerspC7([x+20,-h-1,z+18],[x+w-20,-h-1,z+18],2,'#b18c64');
 }
 if(etapa!=='fundo'){
  if(o.painel!==false)caixaC72(x+105,-h+30,z+16,w-210,h-95,14,'#684934',3);
  caixaC72(x,-h,z,w,30,8,'#765038',3);
 }
 return {altura:h,apoio:(dx,dz=0)=>persp(x+dx,-h,z+dz),monitor:ancoraC72(x+w*.7,-h,z+p*.6),moedas:ancoraC72(x+w*.22,-h,z+p*.35)};
}

// 6. Cadeira executiva: assento a 170, encosto e braços acolchoados.
function cadeiraExecutivaPersp(x,z=0,o={}){
 const w=o.largura??190,p=o.profundidade??160,h=o.assento??170,enc=o.encosto??400,etapa=o.etapa??'tudo';
 const a=x-w/2;
 if(etapa!=='frente'){
  contatoC7(a,z,w,p,.17);
  caixaC72(x-14,-h+24,z+p*.45,28,h-24,28,'#505463',3);
  for(const dx of [-1,1])for(const dz of [0,p-24])caixaC72(x+Math.min(0,dx*w*.43),-20,z+dz,w*.43,17,24,'#666d78',2);
  caixaC72(a+9,-enc,z+p-25,w-18,enc-h,25,'#454650',3);
  caixaC72(a+4,-h,z,w-8,25,p,'#555965',3);
 }
 if(etapa!=='fundo')for(const px of [a,a+w-18]){
  caixaC72(px,-h-55,z+38,18,65,18,'#606775',2);
  caixaC72(px-4,-h-65,z+18,26,13,p-38,'#454650',2);
 }
 return {assento:ancoraC72(x,-h,z+p/2),bracoEsq:ancoraC72(a+9,-h-65,z+45),bracoDir:ancoraC72(a+w-9,-h-65,z+45)};
}

// 7. Maca: estrutura de metal, colchão e travesseiro, frente em z=0.
function macaPersp(x,z=0,o={}){
 const w=o.largura??690,h=o.altura??200,p=o.profundidade??230;
 contatoC7(x,z,w,p,.18);
 for(const px of [x+34,x+w-60])for(const pz of [z+10,z+p-38])caixaC72(px,-h+46,pz,25,h-46,26,'#899da3',3);
 caixaC72(x+50,-65,z+p*.5,w-100,15,20,'#899da3',2);
 caixaC72(x,-h+35,z,w,22,p,'#91a6ad',3);
 caixaC72(x,-h,z,w,37,p,'#e9f2ef',3);
 // Costura e papel descartável.
 tampoC72(x+w*.25,-h-1,z+5,w*.58,p-10,'#f9faf5',1.2);
 caixaC72(x+17,-h-22,z+24,w*.19,22,p-48,'#d6e7e6',2);
 return {apoio:(dx,dz=0)=>persp(x+dx,-h,z+dz),cabeca:ancoraC72(x+w*.11,-h-22,z+p/2),quadril:ancoraC72(x+w*.53,-h,z+p/2)};
}

// 8. Mesa médica com superfície lavável e gaveteiro.
function mesaMedicoPersp(x,z=0,o={}){
 const w=o.largura??520,h=o.altura??270,p=o.profundidade??215,etapa=o.etapa??'tudo';
 if(etapa!=='frente'){
  contatoC7(x,z,w,p,.18);
  caixaC72(x+18,-h+25,z+18,110,h-25,p-36,'#b7d1d2',3);
  for(const pz of [z+12,z+p-36])caixaC72(x+w-42,-h+24,pz,24,h-24,24,'#879b9e',3);
  caixaC72(x,-h,z,w,24,p,'#eff5ef',3);
 }
 if(etapa!=='fundo'){
  caixaC72(x,-h,z,w,24,8,'#dce7e3',3);
  planoLocalC7(x+18,-h+25,z+18,()=>{for(let i=0;i<3;i++){rr(8,12+i*57,94,48,4,'#dce9e6',2);rr(39,23+i*57,32,5,2,'#789397',0);}});
 }
 return {apoio:(dx,dz=0)=>persp(x+dx,-h,z+dz),prontuario:ancoraC72(x+w*.53,-h,z+p*.35)};
}

// 9. Banco da praça: ripas e estrutura metálica, assento a 170.
function bancoPersp(x,z=0,o={}){
 const w=o.largura??430,h=o.assento??170,p=o.profundidade??135,enc=o.encosto??305,etapa=o.etapa??'tudo';
 if(etapa!=='frente'){
  contatoC7(x,z,w,p,.16);
  for(const px of [x+25,x+w-48])caixaC72(px,-enc,z+p-25,23,enc,23,'#47564e',3);
  for(let i=0;i<3;i++)caixaC72(x,-enc+12+i*36,z+p-25,w,28,18,'#9b7450',2.5);
  for(let i=0;i<3;i++)caixaC72(x,-h,z+i*p/3,w,18,p/3-4,'#a47b55',2.5);
 }
 if(etapa!=='fundo')for(const px of [x+25,x+w-48])caixaC72(px,-h+18,z+8,23,h-18,23,'#47564e',3);
 return {assento:dx=>ancoraC72(x+dx,-h,z+p/2),altura:h};
}

// 10. Cavalete: tripé, suporte do quadro e âncora de pincel.
// x = centro, como cavalete() antigo. Quadro frontal em z=0.
function cavaletePersp(x,z=0,o={}){
 const s=o.escala??1,cor=o.cor??'#ff7a3d';
 const P=(a,b,c)=>[x+a*s,b*s,z+c*s];
 contatoC7(x-85*s,z,170*s,145*s,.12);
 linhaPerspC7(P(0,-310,20),P(5,0,145),10*s,'#67492f');
 linhaPerspC7(P(0,-310,15),P(-80,0,0),11*s,'#98724e');
 linhaPerspC7(P(0,-310,15),P(80,0,0),11*s,'#98724e');
 linhaPerspC7(P(-55,-115,4),P(55,-115,4),7*s,'#765535');
 caixaC72(x-100*s,-285*s,z,200*s,145*s,12*s,'#f5f0e3',3*s);
 planoLocalC7(x,-285*s,z,()=>{X.save();X.scale(s,s);ci(-35,55,26,cor,0);poly([[-84,126],[-5,46],[84,126]],'#4d9770',0);poly([[-20,126],[45,73],[84,126]],'#78b28b',0);X.restore();});
 caixaC72(x-108*s,-140*s,z-3*s,216*s,12*s,35*s,'#9b7450',2.5*s);
 return {pintura:(dx=0,dy=70)=>ancoraC72(x+dx*s,(-285+dy)*s,z),apoioPincel:ancoraC72(x,-140*s,z+8*s)};
}
