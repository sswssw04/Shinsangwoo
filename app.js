const el=id=>document.getElementById(id);
const prices={BASIC:9900,PLUS:14900};
function closeModal(){el('modal').classList.remove('open')}
// ▼ 가상계좌 결제 (수업용 시연). 실제 PG 연동 없이 '주문마다 가상계좌가 발급되는 흐름'만 보여 줍니다.
//   계좌번호에 TEST가 들어가 실제 계좌와 겹치지 않고, 개인 계좌·이름은 사용하지 않습니다.
const VBANK={bank:'SHADOW 테스트은행',holder:'SHADOW ARENA',hours:24};
function makeVAccount(){const d=()=>Math.floor(Math.random()*10);let n='';for(let i=0;i<8;i++)n+=d();return `000-TEST-${n.slice(0,4)}-${n.slice(4)}`}
function fmtDue(h){const t=new Date(Date.now()+h*3600e3);const p=x=>String(x).padStart(2,'0');return `${t.getMonth()+1}월 ${t.getDate()}일 ${p(t.getHours())}:${p(t.getMinutes())}까지`}
function copyText(btn,text,label){const done=()=>{btn.textContent='복사됨 ✓';setTimeout(()=>btn.textContent=label,1500)};
 if(navigator.clipboard?.writeText){navigator.clipboard.writeText(text).then(done).catch(()=>prompt('복사하세요',text))}else prompt('복사하세요',text)}
