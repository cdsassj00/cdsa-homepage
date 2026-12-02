(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
var cl=function(x,a,b){return Math.max(a===undefined?0:a,Math.min(b===undefined?1:b,x))},sm=function(x){x=cl(x);return x*x*(3-2*x)},mx=function(a,b,k){return a+(b-a)*k},rp=function(t,a,b){return sm((t-a)/(b-a))};
// 등장
if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});$$('.rv').forEach(function(x){io.observe(x)})}else $$('.rv').forEach(function(x){x.classList.add('in')});
function seen(el,cb){if(!('IntersectionObserver' in window)){cb(true);return}new IntersectionObserver(function(es){cb(es[0].isIntersecting)},{threshold:.05}).observe(el)}

// ── 프레임 스크럽 (히어로, 공간 오빗) ──
var MB=innerWidth<760,N=MB?90:128,M=MB?86:119;
function pad(n){return ('00'+n).slice(-3)}
function Seq(cv,dir,n){var cx=cv.getContext('2d'),imgs=[],ok=[],last=-1,cur=0,st=1,order=[],i,started=0,fly=0,q=this;
 function size(){var d=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);last=-1}
 function near(i){if(ok[i])return i;for(var d=1;d<n;d++){if(i-d>=0&&ok[i-d])return i-d;if(i+d<n&&ok[i+d])return i+d}return -1}
 function draw(i){var k=near(i);if(k<0||k===last)return;last=k;var im=imgs[k],W=cv.width,H=cv.height,s=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;cx.drawImage(im,(W-w)/2,(H-h)/2,w,h)}
 for(i=0;i<n;i+=12)order.push(i);for(i=0;i<n;i+=st)if(order.indexOf(i)<0)order.push(i);if(order.indexOf(n-1)<0)order.push(n-1);
 function pump(){while(started<order.length&&fly<6){(function(i){fly++;var im=new Image();im.onload=function(){ok[i]=true;fly--;last=-1;pump()};im.onerror=function(){fly--;pump()};var v=window.__VS&&window.__VS[dir];if(v){if(v[i])im.src=v[i];else setTimeout(im.onerror,0)}else im.src='academius/'+dir+'/f_'+pad(i+1)+'.webp?v=26';imgs[i]=im})(order[started++])}}
 q.target=0;q.start=function(){if(!started)pump()};q.tick=function(){cur+=reduce?(q.target-cur):(q.target-cur)*.14;draw(Math.round(cur))};size();addEventListener('resize',size)}
var sec=$('#hero-scrub-section'),hero=new Seq($('#scrub-canvas'),MB?'h2m':'h2',N);hero.start();
var ph=$$('.ph'),fill=$('.prog i');
function fade(p,a,b,f){f=f||.07;if(p<a-f||p>b+f)return 0;if(p<a)return (p-(a-f))/f;if(p>b)return 1-(p-b)/f;return 1}

// ── 이 공간에서 AI를 배우는 이유: 공간 오빗 ──
var sp=$('#space'),orb=new Seq(sp.querySelector('.orb'),MB?'o2m':'o2',M),st=$$('#space .st'),dots=$$('#space .dots i');
if('IntersectionObserver' in window)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){orb.start();o.disconnect()}},{rootMargin:'150% 0px'}).observe(sp);else orb.start();
function space(){var r=sp.getBoundingClientRect(),tot=sp.offsetHeight-innerHeight,K=st.length,g=cl(-r.top/tot),p=g*K;
 orb.target=g*(M-1);var k=Math.min(K-1,Math.floor(p)),f=p-k,b=Math.min(K-1,k+1);
 st.forEach(function(el,j){var o=j===k?1-sm((f-.8)/.1):j===b&&b!==k?sm((f-.9)/.1):0;if(k===K-1&&j===k)o=1;if(k===0&&j===0&&p<.01&&r.top>innerHeight*.3)o=0;el.style.opacity=o.toFixed(3);el.style.transform='translateY(calc('+(innerWidth<760?'0px':'-34%')+' + '+((1-o)*18).toFixed(1)+'px))';el.style.pointerEvents=o>.5?'auto':'none'});
 var a=f>.88?b:k;dots.forEach(function(d,j){d.className=j===a?'on':''})}

