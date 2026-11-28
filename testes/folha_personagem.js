function renderAt(T){X=G0;X.setTransform(1,0,0,1,0,0);X.fillStyle='#e9e3f2';X.fillRect(0,0,W,H);
 const views=[[0,false],[.5,false],[1,false],[0,true]];
 views.forEach(([y,b],i)=>{pessoa(DAVI,{x:150+i*260,y:640,s:.62,yaw:y,costas:b,dir:1,t:T,ex:EXP.neutro})});
 const ex=['alegria','surpresa','medo','tristeza','desespero','alivio','curioso','determinado','susto','neutro'];
 ex.forEach((n,i)=>{X.save();X.translate(110+(i%5)*215,900+Math.floor(i/5)*300);X.scale(1.05,1.05);cabeca(DAVI,{yaw:0,dir:1,t:T},EXP[n],T);X.restore();txt(n,110+(i%5)*215,1035+Math.floor(i/5)*300,26,OL,{font:'Inter, sans-serif',weight:'800'})});
 const vs=['rest','A','E','I','O','U','M','F'];vs.forEach((v,i)=>{X.save();X.translate(80+i*130,1560);X.scale(.7,.7);cabeca(DAVI,{yaw:0,dir:1,t:T,boca:VIS[v]},EXP.neutro,T);X.restore();txt(v,80+i*130,1650,24,OL)});
 ['relaxada','aberta','punho','aponta','segura','joinha'].forEach((f,i)=>{mao(110+i*170,1780,-PI/2,f,DAVI.pele,1.4)});
 pessoa(ROSA,{x:900,y:1400,s:.5,yaw:.3,dir:-1,t:T,ex:EXP.alegria,maos:[[60,-430],[-60,-200]],formaMaos:['aberta','relaxada']});
}
window.STUDIO={renderAt,duration:()=>1};