document.querySelectorAll('[data-plan]').forEach(btn=>btn.addEventListener('click',()=>{
 const plan=btn.dataset.plan;
 const order='SA-'+Math.random().toString(36).slice(2,8).toUpperCase();
 const amount=prices[plan].toLocaleString('ko-KR');
 // 1단계: 주문 확인
 el('modalBody').innerHTML=`<div class="eyebrow">CHECKOUT · 가상계좌</div><h2>${plan} 이용권</h2>
 <div class="summary"><span>${plan} 월 이용권</span><strong>${amount}원</strong></div>
 <div class="bank"><div class="bank-row"><span>결제 수단</span><b>가상계좌 (무통장입금)</b></div><div class="bank-row"><span>주문번호</span><b>${order}</b></div></div>
 <p class="small muted">주문마다 입금 전용 가상계좌가 새로 발급됩니다. 수업용 시연으로 실제 입금은 되지 않습니다.</p>
 <div class="modal-actions"><button class="btn alt" id="cancelOrder">취소</button><button class="btn" id="issue">계좌 발급</button></div>`;
 el('modal').classList.add('open');el('cancelOrder').onclick=closeModal;
 el('issue').onclick=()=>{
  // 2단계: 발급 중
  el('modalBody').innerHTML=`<div class="eyebrow">ISSUING</div><h2>가상계좌 발급 중…</h2><div class="bank" style="text-align:center;padding:26px"><div style="font-size:34px">🏦</div><p class="muted small" style="margin:8px 0 0">결제대행사에 주문 전용 계좌를 요청하고 있어요</p></div>`;
  setTimeout(()=>{
   const acc=makeVAccount(),due=fmtDue(VBANK.hours);
   // 3단계: 발급 완료
   el('modalBody').innerHTML=`<div class="eyebrow">VIRTUAL ACCOUNT</div><h2>가상계좌가 발급됐어요</h2>
   <div class="bank"><div class="bank-row"><span>은행</span><b>${VBANK.bank}</b></div>
   <div class="bank-row"><span>계좌번호</span><b class="bank-num">${acc}</b></div>
   <div class="bank-row"><span>예금주</span><b>${VBANK.holder}</b></div>
   <div class="bank-row"><span>입금 금액</span><b>${amount}원</b></div>
   <div class="bank-row"><span>입금 기한</span><b style="color:var(--pink)">${due}</b></div>
   <div class="bank-row"><span>주문번호</span><b>${order}</b></div>
   <button class="btn alt" id="copyAcc" style="width:100%;margin-top:12px">계좌번호 복사</button></div>
   <p class="small muted">이 계좌는 이 주문 전용이에요. 기한 안에 정확한 금액을 입금하면 자동으로 결제가 확인됩니다.<br><b style="color:var(--gold)">※ 수업용 테스트 가상계좌 · 실제 입금 불가</b></p>
   <div class="modal-actions"><button class="btn alt" id="later">나중에</button><button class="btn" id="paid">입금했어요</button></div>`;
   el('copyAcc').onclick=e=>copyText(e.currentTarget,acc,'계좌번호 복사');el('later').onclick=closeModal;
   el('paid').onclick=()=>{
    try{localStorage.setItem('shadow-arena-order',JSON.stringify({plan,order,createdAt:new Date().toISOString()}))}catch(e){}
    // 4단계: 입금 확인 → 결제 완료
    el('modalBody').innerHTML=`<div class="eyebrow">PAYMENT CONFIRMED</div><h2 style="color:var(--cyan)">✓ 결제 완료</h2><p>${plan} 이용권 · ${amount}원<br>주문번호: <b>${order}</b></p><p class="muted small">가상계좌 입금이 자동 확인되어 이용권이 활성화됐어요. (수업용 시연)</p><div class="modal-actions"><button class="btn alt" id="closeDone">닫기</button><a class="btn" href="#app" id="goApp">앱 체험하기</a></div>`;
    el('closeDone').onclick=closeModal;el('goApp').onclick=closeModal};
  },900)};
}));
el('modal').addEventListener('click',e=>{if(e.target===el('modal'))closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
// ───────── AI 자동 판정 (관절 좌표로 동작 인식) ─────────
// 판정 기준 값: 실제로 해 보고 너무 잘 잡히거나 안 잡히면 여기 숫자만 조절하세요.
const TUNE={extAng:135,restAng:112,fwdZ:-0.2,restZ:-0.1,ext2d:1.0,rest2d:.8,hookMove:.45,hookWin:350,duckDrop:.30,duckUp:.14,gap:220};
function makeDetector(){
 const arm={L:{st:'rest',t:0,hist:[]},R:{st:'rest',t:0,hist:[]}};let lead='L',base=null,nbase=null,swB=1,ducking=false,lastP=-1e9;
 const IDX={L:{s:11,e:13,w:15},R:{s:12,e:14,w:16}};
 const ang=(a,b,c)=>{const u=[a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0)],v=[c.x-b.x,c.y-b.y,(c.z||0)-(b.z||0)];const m=Math.hypot(...u)*Math.hypot(...v)||1;return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/m)))*180/Math.PI};
 return{setLead(l){lead=l},info:{},update(lm,wlm,t,W,H){
  const ev=[];const P=i=>({x:lm[i].x*W,y:lm[i].y*H});const vis=i=>(lm[i].visibility??1)>.5;
  if(!vis(11)||!vis(12))return ev;
  const sL=P(11),sR=P(12),sw=Math.hypot(sL.x-sR.x,sL.y-sR.y)||1,cx=(sL.x+sR.x)/2,sy=(sL.y+sR.y)/2;
  let anyOut=false;
  for(const k of ['L','R']){const I=IDX[k],A=arm[k];if(!vis(I.e)||!vis(I.w))continue;
   const s=P(I.s),e=P(I.e),w=P(I.w);
   const a3=wlm?ang(wlm[I.s],wlm[I.e],wlm[I.w]):ang(s,e,w);
   const dz=wlm?(wlm[I.w].z-wlm[I.s].z):0;                 // 음수일수록 손이 카메라 쪽으로 나옴
   const ext=Math.hypot(w.x-s.x,w.y-s.y)/sw;                 // 화면상 팔 길이 (어깨너비 기준)
   const elbowUp=(s.y-e.y)/sw;                               // 0 근처면 팔꿈치가 어깨 높이
   A.hist.push({t,dx:Math.abs(w.x-cx)/sw});while(A.hist.length&&t-A.hist[0].t>TUNE.hookWin)A.hist.shift();
   const extended=a3>TUNE.extAng&&(dz<TUNE.fwdZ||ext>TUNE.ext2d);
   const rest=a3<TUNE.restAng||(dz>TUNE.restZ&&ext<TUNE.rest2d);
   const hookShape=k===lead&&elbowUp>-.32&&a3>55&&a3<130;
   const sweep=A.hist.length>2&&(A.hist[0].dx-A.hist[A.hist.length-1].dx)>TUNE.hookMove;
   if(A.st==='rest'&&t-A.t>TUNE.gap){
    if(hookShape&&sweep){ev.push('HOOK');A.st='out';A.t=t;A.hist.length=0;lastP=t}
    else if(extended){ev.push(k===lead?'JAB':'CROSS');A.st='out';A.t=t;lastP=t}}
   else if(A.st==='out'&&rest&&!hookShape)A.st='rest';
   if(A.st==='out')anyOut=true;
   this.info[k]={a3:Math.round(a3),dz:+dz.toFixed(2),ext:+ext.toFixed(2),up:+elbowUp.toFixed(2)}}
  // 더킹: 어깨(와 머리) 높이가 평소 서 있을 때보다 확 내려감
  // 기준선 = "서 있을 때 높이". 위로 올라가면 바로 따라가고, 아래로는 아주 천천히만 따라감(앉아서 시작해도 몇 초면 맞춰짐)
  const ny=vis(0)?P(0).y:null;
  if(base===null){base=sy;swB=sw;nbase=ny}
  if(!ducking){swB=swB*.95+sw*.05}
  const drop=(sy-base)/swB,ndrop=(ny!==null&&nbase!==null)?(ny-nbase)/swB:0,d=Math.max(drop,ndrop*.85);
  if(!ducking&&d>TUNE.duckDrop&&t-lastP>250){ducking=true;ev.push('DUCK')}
  else if(ducking&&d<TUNE.duckUp)ducking=false;
  if(sy<base)base+=(sy-base)*.35;else if(!ducking)base+=(sy-base)*.012;
  if(ny!==null){if(nbase===null)nbase=ny;if(ny<nbase)nbase+=(ny-nbase)*.35;else if(!ducking)nbase+=(ny-nbase)*.012}
  this.info.drop=+d.toFixed(2);return ev}}}