function onScroll(){var r=sec.getBoundingClientRect(),tot=sec.offsetHeight-innerHeight,p=cl(-r.top/tot);hero.target=p*(N-1);
 var o=[p<.02?1:fade(p,-1,.17,.06),fade(p,.54,.65,.05),fade(p,.82,1.2,.06)];
 ph.forEach(function(el,k){el.style.opacity=o[k].toFixed(3);el.style.transform='translateY('+((1-o[k])*22).toFixed(1)+'px)';el.style.pointerEvents=o[k]>.5?'auto':'none';el.style.visibility=o[k]>0?'visible':'hidden'});
 sec.firstElementChild.style.setProperty('--sh',Math.max(.12,o[0],o[1],o[2]).toFixed(3));fill.style.width=(p*100)+'%';space()}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
(function tick(){hero.tick();orb.tick();requestAnimationFrame(tick)})();

// ── 필름: 자막은 재생 위치에 맞춰 ──
(function(){var v=$('#film'),cap=$('.film .cap'),C=[[.5,5,'영상으로 훑고, 트렌드를 쫓는 배움은 금세 낡습니다'],[6.4,9.9,'겉이 아니라'],[10.3,13.6,'원리부터 정확하게'],[19,24.2,'바이브코딩으로 직접 만듭니다'],[24.6,26.5,'내 업무에 쓰는 프로그램으로'],[27.3,30.9,'6~8명이 마주 앉아, 함께 완성합니다'],[31.9,34.3,'AI를 배우는 새로운 방식']];
function tick(){var t=v.currentTime,c0=null;C.forEach(function(u){if(t>=u[0]&&t<=u[1])c0=u});if(c0){if(cap.textContent!==c0[2])cap.textContent=c0[2];cap.style.opacity=cl((t-c0[0])/.5)*cl((c0[1]-t)/.4)}else cap.style.opacity=0}
var on=false;window.__film=function(t){v.pause();v.currentTime=t;tick()};
if(reduce){v.controls=true;v.addEventListener('timeupdate',tick);return}
if(MB&&v.dataset.m&&location.protocol!=='file:')v.src=v.dataset.m;seen(v,function(s){on=s;if(s){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){v.controls=true});(function lp(){if(!on)return;tick();requestAnimationFrame(lp)})()}else v.pause()})})();

