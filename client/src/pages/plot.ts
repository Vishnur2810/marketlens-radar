export function plot(c:HTMLCanvasElement){const g=c.getContext("2d")!;c.width=c.height=1400;g.scale(2,2);g.translate(350,350);let tau=2*Math.PI
function ring(r:number){g.beginPath();g.arc(0,0,r,0,tau)}
let glow=g.createRadialGradient(0,0,0,0,0,320);glow.addColorStop(0,'#ff16832e');glow.addColorStop(1,'#ff168304');ring(320);g.fillStyle=glow;g.fill()
for(let i=0;i<360;i++){g.rotate(tau/360);g.strokeStyle=i%10?'#575159':'#bca6b1';g.beginPath();g.moveTo(326,0);g.lineTo(i%10?330:338,0);g.stroke();if(!(i%45)){g.strokeStyle='#49323e';g.beginPath();g.moveTo(0,0);g.lineTo(319,0);g.stroke()}}
for(let r=64;r<=320;r+=32){g.setLineDash(r%64?[2,6]:[]);g.strokeStyle=r%64?'#583447':'#77415c';ring(r);g.stroke()}
}