const MOVE_KO={JAB:'잽',CROSS:'크로스',HOOK:'훅',DUCK:'더킹'},MOVE_COL={JAB:'#2EE6FF',CROSS:'#FF4FA8',HOOK:'#FFB21E',DUCK:'#7CFF6B'};
const missions=[{seq:['JAB','CROSS','DUCK'],pts:5},{seq:['JAB','JAB','CROSS'],pts:3},{seq:['JAB','CROSS','HOOK'],pts:8},{seq:['CROSS','HOOK','DUCK'],pts:8}];
let selected=0,score=0,stepI=0,stepT=0;const det=makeDetector();
function renderSteps(){const m=missions[selected];el('steps').innerHTML=m.seq.map((x,i)=>`<span class="${i<stepI?'ok':i===stepI?'now':''}">${MOVE_KO[x]}</span>`).join('');el('mpts').textContent=`성공 시 +${m.pts}점`;const nx=m.seq[Math.min(stepI,m.seq.length-1)];el('nextov').innerHTML=stepI>=m.seq.length?'<b style="color:#62FF8A">콤보 완성!</b>':`다음 ▶ <b style="color:${MOVE_COL[nx]}">${MOVE_KO[nx]}</b><span>${stepI+1}/${m.seq.length}</span>`}
function showMission(){stepI=0;renderSteps()}
let ac=null;function tone(f,d=.12,type='triangle',v=.25){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function hitText(txt,col,sub){const h=el('hit');h.innerHTML=txt+(sub?`<small>${sub}</small>`:'');h.style.color=col;h.classList.remove('show');void h.offsetWidth;h.classList.add('show')}
function onMove(mv){const now=performance.now();el('last').textContent=MOVE_KO[mv];const m=missions[selected];
 if(stepI>0&&now-stepT>4000){stepI=0;el('result').textContent='시간 초과! 처음부터 다시.'}
 if(mv===m.seq[stepI]){stepI++;stepT=now;hitText(MOVE_KO[mv]+'!',MOVE_COL[mv]);tone(mv==='DUCK'?300:180,.14);
  if(stepI>=m.seq.length){score+=m.pts;el('score').textContent=score+'점';el('result').textContent=`콤보 성공! +${m.pts}점`;hitText(`NICE! +${m.pts}`,'#62FF8A','콤보 성공!');[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.15,'sine',.15),i*90));
   renderSteps();setTimeout(()=>{selected=(selected+1)%missions.length;showMission();el('result').textContent='다음 콤보!'},1100);return}
  el('result').textContent=`좋아요! 다음은 ${MOVE_KO[m.seq[stepI]]}`}
 else{hitText(MOVE_KO[mv]+' ✕','#FF6B4A',`지금은 ${MOVE_KO[m.seq[stepI]]}!`);el('result').textContent=`그건 ${MOVE_KO[mv]}! 지금은 ${MOVE_KO[m.seq[stepI]]} 차례예요.`}
 renderSteps()}