// ── 회전하는 AI 지도 (천구의) ──
(function(){
var c=$('#globe'),g=c.getContext('2d'),on=false,W,S;
var D=[['LLM','모든 것의 중심','말을 아주 잘하는 AI의 두뇌입니다. 여기에 손과 발을 다는 것에서 이야기가 시작됩니다.',0],
['에이전트','두뇌에 손발을','목표를 받고 스스로 일한 뒤 보고하는 AI입니다.',1],['스킬','두뇌에 손발을','AI에게 건네는 업무 매뉴얼입니다. 우리 방식대로 일하게 만듭니다.',1],['플러그인','두뇌에 손발을','스킬과 도구를 한 묶음으로 설치하는 꾸러미입니다.',1],['MCP','두뇌에 손발을','AI를 바깥 서비스와 잇는 표준 콘센트입니다.',1],['RAG','두뇌에 손발을','답하기 전에 우리 회사 자료실을 먼저 찾아보는 방식입니다.',1],
['하네스','일하게 하는 틀','두뇌에 규칙과 도구를 채워 안전하게 일하게 하는 틀입니다.',2],['Agent Runtime','일하게 하는 틀','에이전트가 실제로 돌아가는 실행 환경입니다.',2],['서브 에이전트','일하게 하는 틀','큰 일의 한 토막을 맡아 끝내고 돌아오는 보조 에이전트입니다.',2],['멀티 에이전트','일하게 하는 틀','역할이 다른 여러 AI가 한 팀으로 일하는 구조입니다.',2],['로컬 AI','일하게 하는 틀','자료를 밖으로 보내지 않고 내 컴퓨터 안에서만 도는 AI입니다.',2],
['Claude Code','직접 써 보는 도구','내 컴퓨터의 파일과 업무를 다루는 Anthropic의 에이전트입니다.',3],['Codex','직접 써 보는 도구','파일과 코드 작업을 맡기는 OpenAI의 에이전트입니다.',3],['Orca','직접 써 보는 도구','여러 에이전트를 나란히 세우고 일을 나누는 작업실입니다.',3],['오픈봇','직접 써 보는 도구','직접 운영하는 오픈소스 개인 봇입니다.',3],['그록봇','직접 써 보는 도구','클라우드에서 24시간 일하는 봇 에이전트입니다.',3],['Dots','직접 써 보는 도구','클라우드 컴퓨터에서 계속 일하는 OpenAI의 개인 에이전트입니다.',3]];
var E=[[0,1],[0,4],[0,5],[0,10],[1,2],[1,3],[1,4],[2,3],[1,6],[6,7],[6,2],[1,8],[8,9],[9,13],[7,15],[7,14],[7,16],[6,11],[6,12],[11,8],[12,16],[5,10],[4,3],[13,11],[13,12],[14,12],[15,9]];
var R=[0,.52,.80,1.04],by=[[],[],[],[]];D.forEach(function(d,i){by[d[3]].push(i)});
var P=D.map(function(d,i){if(!d[3])return [0,0,0];var l=by[d[3]],k=l.indexOf(i),n=l.length,y=1-2*(k+.5)/n;y*=.82;var r=Math.sqrt(1-y*y),a=k*2.39996+d[3]*1.1;return [Math.cos(a)*r*R[d[3]],y*R[d[3]],Math.sin(a)*r*R[d[3]]]});
var yaw=.4,pit=.34,vy=.0032,sel=0,hov=-1,drag=null,pr=[],auto=0,hold=0,OP=[];
function fit(){var d=Math.min(devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width;c.width=W*d;c.height=W*d;S=d}fit();addEventListener('resize',fit);
function rot(p){var a=Math.cos(yaw),b=Math.sin(yaw),x=p[0]*a+p[2]*b,z=-p[0]*b+p[2]*a,e=Math.cos(pit),f=Math.sin(pit);return [x,p[1]*e-z*f,p[1]*f+z*e]}
function pj(p){var q=rot(p),k=2.7/(2.7-q[2]);return [W/2+q[0]*k*W*.385,W/2+q[1]*k*W*.385,q[2],k]}
function ringd(fn,al,lw,dash){var pv=null;g.setLineDash(dash||[]);for(var i=0;i<=96;i++){var q=pj(fn(i/96*6.28319));if(pv){g.globalAlpha=al*(.28+.72*(q[2]+1)/2);g.beginPath();g.moveTo(pv[0],pv[1]);g.lineTo(q[0],q[1]);g.stroke()}pv=q}g.setLineDash([]);g.globalAlpha=1}
function panel(){var d=D[sel];$('#map .pn small').textContent=d[1];$('#map .pn h3').textContent=d[0];$('#map .pn p').textContent=d[2];$$('#map .lg button').forEach(function(b,i){b.className=i===sel?'on':''})}
var lg=$('#map .lg');D.forEach(function(d,i){var b=document.createElement('button');b.type='button';b.textContent=d[0];b.onclick=function(){sel=i;hold=performance.now()+12000;panel();if(reduce)frame()};lg.appendChild(b)});panel();
function frame(){if(!(W>1))return;g.setTransform(S,0,0,S,0,0);g.clearRect(0,0,W,W);var tt=performance.now()/1000,u=W/640;
 g.strokeStyle='#c9a96a';
 [[1.13,0,1.5],[1.13,1.5708,1.1]].forEach(function(o){g.lineWidth=o[2]*u;ringd(function(a){return o[1]?[0,Math.cos(a)*o[0],Math.sin(a)*o[0]]:[Math.cos(a)*o[0],0,Math.sin(a)*o[0]]},.75)});
 g.lineWidth=1.1*u;ringd(function(a){var t=.41;return [Math.cos(a)*1.13,Math.sin(a)*Math.sin(t)*1.13,Math.sin(a)*Math.cos(t)*1.13]},.85,1,[7*u,5*u]);
 g.lineWidth=.8*u;ringd(function(a){return [Math.cos(a)*1.13,Math.sin(a)*1.13,0]},.5);
 for(var i=0;i<72;i++){var a=i/72*6.28319,r=i%6?1.16:1.2,A=pj([Math.cos(a)*1.13,0,Math.sin(a)*1.13]),B=pj([Math.cos(a)*r,0,Math.sin(a)*r]);g.globalAlpha=.25+.5*(A[2]+1)/2;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}g.globalAlpha=1;
 // 축
 var ax=pj([0,-1.3,0]),ay=pj([0,1.3,0]);g.globalAlpha=.4;g.beginPath();g.moveTo(ax[0],ax[1]);g.lineTo(ay[0],ay[1]);g.stroke();g.globalAlpha=1;
 pr=P.map(pj);var f=hov>=0?hov:sel;
 E.forEach(function(e,k){var A=pr[e[0]],B=pr[e[1]],h=e[0]===f||e[1]===f,z=((A[2]+B[2])/2+1)/2;g.globalAlpha=h?.95:.12+.3*z;g.lineWidth=(h?1.8:.9)*u;g.strokeStyle=h?'#f0deb0':'#c9a96a';g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();
  var m=(tt*.22+k*.17)%1;g.globalAlpha=h?1:.35*z+.1;g.fillStyle='#f0deb0';g.beginPath();g.arc(mx(A[0],B[0],m),mx(A[1],B[1],m),(h?2.6:1.7)*u,0,7);g.fill()});
 var od=D.map(function(d,i){return i}).sort(function(a,b){return pr[a][2]-pr[b][2]}),lab=[];
 od.forEach(function(i){var q=pr[i],d=D[i],z=cl((q[2]+1)/2),h=i===f,r=(d[3]===0?22:d[3]===1?11:9)*u*q[3]*(h?1.25:1);
  g.globalAlpha=h?1:.4+.6*z;var gr=g.createRadialGradient(q[0]-r*.35,q[1]-r*.4,r*.1,q[0],q[1],r);gr.addColorStop(0,'#fff3d2');gr.addColorStop(.45,'#c9a96a');gr.addColorStop(1,'#5f4520');g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill();
  if(h){g.strokeStyle='#f0deb0';g.lineWidth=1.2*u;g.beginPath();g.arc(q[0],q[1],r+6*u+Math.sin(tt*3)*2,0,7);g.stroke()}
  var fs=Math.max(12.5,(d[3]===0?26:18.5)*u*(.82+.3*z))*(h?1.12:1);g.font=(h?600:500)+' '+fs+"px 'Noto Serif KR'";lab.push({i:i,z:h?9:d[3]===0?5:z,h:h,fs:fs,w:g.measureText(d[0]).width,x:q[0],y:q[1]+r+fs*.82,k:z})});
 var bxs=[];lab.sort(function(a,b){return b.z-a.z}).forEach(function(l){var bx=[l.x-l.w/2-3,l.y-l.fs*.6,l.x+l.w/2+3,l.y+l.fs*.6],hit=bxs.some(function(o){return bx[0]<o[2]&&bx[2]>o[0]&&bx[1]<o[3]&&bx[3]>o[1]});if(!hit)bxs.push(bx);OP[l.i]=OP[l.i]===undefined?(hit?0:1):OP[l.i]+((hit?0:1)-OP[l.i])*.12});
 lab.reverse().forEach(function(l){var d=D[l.i],al=(l.h?1:.35+.65*l.k)*OP[l.i];if(al<.02)return;g.globalAlpha=al;g.font=(l.h?600:500)+' '+l.fs+"px 'Noto Serif KR'";g.textAlign='center';g.textBaseline='middle';g.lineWidth=4*u;g.strokeStyle='rgba(12,11,10,.85)';g.strokeText(d[0],l.x,l.y);g.fillStyle=l.h?'#f6e8c2':'#ece6da';g.fillText(d[0],l.x,l.y)});g.globalAlpha=1}
window.__globe=function(y){yaw=y;frame()};
function at(e){var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,b=-1,bd=34;pr.forEach(function(q,i){var d=Math.hypot(q[0]-x,q[1]-y)-q[2]*6;if(d<bd){bd=d;b=i}});return b}
c.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pit,0];try{c.setPointerCapture(e.pointerId)}catch(x){}});
c.addEventListener('pointermove',function(e){if(drag){var dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag[4]=Math.max(drag[4],Math.abs(dx)+Math.abs(dy));yaw=drag[2]+dx*.007;if(e.pointerType==='mouse')pit=cl(drag[3]+dy*.005,-.9,.9)}else{hov=at(e);c.style.cursor=hov>=0?'pointer':'grab'}});
c.addEventListener('pointerup',function(e){if(drag&&drag[4]<6){var k=at(e);if(k>=0){sel=k;hold=performance.now()+12000;panel()}}drag=null});c.addEventListener('pointercancel',function(){drag=null});c.addEventListener('pointerleave',function(){hov=-1});
if(reduce){frame();return}
seen(c,function(v){if(v&&!on){on=true;auto=performance.now();(function lp(n){if(!on)return;if(!drag&&hov<0)yaw+=vy;if(n-auto>3800&&n>hold&&hov<0){auto=n;sel=(sel+1)%D.length;panel()}frame();requestAnimationFrame(lp)})(performance.now())}else if(!v)on=false});
frame()})();

