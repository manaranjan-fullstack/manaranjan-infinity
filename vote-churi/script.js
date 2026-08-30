/* ── CANDIDATE CONFIG ──────────────────────── */
const CANDIDATES = [
  { name:'TMC',         party:'All India Trinamool Congress',        symbol:'🌸', color:'#17a65c' },
  { name:'BJP',         party:'Bharatiya Janata Party',              symbol:'🪷', color:'#e8701a' },
  { name:'CPI(M)',      party:'Communist Party of India (Marxist)',   symbol:'⭐', color:'#cc1e1e' },
  { name:'INC',         party:'Indian National Congress',            symbol:'✋', color:'#0057a8' },
  { name:'Independent', party:'Independent Candidate',               symbol:'🕯️', color:'#7c5cbf' },
  { name:'NOTA',        party:'None of the Above',                   symbol:'🚫', color:'#6b6b6b' },
];

/* ── STATE ─────────────────────────────────── */
const userDB = {};
const votes  = {};
CANDIDATES.forEach(c => votes[c.name] = 0);
let currentUser  = null;
let selectedVote = null;

/* ── ROUTER ────────────────────────────────── */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
  if (id === 'vote-page') {
    if (!currentUser) { showPage('login-page'); showAlert('login-alert','error','Please login first.'); return; }
    refreshVotePage();
  }
  if (id === 'results-page') renderResults();
}

/* ── ALERT / TOAST ─────────────────────────── */
function showAlert(id, type, msg) {
  const el = document.getElementById(id);
  el.className = 'alert ' + type; el.textContent = msg;
  setTimeout(() => { el.className = 'alert'; el.textContent = ''; }, 4500);
}
function toast(msg, type='info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`; el.textContent = msg;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

/* ── REGISTER ──────────────────────────────── */
function handleRegister() {
  const u = document.getElementById('reg-username').value.trim();
  const e = document.getElementById('reg-email').value.trim();
  const p = document.getElementById('reg-password').value.trim();
  const c = document.getElementById('reg-confirm').value.trim();
  if (!u) { showAlert('reg-alert','error','Username is required.'); return; }
  if (!e || !e.includes('@')) { showAlert('reg-alert','error','A valid email is required.'); return; }
  if (!p || p.length < 6)   { showAlert('reg-alert','error','Password must be at least 6 characters.'); return; }
  if (p !== c)               { showAlert('reg-alert','error','Passwords do not match.'); return; }
  if (userDB[u])             { showAlert('reg-alert','error','Username already taken.'); return; }
  userDB[u] = { username:u, email:e, password:p, hasVoted:false };
  showAlert('reg-alert','success','Registered successfully! Redirecting to login...');
  setTimeout(() => {
    ['reg-username','reg-email','reg-password','reg-confirm'].forEach(id => document.getElementById(id).value='');
    showPage('login-page'); toast('Account created! Please login.','success');
  }, 1400);
}

/* ── LOGIN ─────────────────────────────────── */
function handleLogin() {
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value.trim();
  if (!u || !p) { showAlert('login-alert','error','Username and password are required.'); return; }
  const user = userDB[u];
  if (!user)              { showAlert('login-alert','error','No account found. Please register first.'); return; }
  if (user.password !== p){ showAlert('login-alert','error','Invalid username or password.'); return; }
  currentUser = user;
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  toast(`Welcome, ${user.username}! 🗳️`, 'success');
  showPage('vote-page');
}

/* ── VOTE PAGE RESET ───────────────────────── */
function refreshVotePage() {
  document.getElementById('voter-name-display').textContent = currentUser.username;
  const voted = currentUser.hasVoted;
  const statusEl = document.getElementById('vote-status-display');
  const banner   = document.getElementById('voted-banner');
  const castBtn  = document.getElementById('castBtn');

  if (voted) {
    statusEl.textContent = '✓ Vote Submitted';
    statusEl.style.color = 'var(--red)';
    banner.style.display = 'flex';
    castBtn.disabled = true;
    castBtn.textContent = '✓ Vote Already Submitted';
    document.querySelectorAll('.cand-row').forEach(r => r.classList.add('disabled'));
  } else {
    statusEl.textContent = 'Eligible to Vote';
    statusEl.style.color = 'var(--green)';
    banner.style.display = 'none';
    castBtn.disabled = true;
    castBtn.textContent = '🗳️  Cast Your Vote';
    selectedVote = null;
    document.querySelectorAll('.cand-row').forEach(r => r.classList.remove('disabled','selected'));
    document.getElementById('selDisplay').innerHTML = '<span style="color:#aaa;font-style:italic;font-size:.88rem;">— No candidate selected —</span>';
  }
}

/* ── CANDIDATE CLICK ───────────────────────── */
document.querySelectorAll('.cand-row').forEach(row => {
  row.addEventListener('click', () => {
    if (!currentUser || currentUser.hasVoted || row.classList.contains('disabled')) return;
    document.querySelectorAll('.cand-row').forEach(r => r.classList.remove('selected'));
    row.classList.add('selected');
    selectedVote = { name:row.dataset.name, party:row.dataset.party, symbol:row.dataset.symbol, symclass:row.dataset.symclass };
    document.getElementById('selDisplay').innerHTML = `
      <div class="sel-sym ${selectedVote.symclass}">${selectedVote.symbol}</div>
      <div>
        <div style="font-family:var(--raj);font-weight:700;font-size:1rem;">${selectedVote.name}</div>
        <div style="color:#666;font-size:.85rem;">${selectedVote.party}</div>
      </div>`;
    document.getElementById('castBtn').disabled = false;
  });
});

/* ── CONFIRM MODAL ─────────────────────────── */
function openConfirm() {
  if (!selectedVote || currentUser.hasVoted) return;
  document.getElementById('cfmName').textContent  = selectedVote.name;
  document.getElementById('cfmParty').textContent = selectedVote.party;
  document.getElementById('confirmOverlay').classList.add('show');
}
function closeConfirm() { document.getElementById('confirmOverlay').classList.remove('show'); }
document.getElementById('confirmOverlay').addEventListener('click', e => { if(e.target.id==='confirmOverlay') closeConfirm(); });

/* ── CAST VOTE ─────────────────────────────── */
function castVote() {
  closeConfirm();
  // Record vote — one per user, enforced here
  votes[selectedVote.name]++;
  currentUser.hasVoted = true;

  const token = 'VS-2026-' + Math.random().toString(36).substring(2,10).toUpperCase();
  const now   = new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true});
  document.getElementById('recCand').textContent  = selectedVote.name;
  document.getElementById('recParty').textContent = selectedVote.party;
  document.getElementById('recVoter').textContent = currentUser.username;
  document.getElementById('recTime').textContent  = now;
  document.getElementById('recToken').textContent = token;
  document.getElementById('successOverlay').classList.add('show');

  // Lock UI immediately
  document.getElementById('castBtn').disabled = true;
  document.querySelectorAll('.cand-row').forEach(r => r.classList.add('disabled'));
}

