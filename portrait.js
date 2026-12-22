// Staff portraits: planar, hard-lit from the left. Stress 0..100 changes the whole face.
function portrait(cv,p,t=0){const g=cv.getContext('2d'),k=cv.width/100;g.setTransform(k,0,0,k,0,0);const s=clamp(p.s/100),sk=SKIN[(p.seed*7)%5],hr=HAIR[(p.seed*3)%5],f=FIT[p.role],v=p.seed,fem='Rosa Denise Lydia Tess June Nadia Paula Carla Ruth'.includes(p.n);
 const P=(d,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.fill(new Path2D(d));g.globalAlpha=1},Ln=(d,c,w,a=1)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d));g.globalAlpha=1};
 const mix=(a,b,q)=>{const n=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-q)+parseInt(b.slice(i,i+2),16)*q));return'rgb('+n+')'};
 g.fillStyle=mix('#4c5a5c','#6d3227',clamp((s-.3)*1.5));g.fillRect(0,0,100,117);P('M0 0H46L18 117H0Z','#ffffff',.07);
 const bob=p.work?Math.sin(t*3)*.6:0,shk=s>.8?Math.sin(t*31)*.5:0,dr=s*4;g.translate(shk,bob);
 // shoulders and collar
 P(`M4 118Q8 ${97+dr*.6} 34 ${91+dr*.4}L50 98L66 ${91+dr*.4}Q92 ${97+dr*.6} 96 118Z`,f.top);P(`M52 98L66 ${91+dr*.4}Q92 ${97+dr*.6} 96 118H56Z`,'#000',.3);
 g.translate(0,dr*.8);
 P('M39 74L38 94L50 101L62 94L61 74Z',mix(sk,'#2a1014',.22));P('M50 80L61 74L62 94L50 101Z','#1c0a10',.35);
 const jw=fem?0:2.5,head=`M29 44C28 22 38 13 50 13C62 13 72 22 71 44C71 56 ${69+jw*.4} 66 ${63+jw} 74C58 82 54 85 50 85C46 85 42 82 ${37-jw} 74C${31-jw*.4} 66 29 56 29 44Z`;
 if(fem&&v%3)P('M26 46C20 12 80 12 74 46L78 84Q66 90 66 74L34 74Q34 90 22 84Z',hr);
 P('M28 46Q23 45 25 54Q27 61 31 60Z',sk);P('M72 46Q77 45 75 54Q73 61 69 60Z',mix(sk,'#2a1014',.35));
 P(head,sk);g.save();g.clip(new Path2D(head));
 P('M50 10H80V90H49L53 78L51 70L58 62L54 50L57 40L52 30Z','#1f0b14',.34);P('M29 57L38 66L41 80L30 78Z','#1f0b14',.12+s*.3);P('M71 56L62 66L58 82L72 80Z','#1f0b14',.2+s*.25);P('M33 30Q40 20 49 20L47 32Q39 32 34 38Z','#fff3de',.16);P('M34 56L42 58L38 64Z','#fff3de',.13);
 if(!fem&&(v%2||s>.45))P('M30 64Q40 71 50 69Q60 71 70 64L68 90H32Z','#15100f',.1+(v%2)*.1+s*.14);
 P('M31 54H69V62H31Z','#8e2f26',s*.2);g.restore();
 // eyes
 const op=clamp(2.7-s*.9+(s>.82?2.4:0),1.2,4.3),bl=(t+v)%4.3<.12;for(const d of[-1,1]){const x=50+d*10.500,sh=d>0?.3:0;P(`M${x-7.5} 47Q${x} ${41-s*2} ${x+7.5} 47L${x+7} 54Q${x} ${57+s*3} ${x-7} 54Z`,'#1d0b13',.16+s*.34);
  if(bl)Ln(`M${x-5} 50Q${x} 51.500 ${x+5} 50`,'#170d0c',1.7);else{const eye=`M${x-5.6} ${50+d*.3}Q${x-1} ${50-op} ${x+5.6} ${50-d*.3}Q${x} ${50+op*.75} ${x-5.6} ${50+d*.3}Z`;P(eye,mix('#e6ddcf','#c98f82',s*.7+sh*.3));g.save();g.clip(new Path2D(eye));g.beginPath();g.arc(x+Math.sin(t*.7+v)*1.1,49.8,2.5,0,7);g.fillStyle=['#33241a','#3d4f52','#4a4a2e'][v%3];g.fill();g.beginPath();g.arc(x+Math.sin(t*.7+v)*1.1,49.8,1.2-s*.35,0,7);g.fillStyle='#000';g.fill();g.restore();g.fillStyle='#fff';g.fillRect(x-1.6,48.300,1.1,1.1);if(s>.55)Ln(`M${x-5} 50.500l2 -.4M${x+5} 49.800l-2 .5`,'#a33a2e',.5,.8);Ln(`M${x-6} ${50+d*.4}Q${x-1} ${49.300-op} ${x+6} ${50-d*.4}`,'#170d0c',fem?2:1.500)}
  if(s>.3)Ln(`M${x-5} ${55+s}Q${x} ${58+s*2} ${x+5} ${55+s}`,'#1d0b13',1,.2+s*.5);const bi=s*3.6,by=41.500;P(`M${x-d*6.500} ${by+3-bi*.9}L${x+d*1} ${by-1.600+bi*.1}L${x+d*8} ${by+1.500+bi*.4}L${x+d*1} ${by+1.500+bi*.1}L${x-d*6.500} ${by+5.600-bi*.7}Z`,hr===HAIR[3]?'#5a5550':hr)}
 if(s>.45)Ln('M48 40V45M52 39.500V44.500','#1d0b13',.9,(s-.45)*1.3);if(s>.5)Ln('M40 31Q50 28.500 60 31M42 35.500Q50 33.500 58 35.500','#1d0b13',.8,(s-.5)*1.2);
 // nose, mouth
 P('M50 47L53.500 62L56 66Q53 69.500 50 68.500Z','#1d0b13',.34);Ln('M45.500 66.500Q47 68.500 50 68.300Q53 68.500 55 66.500','#1d0b13',1.2,.7);Ln(`M41 ${67+s}Q38.500 71 39.500 ${75+s}M59 ${67+s}Q61.500 71 60.500 ${75+s}`,'#1d0b13',.9,.2+s*.45);
 if(s>.82){P('M41.500 74Q50 71.500 58.500 74L57 79Q50 81 43 79Z','#1a0c0c');P('M43 74.600Q50 72.600 57 74.600L56 77.900Q50 79.200 44 77.900Z','#d9d0bd');Ln('M46.500 74V78.300M50 73.600V78.700M53.500 74V78.300M43.600 76.300H56.400','#4a3a34',.6)}
 else{const c=1.700-s*4.500;Ln(`M42 ${75-c*.6}Q50 ${75+c} 58 ${75-c*(v%2?1.300:.6)}`,'#2b1012',1.700);if(fem)P(`M43 ${75-c*.5}Q50 ${71.500+c*.6} 57 ${75-c*.5}Q50 ${80+c*.7} 43 ${75-c*.5}Z`,'#7c2f2c',.55);Ln('M46 79.500Q50 81 54 79.500','#1d0b13',1,.35)}
 if(!fem&&v%4===1)P('M39.500 74Q44 68.500 50 70.500Q56 68.500 60.500 74Q55 72.500 50 73Q45 72.500 39.500 74Z',hr);
 if(!fem&&v%4===2){P('M40 74L38 79Q44 89 50 88.500Q56 89 62 79L60 74L58 80Q50 83.500 42 80Z',hr,.9)}
 // hair or work wear
 if(f.hat==='cap'){P('M27 36C26 12 74 12 73 36Q50 27 27 36Z',f.hc);P('M50 13C68 13 74 24 73 36Q62 31 52 30Z','#000',.3);P('M25 36Q50 24 78 34L80 39Q50 30 27 40Z',mix(f.hc,'#000000',.35))}
 else if(f.hat==='cook'){P('M28 35L25 14Q50 2 75 14L72 35Q50 27 28 35Z','#dcd8cc');P('M50 7Q66 7 75 14L72 35Q62 31 52 30Z','#1f1a20',.3);Ln('M28 34Q50 26 72 34','#8a857b',1)}
 else if(f.hat==='mask'){P('M24 60C18 4 82 4 76 60L80 98Q66 90 66 78Q74 60 71 44C69 26 60 22 50 22C40 22 31 26 29 44Q26 60 34 78Q34 90 20 98Z',f.top);P('M50 7C74 7 78 34 76 60L80 98Q66 90 66 78Q74 60 71 44C69 26 60 22 51 22Z','#000',.3);P('M34 88Q50 78 66 88L62 99Q50 104 38 99Z','#2b2e30');for(const d of[-1,1]){g.beginPath();g.arc(50+d*12,93,5,0,7);g.fillStyle='#8c3f2a';g.fill()}}
 else if(!fem||v%3===0)P('M27 42C24 10 76 10 73 42Q70 28 50 27Q30 28 27 42Z',hr);
 if(s>.42){const n=1+Math.floor(s*4);for(let i=0;i<n;i++){const q=(t*.12+i*.31)%1,x=[34,64,40,59,37][i],y=34+q*26;P(`M${x} ${y}q-1.700 3.200 0 4q1.700 -.8 0 -4Z`,'#dcecef',.75*(1-q))}P('M37 33L45 31L43 35Z','#fff',(s-.42)*.5)}
 g.setTransform(1,0,0,1,0,0)}