el('next').onclick=()=>{selected=(selected+1)%missions.length;showMission();el('result').textContent='새 콤보가 나왔어요.'};
el('reset').onclick=()=>{score=0;el('score').textContent='0점';showMission();el('result').textContent='점수를 초기화했어요.'};
let lead='L';el('stance').onclick=()=>{lead=lead==='L'?'R':'L';det.setLead(lead);el('stance').textContent=lead==='L'?'자세: 오소독스 (왼손 앞)':'자세: 사우스포 (오른손 앞)'};
showMission();
const DEBUG=new URLSearchParams(location.search).has('debug');

const video=el('video'),canvas=el('overlay'),ctx=canvas.getContext('2d');let stream=null,pose=null,active=false,frame=null,working=false;
function script(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
async function setupPose(){if(!window.Pose)await script('https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js');pose=new Pose({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/pose/'+f});pose.setOptions({modelComplexity:1,smoothLandmarks:true,minDetectionConfidence:.55,minTrackingConfidence:.55});pose.onResults(res=>{
 const lm=res.poseLandmarks,wlm=res.poseWorldLandmarks;const w=video.videoWidth,h=video.videoHeight;if(!w||!h)return;canvas.width=w;canvas.height=h;ctx.clearRect(0,0,w,h);
 if(!lm){el('poseState').textContent='사람 인식 대기';return}
 const connections=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
 ctx.lineWidth=5;for(const [a,b] of connections){const p=lm[a],q=lm[b];if(p.visibility>.5&&q.visibility>.5){ctx.strokeStyle=(a===13||b===15||a===11&&b===13)?(lead==='L'?'#39e2f1':'#ec62a8'):(a===14||b===16||a===12&&b===14)?(lead==='L'?'#ec62a8':'#39e2f1'):'#dfe9f5';ctx.beginPath();ctx.moveTo(p.x*w,p.y*h);ctx.lineTo(q.x*w,q.y*h);ctx.stroke()}}
 ctx.fillStyle='#e6b871';for(const i of [0,11,12,13,14,15,16,23,24]){const p=lm[i];if(p.visibility>.6){ctx.beginPath();ctx.arc(p.x*w,p.y*h,6,0,2*Math.PI);ctx.fill()}}
 el('poseState').textContent='판정 중';
 for(const mv of det.update(lm,wlm,performance.now(),w,h))onMove(mv);
 if(DEBUG)el('last').textContent=JSON.stringify(det.info);
 })}
async function loop(){if(!active||!pose||!stream)return;if(!working&&video.readyState>=2){working=true;try{await pose.send({image:video})}catch(e){el('poseState').textContent='추적 오류'}finally{working=false}}if(active)frame=requestAnimationFrame(loop)}
function stopCamera(){active=false;video.parentElement.classList.remove('on');if(frame)cancelAnimationFrame(frame);if(stream){stream.getTracks().forEach(x=>x.stop());stream=null}video.srcObject=null;ctx.clearRect(0,0,canvas.width,canvas.height);el('placeholder').style.display='block';el('status').textContent='● CAMERA OFFLINE';el('camState').textContent='미연결';el('poseState').textContent='대기 중';el('start').disabled=false;el('stop').disabled=true}
el('start').onclick=async()=>{if(stream)return;if(!navigator.mediaDevices?.getUserMedia){el('result').textContent='카메라 접근에는 HTTPS 또는 localhost 접속이 필요합니다.';return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720}},audio:false});video.srcObject=stream;await video.play();el('placeholder').style.display='none';video.parentElement.classList.add('on');el('status').textContent='● CAMERA ONLINE';el('camState').textContent='연결됨';el('start').disabled=true;el('stop').disabled=false;el('poseState').textContent='모델 로딩';el('result').textContent='관절 인식 모델을 불러오는 중이에요…';
 try{await setupPose();active=true;loop();el('result').textContent='가드 자세로 2초 서 있다가 콤보를 시작하세요!'}catch(e){el('poseState').textContent='모델 연결 실패';el('result').textContent='카메라는 연결됐지만 관절 인식 모델을 못 불러왔어요. 인터넷 연결을 확인해 주세요.'}
 }catch(e){el('result').textContent='카메라 접근 실패. 브라우저 권한을 확인해 주세요.';stopCamera()}};
el('stop').onclick=stopCamera;window.addEventListener('pagehide',stopCamera);


// 모바일 메뉴
const nav=el('nav'),menuBtn=el('menuBtn');
menuBtn.onclick=()=>{const o=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o);menuBtn.textContent=o?'✕':'☰'};
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuBtn.setAttribute('aria-expanded',false);menuBtn.textContent='☰'}));