// ── 문의 ──
var sel=$('#f select');$$('[data-prog]').forEach(function(a){a.addEventListener('click',function(){sel.value=a.dataset.prog})});
var f=$('#f');f.addEventListener('submit',function(ev){ev.preventDefault();var b=$('#b'),er=$('#er');b.disabled=true;er.style.display='none';var e=f.elements;
fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({course:'AI 아카데미우스 - '+sel.options[sel.selectedIndex].text,name:e.name.value,email:e.email.value,org:e.org.value,phone:e.phone.value,message:e.message.value,website:e.website.value,consent:e.consent.checked})})
.then(function(r){if(!r.ok)throw 0;f.style.display='none';$('#ok').style.display='block';if(typeof gtag==='function')gtag('event','inquiry_submit',{course:'academius-hub'})}).catch(function(){b.disabled=false;er.style.display='block'})});

// ── 이력 탭 ──
(function(){var b=$$('.tl button');function sel(i,fc){b.forEach(function(x,k){var on=k===i;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#tp'+k).hidden=!on});if(fc)b[i].focus()}
b.forEach(function(x,k){x.addEventListener('click',function(){sel(k)});x.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();sel((k+d+b.length)%b.length,true)}})})})();
// ── 직접 만든 것 ──
(function(){var D=JSON.parse($('#wd').textContent),c=$$('.wk'),sc=$('.sg .sc'),cur=0,live=false,auto=!reduce,tm;
function show(i,u){cur=i;live=false;var d=D[i];sc.innerHTML='';var im=new Image();im.src=c[i].querySelector('img').src;im.alt=d.n+' 화면';sc.appendChild(im);$('.sg small').textContent=d.g;$('.sg h3').textContent=d.n;$('.sg .cp p').textContent=d.d;$('#wo').href=d.u;$('#wl').style.display=d.e?'':'none';$('#wl').textContent='이 화면에서 써 보기';c.forEach(function(x,k){x.classList.toggle('on',k===i)})}
$('#wl').addEventListener('click',function(){auto=false;if(live){show(cur);return}live=true;var f=document.createElement('iframe');f.src=D[cur].u;f.title=D[cur].n;f.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');f.referrerPolicy='no-referrer';sc.innerHTML='';sc.appendChild(f);this.textContent='화면 닫기'});
c.forEach(function(x,k){x.addEventListener('click',function(){auto=false;show(k);var r=$('.sg').getBoundingClientRect();if(r.top<80||r.top>innerHeight*.5)window.scrollTo({top:scrollY+r.top-100,behavior:reduce?'auto':'smooth'})})});
$$('.fl button').forEach(function(x){x.addEventListener('click',function(){auto=false;$$('.fl button').forEach(function(y){y.classList.toggle('on',y===x)});var g=x.dataset.g,first=-1;c.forEach(function(w,k){var on=g==='top'?w.dataset.top==='1':w.dataset.g===g;w.hidden=!on;if(on&&first<0)first=k});if(first>=0)show(first)})});
show(0);var vis=false;seen($('.sg'),function(v){vis=v});setInterval(function(){if(!auto||!vis||live)return;var n=cur;do{n=(n+1)%c.length}while(c[n].hidden);show(n)},4200)})();

// ── 문의 위 영상: 의자와 시계 클로즈업 ──
(function(){var v=$('.seat video');if(!v)return;if(MB){if(v.dataset.m)v.src=v.dataset.m;if(v.dataset.pm)v.poster=v.dataset.pm}if(reduce)return;seen(v,function(s){if(s){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})})();
// ── 지난 개강 표시는 감춘다 ──
$$('.op[data-until]').forEach(function(b){if(new Date(b.getAttribute('data-until')+'T23:59:59')<new Date()){b.style.display='none';var r=b.closest('.rwo');if(r){r.classList.remove('rwo');var g=r.querySelector('.go');if(g)g.textContent='자세히 보기'}}});if(!document.querySelector('.rwo'))document.documentElement.classList.remove('acd-on');
// ── 휴대폰 메뉴 ──
(function(){var m=$('.mb'),n=$('.mn'),b=document.body;function t(o){b.classList.toggle('mo',o);m.setAttribute('aria-expanded',o);n.setAttribute('aria-hidden',!o);document.documentElement.style.overflow=o?'hidden':''}
m.addEventListener('click',function(){t(!b.classList.contains('mo'))});$$('.mn a').forEach(function(a){a.addEventListener('click',function(){t(false)})});addEventListener('keydown',function(e){if(e.key==='Escape')t(false)})})();
})();
