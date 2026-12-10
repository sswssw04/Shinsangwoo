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
const missions=[['JAB → CROSS → DUCK',5],['JAB → JAB → CROSS',3],['CROSS → HOOK → DUCK',8]];let selected=0,score=0;
function showMission(){const [name,pts]=missions[selected];el('mission').textContent=name;el('complete').textContent=`미션 완료 (+${pts})`}
el('next').onclick=()=>{selected=(selected+1)%missions.length;showMission();el('result').textContent='새로운 미션이 표시되었습니다.'};
el('complete').onclick=()=>{const pts=missions[selected][1];score+=pts;el('score').textContent=score+'점';el('result').textContent=`+${pts}점! 다음 미션에도 도전해 보세요.`};
el('reset').onclick=()=>{score=0;el('score').textContent='0점';el('result').textContent='점수를 초기화했습니다.'};
const video=el('video'),canvas=el('overlay'),ctx=canvas.getContext('2d');let stream=null,pose=null,active=false,frame=null,working=false;
function script(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
async function setupPose(){if(!window.Pose)await script('https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js');pose=new Pose({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/pose/'+f});pose.setOptions({modelComplexity:0,smoothLandmarks:true,minDetectionConfidence:.55,minTrackingConfidence:.55});pose.onResults(({poseLandmarks:lm})=>{
 const w=video.videoWidth,h=video.videoHeight;if(!w||!h)return;canvas.width=w;canvas.height=h;ctx.clearRect(0,0,w,h);
 if(!lm){el('poseState').textContent='사람 인식 대기';return}
 const connections=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
 ctx.lineWidth=4;ctx.strokeStyle='#39e2f1';for(const [a,b] of connections){const p=lm[a],q=lm[b];if(p.visibility>.5&&q.visibility>.5){ctx.beginPath();ctx.moveTo(p.x*w,p.y*h);ctx.lineTo(q.x*w,q.y*h);ctx.stroke()}}
 ctx.fillStyle='#ec62a8';for(const p of lm){if(p.visibility>.6){ctx.beginPath();ctx.arc(p.x*w,p.y*h,5,0,2*Math.PI);ctx.fill()}}el('poseState').textContent='관절 추적 중';
 })}
async function loop(){if(!active||!pose||!stream)return;if(!working&&video.readyState>=2){working=true;try{await pose.send({image:video})}catch(e){el('poseState').textContent='추적 오류'}finally{working=false}}if(active)frame=requestAnimationFrame(loop)}
function stopCamera(){active=false;if(frame)cancelAnimationFrame(frame);if(stream){stream.getTracks().forEach(x=>x.stop());stream=null}video.srcObject=null;ctx.clearRect(0,0,canvas.width,canvas.height);el('placeholder').style.display='block';el('status').textContent='● CAMERA OFFLINE';el('camState').textContent='미연결';el('poseState').textContent='대기 중';el('start').disabled=false;el('stop').disabled=true}
el('start').onclick=async()=>{if(stream)return;if(!navigator.mediaDevices?.getUserMedia){el('result').textContent='카메라 접근에는 HTTPS 또는 localhost 접속이 필요합니다. README를 참고하세요.';return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});video.srcObject=stream;await video.play();el('placeholder').style.display='none';el('status').textContent='● CAMERA ONLINE';el('camState').textContent='연결됨';el('start').disabled=true;el('stop').disabled=false;el('poseState').textContent='모델 로딩';el('result').textContent='관절 인식 모델을 불러오는 중입니다.';
 try{await setupPose();active=true;loop();el('result').textContent='관절 추적을 시작했습니다. 미션을 따라 해 보세요!'}catch(e){el('poseState').textContent='모델 연결 실패';el('result').textContent='카메라 연결 성공. 관절 인식 모델 CDN 로드 실패: 인터넷 연결을 확인해 주세요.'}
 }catch(e){el('result').textContent='카메라 접근 실패. 브라우저 권한을 확인해 주세요.';stopCamera()}};
el('stop').onclick=stopCamera;window.addEventListener('pagehide',stopCamera);

// 모바일 메뉴
const nav=el('nav'),menuBtn=el('menuBtn');
menuBtn.onclick=()=>{const o=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o);menuBtn.textContent=o?'✕':'☰'};
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuBtn.setAttribute('aria-expanded',false);menuBtn.textContent='☰'}));