/* ── RESULTS ─────────────────────────────────── */
function goToResults() {
  document.getElementById('successOverlay').classList.remove('show');
  showPage('results-page');
}

function renderResults() {
  const total = Object.values(votes).reduce((a,b)=>a+b,0);
  document.getElementById('res-total').textContent    = total;
  document.getElementById('pie-total-num').textContent = total;
  const noVotes = document.getElementById('no-votes-msg');
  const content = document.getElementById('results-content');
  if (total === 0) { noVotes.style.display='block'; content.style.display='none'; return; }
  noVotes.style.display='none'; content.style.display='block';
  drawPie(total);
  drawBars(total);
}

function drawPie(total) {
  const canvas = document.getElementById('pieCanvas');
  const ctx    = canvas.getContext('2d');
  ctx.clearRect(0,0,200,200);
  const cx=100, cy=100, r=88, inner=52;
  let angle = -Math.PI/2;
  const segs = [];

  CANDIDATES.forEach(c => {
    const count = votes[c.name];
    if (!count) return;
    const slice = (count/total)*2*Math.PI;
    segs.push({...c, count, slice, start:angle});
    angle += slice;
  });

  segs.forEach(s => {
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r,s.start,s.start+s.slice);
    ctx.closePath();
    ctx.fillStyle   = s.color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 2.5;
    ctx.stroke();
  });

  // Donut hole
  ctx.beginPath();
  ctx.arc(cx,cy,inner,0,2*Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();

  // Legend (sorted by votes)
  const legendEl = document.getElementById('pie-legend');
  legendEl.innerHTML = '';
  [...segs].sort((a,b)=>b.count-a.count).forEach(s => {
    const pct = ((s.count/total)*100).toFixed(1);
    legendEl.innerHTML += `
      <div class="legend-item">
        <div class="legend-dot" style="background:${s.color}"></div>
        <span class="legend-name">${s.symbol} ${s.name}</span>
        <span class="legend-pct">${s.count} (${pct}%)</span>
      </div>`;
  });
}

function drawBars(total) {
  const barEl  = document.getElementById('bar-results');
  const sorted = [...CANDIDATES].map(c=>({...c,count:votes[c.name]})).sort((a,b)=>b.count-a.count);
  const maxVotes = sorted[0]?.count || 1;
  barEl.innerHTML = '';
  sorted.forEach((c, i) => {
    const pct    = total > 0 ? ((c.count/total)*100).toFixed(1) : 0;
    const barPct = ((c.count/maxVotes)*100).toFixed(1);
    const isWinner = i===0 && c.count > 0;
    barEl.innerHTML += `
      <div class="result-bar-row">
        <div class="rb-header">
          <div class="rb-name">
            ${c.symbol} &nbsp;${c.name}
            ${isWinner ? '<span class="winner-tag">LEADING</span>' : ''}
          </div>
          <div class="rb-count">${c.count} vote${c.count!==1?'s':''} · ${pct}%</div>
        </div>
        <div class="rb-track">
          <div class="rb-fill" id="bar-${c.name.replace(/[^a-z]/gi,'')}" style="background:${c.color};width:0%"></div>
        </div>
      </div>`;
  });
  // Animate bars after render
  setTimeout(() => {
    sorted.forEach(c => {
      const barPct = total > 0 ? ((c.count/maxVotes)*100).toFixed(1) : 0;
      const el = document.getElementById('bar-'+c.name.replace(/[^a-z]/gi,''));
      if(el) el.style.width = barPct+'%';
    });
  }, 50);
}

/* ── LOGOUT ────────────────────────────────── */
function confirmLogout() { if(confirm('Are you sure you want to logout?')) handleLogout(); }
function handleLogout() {
  document.getElementById('successOverlay').classList.remove('show');
  currentUser = null; selectedVote = null;
  showPage('landing'); toast('Logged out securely.','info');
}

/* ── ENTER KEY ─────────────────────────────── */
document.addEventListener('keydown', e => {
  if(e.key!=='Enter') return;
  const active = document.querySelector('.page.active');
  if(!active) return;
  if(active.id==='login-page')    handleLogin();
  if(active.id==='register-page') handleRegister();
});