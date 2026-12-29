// Project the two pairs of ears into the coordinates of the painted scene.
function animateRabbits(canvas, scene, ctx) {
  const plate = new Image();
  const layer=document.createElement('canvas');
  layer.width=300;layer.height=220;
  plate.addEventListener('load',()=>{
    const brush=layer.getContext('2d');
    brush.drawImage(plate,620,538,300,220,0,0,300,220);
    brush.globalCompositeOperation='destination-in';
    for(const [x,y] of [[300,0],[0,220]]){
      const gradient=brush.createLinearGradient(0,0,x,y);
      for(const [v,c] of [[0,'transparent'],[.12,'black'],[.89,'black'],[1,'transparent']])gradient.addColorStop(v,c);
      brush.fillStyle=gradient;brush.fillRect(0,0,300,220);
    }
  });
  plate.src = 'valley.webp';
  let view, reaction = -100;
  let seed=13;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const fur=Array.from({length:150},()=>[random(), random(), random()]);
  const {sin,cos,PI}=Math;
  function resize() {
    const rect=scene.getBoundingClientRect();
    view={x:rect.left,y:rect.top,sx:rect.width/1586,sy:rect.height/992};
  }
  function tickle(){reaction=performance.now()/1000}
  const reach=(t,at,duration)=>Math.exp(-(((t-at)/duration)**2));
  function ear(x,y,len,radius,angle,pitch,twist,bend) {
    // Ring centres follow a flexible spine. The tips lag behind the roots.
    const rows=[],steps=24;
    let X=0,Y=0,Z=0;
    for(let i=0;i<=steps;i++){
      const u=i/steps;
      const tilt=angle+bend*u*u;
      const depth=pitch+.16*u;
      if(i){
        X+=sin(tilt)*cos(depth)*len/steps;
        Y-=cos(tilt)*cos(depth)*len/steps;
        Z+=sin(depth)*len/steps;
      }
      const k=750/(750+Z);
      const r=radius*Math.sqrt(Math.max(0,1-((u-.47)/.53)**2))*k;
      const width=r*Math.hypot(cos(twist),.46*sin(twist));
      rows.push({x:x+X*k,y:y+Y*k,dx:cos(tilt)*width,dy:sin(tilt)*width});
    }
    function point(u,f){
      const v=Math.min(steps-.00001,u*steps), i=Math.floor(v),a=rows[i],b=rows[i+1];
      return [a.x+f*a.dx+(b.x-a.x+f*(b.dx-a.dx))*(v-i),a.y+f*a.dy+(b.y-a.y+f*(b.dy-a.dy))*(v-i)];
    }
    const c=rows[11];
    const grad=ctx.createLinearGradient(c.x-c.dx,c.y-c.dy,c.x+c.dx,c.y+c.dy);
    const warm=twist>.05;
    for(const [p,color] of [[0,'#fff7c5'],[.08,'#ffebb9'],[.2,'#ffded3'],[.57,'#efc9d4'],[.85,'#e3b8cb'],[.95,'#ffe3cb'],[1,'#fffaca']])grad.addColorStop(warm?p:1-p,color);
    ctx.fillStyle=grad;ctx.strokeStyle='#ffedbb';ctx.lineWidth=1.5;
    ctx.beginPath();
    for(const s of [-1,1])for(let i=0;i<=steps;i++)ctx.lineTo(...point(s===-1?i/steps:1-i/steps,s));
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.save();ctx.clip();
    const inner=ctx.createLinearGradient(...point(.08,0),...point(.96,0));
    inner.addColorStop(0,'#e8929d00');inner.addColorStop(.4,'#fa9a97');inner.addColorStop(.85,'#f88477');inner.addColorStop(1,'#eb7f72');
    const facing=sin(twist);
    ctx.globalAlpha=.95*Math.abs(facing);
    ctx.fillStyle=inner;ctx.beginPath();
    for(const s of [-1,1])for(let i=0;i<=steps;i++){
      const q=s<0?i/steps:1-i/steps;
      ctx.lineTo(...point(.09+.81*q,facing*.33+s*.49*Math.sqrt(4*q*(1-q))));
    }
    ctx.closePath();ctx.fill();
    ctx.globalAlpha=1;
    for(const [u,f,k] of fur){
      ctx.strokeStyle=k>.45?'#fff9ea35':'#aa61902b';ctx.lineWidth=.75;
      ctx.beginPath();ctx.moveTo(...point(u,2*f-1));ctx.lineTo(...point(Math.min(1,u+.08),2*f-1+(k-.5)*.15));ctx.stroke();
    }
    ctx.restore();
    for(const [u,f,k] of fur){
      const side=f<.5?-1:1;
      ctx.strokeStyle=k>.5?'#fff0b9c7':'#ffc7a780';ctx.lineWidth=.9;
      const a=point(u,.94*side),b=point(Math.min(1,u+.026),side);
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(b[0]+side*(.6+3*k),b[1]-2*k);ctx.stroke();
    }
  }
  function piece(d,x,y,w,h,dx=0,dy=0){
    ctx.save();ctx.translate(dx,dy);ctx.clip(new Path2D(d));ctx.drawImage(scene,x,y,w,h,x,y,w,h);ctx.restore();
  }
  function heart(x,y,s,opacity){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=opacity;
    ctx.beginPath();ctx.moveTo(0,14);ctx.bezierCurveTo(-31,-6,-11,-21,0,-9);ctx.bezierCurveTo(12,-21,31,-6,0,14);
    const g=ctx.createLinearGradient(0,-14,0,14);
    g.addColorStop(0,'#ff9787');g.addColorStop(.4,'#ff424d');g.addColorStop(1,'#db173c');
    ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#ff9682';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle='#ffe4d7';ctx.beginPath();ctx.ellipse(-9,-7,3,1.4,-.7,0,2*PI);ctx.fill();ctx.restore();
  }
  function paint(now){
    if(!view||!plate.naturalWidth||!scene.naturalWidth)return;
    const t=now/1000,age=t-reaction;
    const nuzzle=reach(t%8,4.5,1.3)+.7*reach(age,.55,.42);
    const turn=reach(t%5.2,1.2,.22)+.4*reach(t%5.2,1.54,.14)+reach(age,.24,.18);
    const flick=reach(t%6.4,2.4,.26)+.46*reach(t%6.4,2.85,.17)+reach(age,.62,.2);
    const left=3.8*nuzzle, right=-3.5*nuzzle, a=2.6*sin(t*2.15)-2*nuzzle,b=2.2*sin(t*2.51+1)-2*nuzzle;
    ctx.save();ctx.globalAlpha=1;ctx.translate(view.x,view.y);ctx.scale(view.sx,view.sy);
    // The stationary collars hide the two neck joints.
    ctx.save();
    ctx.clip(new Path2D('M620 538H920V688L873 737L813 760L740 699L663 723L620 680Z'));
    ctx.drawImage(layer,620,538);ctx.restore();
    ear(714+left,680+a,122,20,-.37-.36*turn+.075*sin(t*2)+.13*nuzzle,.09+.4*turn,-.94+.37*turn,-.18+.2*cos(3*t));
    ear(743+left,678+a,114,19,.05+.15*turn+.06*sin(2.8*t),-.1+.32*turn,.18+.26*turn,.1*sin(t*3));
    ear(804+right,716+b,82,16,.17-.28*flick+.055*sin(2*t),.16+.34*flick,-.22-.2*flick,.09*sin(3*t));
    ear(833+right,721+b,109,17,.37+.4*flick+.07*sin(t*2.25)-.13*nuzzle,.07+.38*flick,.94-.36*flick,.12-.16*cos(2.3*t));
    piece('M672 724Q676 684 703 667Q727 655 753 665Q783 675 793 731L781 750L674 746Z',660,650,144,110,left,a);
    piece('M778 748Q786 708 818 706Q845 701 865 719Q876 730 879 749L853 767L779 792Z',765,690,125,110,right,b);
    piece('M651 734Q662 722 690 719Q754 715 791 750Q820 731 866 739L877 748L891 777L806 816L650 792Z',640,710,260,110);
    heart(803,613+4*sin(t*2)-11*nuzzle,1+.09*sin(t*4)+.18*nuzzle,1);
    if(age>=0&&age<2.5)for(let i=0;i<7;i++){
      const u=(age-i*.095)/1.75;
      if(u>0&&u<1)heart(803+sin(i*4)*u*112,603-u*(82+8*i),.34+.23*sin(u*PI),sin(u*PI));
    }
    ctx.restore();
  }
  return {paint,resize,tickle,plate};
}
