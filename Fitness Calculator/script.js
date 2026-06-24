
  // ---------- Pulse line ----------
  const pulsePath = document.getElementById('pulsePath');
 
  function buildPulse(trend){
    const width = 1200, cycles = 6, cycleWidth = width / cycles;
    let baseline = 100;
    const step = trend === 0 ? 0 : (trend > 0 ? -11 : 11);
    let d = `M0,${baseline}`;
    for(let i = 0; i < cycles; i++){
      const x0 = i * cycleWidth;
      const up = Math.max(30, baseline - 55);
      const down = Math.min(170, baseline + 55);
      d += ` L${x0 + cycleWidth*0.30},${baseline}`;
      d += ` L${x0 + cycleWidth*0.37},${up}`;
      d += ` L${x0 + cycleWidth*0.44},${down}`;
      d += ` L${x0 + cycleWidth*0.50},${baseline}`;
      d += ` L${x0 + cycleWidth},${baseline}`;
      baseline = Math.min(170, Math.max(30, baseline + step));
    }
    return d;
  }
 
  function setPulse(goal){
    const trend = goal === 'lose' ? -1 : goal === 'gain' ? 1 : 0;
    const color = goal === 'lose' ? 'var(--ember)' : goal === 'gain' ? 'var(--leaf)' : 'var(--ink-muted)';
    pulsePath.setAttribute('d', buildPulse(trend));
    pulsePath.style.stroke = color;
  }
  setPulse('maintain');
 
  document.querySelectorAll('input[name="goal"]').forEach(r => {
    r.addEventListener('change', e => setPulse(e.target.value));
  });
 
  // ---------- Exercise data ----------
  const exercises = [
    { id:1, name:'Brisk Walk Intervals', cat:'cardio', dose:'3 rounds: 3 min brisk / 1 min easy', cue:'Pump your arms, find a pace you could still talk through.', goals:['lose','maintain'] },
    { id:2, name:'Jump Rope', cat:'cardio', dose:'5 rounds × 1 min', cue:'Light bounce, soft knees, let the rope do the work.', goals:['lose'] },
    { id:3, name:'Stationary Cycling', cat:'cardio', dose:'20 min steady + 4 × 30s pushes', cue:'Spin smooth, add a hard push every few minutes.', goals:['lose','maintain'] },
    { id:4, name:'Stair Climbs', cat:'cardio', dose:'8 rounds, 1 flight up, walk down', cue:'Drive through your heel on every step.', goals:['lose'] },
    { id:5, name:'Jogging Intervals', cat:'cardio', dose:'6 × 2 min jog / 1 min walk', cue:'Land soft, breathe through your nose if you can.', goals:['lose','maintain'] },
    { id:6, name:'Bodyweight Squats', cat:'strength', dose:'4 × 12', cue:'Sit back like there\u2019s a chair behind you.', goals:['gain','maintain'] },
    { id:7, name:'Push-Ups', cat:'strength', dose:'4 × 8\u201312', cue:'Keep your hips in line with your shoulders.', goals:['gain','maintain'] },
    { id:8, name:'Dumbbell Rows', cat:'strength', dose:'4 × 10 each side', cue:'Pull from your elbow, not just your hand.', goals:['gain'] },
    { id:9, name:'Walking Lunges', cat:'strength', dose:'3 × 10 each leg', cue:'Drop straight down, not forward.', goals:['gain','maintain'] },
    { id:10, name:'Glute Bridges', cat:'strength', dose:'4 × 15', cue:'Squeeze at the top like you\u2019re cracking a walnut.', goals:['gain','maintain'] },
    { id:11, name:'Plank Hold', cat:'core', dose:'4 × 30\u201345 sec', cue:'Ribs down — don\u2019t let your hips sag.', goals:['gain','maintain','lose'] },
    { id:12, name:'Dead Bug', cat:'core', dose:'3 × 10 each side', cue:'Move slow, keep your low back glued to the floor.', goals:['maintain'] },
    { id:13, name:'Bicycle Crunches', cat:'core', dose:'3 × 20', cue:'Twist from your ribs, not your elbows.', goals:['lose'] },
    { id:14, name:'Cat-Cow Flow', cat:'mobility', dose:'2 × 10 breaths', cue:'Lead with your breath, not your speed.', goals:['maintain','lose','gain'] },
    { id:15, name:'World\u2019s Greatest Stretch', cat:'mobility', dose:'2 × 5 each side', cue:'Sink into the lunge, then rotate toward your front knee.', goals:['maintain'] }
  ];
 
  const catColor = { cardio:'var(--ember)', strength:'var(--leaf)', core:'var(--ember-dim)', mobility:'var(--leaf-dim)' };
  const catLabel = { cardio:'Cardio', strength:'Strength', core:'Core', mobility:'Mobility' };
 
  function exCardHTML(ex){
    return `<article class="ex-card" data-cat="${ex.cat}" style="border-left-color:${catColor[ex.cat]}">
      <p class="cat">${catLabel[ex.cat]}</p>
      <h3>${ex.name}</h3>
      <p class="dose">${ex.dose}</p>
      <p class="cue">${ex.cue}</p>
    </article>`;
  }
 
  const exerciseGrid = document.getElementById('exerciseGrid');
  exerciseGrid.innerHTML = exercises.map(exCardHTML).join('');
 
  document.getElementById('tabs').addEventListener('click', e => {
    const btn = e.target.closest('.tab');
    if(!btn) return;
    document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected','false'));
    btn.setAttribute('aria-selected','true');
    const cat = btn.dataset.cat;
    document.querySelectorAll('.ex-card').forEach(card => {
      card.hidden = !(cat === 'all' || card.dataset.cat === cat);
    });
  });
 
  // ---------- Calculator ----------
  const form = document.getElementById('vitalsForm');
  const resultsCard = document.getElementById('resultsCard');
  const rail = document.getElementById('rail');
  const railGrid = document.getElementById('railGrid');
  const railSub = document.getElementById('railSub');
 
  const goalLabel = { lose:'losing weight', maintain:'maintaining weight', gain:'gaining weight' };
  const goalAdjust = { lose:-500, maintain:0, gain:350 };
 
  function bmiCategory(bmi){
    if(bmi < 18.5) return { text:'Below typical range', tag:'underweight' };
    if(bmi < 25) return { text:'Within typical range', tag:'normal' };
    if(bmi < 30) return { text:'Above typical range', tag:'overweight' };
    return { text:'Well above typical range', tag:'obese' };
  }
 
  function pickRecommended(goal){
    const matches = exercises.filter(ex => ex.goals.includes(goal));
    const seen = new Set();
    const picked = [];
    for(const ex of matches){
      if(picked.length >= 4) break;
      if(seen.has(ex.cat) && picked.length < 2) continue;
      picked.push(ex);
      seen.add(ex.cat);
    }
    for(const ex of matches){
      if(picked.length >= 4) break;
      if(!picked.includes(ex)) picked.push(ex);
    }
    return picked.slice(0,4);
  }
 
  form.addEventListener('submit', e => {
    e.preventDefault();
    if(!form.checkValidity()){ form.reportValidity(); return; }
 
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);
    const age = parseFloat(document.getElementById('age').value);
    const activity = parseFloat(document.getElementById('activity').value);
    const sex = document.querySelector('input[name="sex"]:checked').value;
    const goal = document.querySelector('input[name="goal"]:checked').value;
    const healthNote = document.getElementById('health').value.trim();
 
    let bmr;
    if(sex === 'male') bmr = 10*weight + 6.25*height - 5*age + 5;
    else if(sex === 'female') bmr = 10*weight + 6.25*height - 5*age - 161;
    else bmr = 10*weight + 6.25*height - 5*age - 78;
 
    const tdee = bmr * activity;
    let target = tdee + goalAdjust[goal];
    let cappedNote = '';
    if(target < 1200){
      target = 1200;
      cappedNote = `<div class="safety-note">Your raw estimate came in under a safe daily minimum, so we\u2019ve capped this at 1,200 kcal. Very low intakes shouldn\u2019t be followed without medical supervision.</div>`;
    }
 
    const weeklyChangeKg = (goalAdjust[goal] * 7) / 7700;
    const bmi = weight / Math.pow(height/100, 2);
    const bmiInfo = bmiCategory(bmi);
 
    let paceLine;
    if(goal === 'maintain') paceLine = 'Your weight should hold roughly steady at this intake.';
    else paceLine = `At this pace, expect roughly ${weeklyChangeKg > 0 ? '+' : ''}${weeklyChangeKg.toFixed(2)} kg per week.`;
 
    const safetyNote = healthNote
      ? `<div class="safety-note">You mentioned a health detail — these numbers are general estimates, not tailored medical guidance. Please check with a healthcare provider before changing your diet or exercise routine.</div>`
      : '';
 
    resultsCard.className = 'card leaf-top results-card';
    resultsCard.innerHTML = `
      <h2>Your numbers</h2>
      <p class="card-sub">Based on what you entered, here\u2019s where you stand.</p>
      <div class="big-number-label">Daily calorie target — ${goalLabel[goal]}</div>
      <div class="big-number">${Math.round(target).toLocaleString()}</div>
      <div class="big-number-label">kcal / day</div>
      <div class="stat-rows">
        <div class="stat-row"><span class="label">Resting burn (BMR)</span><span class="value">${Math.round(bmr).toLocaleString()} kcal</span></div>
        <div class="stat-row"><span class="label">Total daily burn (TDEE)</span><span class="value">${Math.round(tdee).toLocaleString()} kcal</span></div>
        <div class="stat-row"><span class="label">Goal adjustment</span><span class="value">${goalAdjust[goal] > 0 ? '+' : ''}${goalAdjust[goal]} kcal</span></div>
        <div class="stat-row"><span class="label">Body mass index</span><span class="value">${bmi.toFixed(1)} <span class="badge">${bmiInfo.text}</span></span></div>
      </div>
      <p class="formula-note">${paceLine} BMI is a rough screening number — it doesn\u2019t account for muscle mass or build.</p>
      ${cappedNote}
      ${safetyNote}
    `;
 
    const picks = pickRecommended(goal);
    railGrid.innerHTML = picks.map(exCardHTML).join('');
    railSub.textContent = `Built around ${goalLabel[goal]} — a mix pulled from the library below.`;
    rail.classList.add('visible');
 
    setPulse(goal);
    document.getElementById('library').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });