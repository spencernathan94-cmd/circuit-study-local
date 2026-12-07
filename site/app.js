const $ = selector => document.querySelector(selector);
const main = $('#main');
const storageKey = 'emng1001-study-v1';
let state = {visited:{}, attempts:{}, last:'', theme:''};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) state = {...state,...saved};
} catch { /* Default state works when storage is unavailable. */ }
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[ch]);
const esc = escapeHtml;
let plot;

function save() {
  try { localStorage.setItem(storageKey,JSON.stringify(state)); }
  catch { /* The current tab can still be used. */ }
}

function theme() {
  const dark = state.theme ? state.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').setAttribute('aria-pressed',String(dark));
  $('#theme-label').textContent = dark ? 'Light' : 'Dark';
  $('#theme').setAttribute('aria-label',dark ? 'Switch to light theme' : 'Switch to dark theme');
  $('meta[name=theme-color]').content = dark ? '#20221f' : '#f7f5ee';
  plot?.redraw();
}
$('#theme').addEventListener('click',() => {
  state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  save();
  theme();
});
theme();

const lessonLink = id => '#lesson/'+id;
const practiceLink = id => '#practice/'+id;
const back = '<a class="breadcrumb" href="#roadmap">← Back to roadmap</a>';
const sections = [
  {title:'Electrical foundations', icon:'Ω', start:0,end:5},
  {title:'DC circuit analysis', icon:'↔', start:5,end:10},
  {title:'Transients & AC basics', icon:'∿', start:10,end:15},
  {title:'AC circuits & power', icon:'∠', start:15,end:20}
];
function button(href,label,style='') {
  return '<a class="button '+style+'" href="'+href+'">'+label+'</a>';
}
function references(refs) {
  return refs.map(([file,locator]) => '<li>'+esc(sources[file])+' <span class="meta">· '+esc(locator)+'</span></li>').join('');
}
function card(lesson,icon) {
  const result = state.attempts['unit/'+lesson.id];
  const label = [lesson.code,lesson.minutes+' min',result?.correct ? 'Practice ✓' : state.visited[lesson.id] ? 'Opened' : ''].filter(Boolean).join(' · ');
  return '<article class="card"><div class="card-head"><span aria-hidden="true" class="card-icon">'+icon+
    '</span><span class="meta">'+esc(label)+'</span></div><h4><a href="'+lessonLink(lesson.id)+'">'+esc(lesson.title)+
    '</a></h4><p>'+esc(lesson.description)+'</p><div class="card-links"><a aria-label="'+esc(lesson.title)+' lesson" href="'+lessonLink(lesson.id)+
    '">Lesson →</a><a aria-label="'+esc(lesson.title)+' practice" href="'+practiceLink(lesson.id)+'">Practice →</a></div></article>';
}
function home() {
  const visited = lessons.filter(item=>state.visited[item.id]).length;
  const correct = lessons.filter(item=>state.attempts['unit/'+item.id]?.correct).length;
  const last = lessons.find(item=>state.last.split('/')[1]===item.id);
  const resume = last ? (state.last.startsWith('practice/') ? 'Practice · ' : '')+last.title :
    state.last==='mixed' ? 'Mixed full-course practice' : '';
  main.innerHTML = '<div class="shell"><section class="hero"><div class="hero-copy"><p class="eyebrow">EMNG1001 · Full-course review for Test 2</p>'+
    '<h1>Circuit<span>Analysis</span></h1><p>Study from units and meters through AC impedance, power and three-phase circuits.</p>'+
    '<div class="actions">'+button(lessonLink(lessons[0].id),'Start from the beginning <span aria-hidden="true">→</span>','primary')+
    '<a class="action-link" href="'+lessonLink('ac-basics')+'">Skip to AC review ↗</a></div></div>'+
    '<div class="scope-card" aria-hidden="true"><div class="scope-top"><strong>SINE WAVE</strong><span>AC · 60 Hz</span></div>'+
    '<canvas></canvas><div class="scope-bottom"><span>0 ms</span><span>16.7 ms / cycle</span><span>25.3 ms</span></div></div></section>'+
    '<aside class="overview" aria-label="Study progress"><div><strong>'+ (resume ? 'Pick up your study session' : 'Study progress')+
    '</strong><small>'+ (resume ? esc(resume)+' · ' : '')+visited+' of '+lessons.length+' lessons opened · '+correct+' unit practice answers correct</small>'+
    '<div class="progress-wrap"><progress aria-label="Lessons opened" max="'+lessons.length+'" value="'+visited+'"></progress></div></div>'+
    (resume ? button('#'+state.last,'Resume where I left off →') : '')+'</aside>'+
    '<section class="roadmap" id="roadmap" tabindex="-1"><div class="section-title"><div><h2>Course roadmap</h2>'+
    '<p>Use this roadmap for full-course review. The instructor determines test coverage.</p></div><span class="meta">'+lessons.length+' lessons</span></div>'+
    sections.map(group=>'<section class="group"><h3>'+group.title+'</h3><div class="cards">'+
      lessons.slice(group.start,group.end).map(item=>card(item,group.icon)).join('')+'</div></section>').join('')+
    (typeof mixedPractice === 'undefined' ? '' : '<section class="group"><div class="overview"><div><strong>Mixed full-course practice</strong><small>Review all topic groups and check your results by topic.</small></div>'+
      button('#mixed','Open mixed practice →')+'</div></section>')+
    '</section></div>';
  plot=mountHero(main.querySelector('canvas'));
}
const contents = [['concept','Concept'],['formulas','Formulas'],['example','Worked example'],['mistake','Common mistake']];
function visualMarkup(visual) {
  if (visual==='wave') return '<section id="visual" class="lesson-section" tabindex="-1"><h2>Explore the sine wave</h2>'+
    '<div class="instrument"><p>Adjust a centred sine over a fixed 2 ms window. The cyan guide marks RMS as a voltage level.</p>'+
    '<canvas role="img" aria-label="Sine wave with peak, peak-to-peak and RMS markers"></canvas>'+
    '<output class="mono" id="wave-values" aria-live="polite"></output><div class="controls">'+
    '<label>Peak amplitude <span id="peak-value" aria-hidden="true"></span><input id="peak" aria-label="Peak amplitude in volts" type="range" min="1" max="5" step="0.1" value="1.5"></label>'+
    '<label>Frequency <span id="frequency-value" aria-hidden="true"></span><input id="frequency" aria-label="Frequency in kilohertz" type="range" min="0.5" max="2" step="0.1" value="2"></label></div></div></section>';
  if (visual==='plane') return '<section id="visual" class="lesson-section" tabindex="-1"><h2>Explore the complex plane</h2>'+
    '<div class="instrument"><p>Drag the point or adjust the two sliders with your keyboard. The starting point is the worked RL example.</p>'+
    '<canvas class="plane" role="img" aria-label="Complex plane with real and imaginary axes and a movable impedance point"></canvas>'+
    '<div class="mono readouts" aria-live="polite"><div>Rectangular <output id="rectangular"></output></div><div>Polar <output id="polar"></output></div></div>'+
    '<div class="controls"><label>Real part <span id="real-value" aria-hidden="true"></span><input id="real" aria-label="Real impedance in ohms" type="range" min="-60" max="60" value="40"></label>'+
    '<label>Imaginary part <span id="imaginary-value" aria-hidden="true"></span><input id="imaginary" aria-label="Imaginary impedance in ohms" type="range" min="-60" max="60" value="30"></label></div>'+
    '<button class="button" type="button" id="restore-example">Restore RL example</button></div></section>';
  return '';
}

function showLesson(item,index) {
  state.visited[item.id]=true;
  state.last='lesson/'+item.id;
  save();
  const previous=lessons[index-1], next=lessons[index+1];
  const navItem=(entry,label) => entry ? button(lessonLink(entry.id),label) : '<span aria-disabled="true" class="button">'+label+'</span>';
  const diagram=schematics[item.id];
  const figure=diagram ? '<figure class="schematic"><canvas role="img" aria-label="'+esc(diagram.label)+
    '"></canvas><figcaption class="meta">Redrawn from '+esc(diagram.source)+'</figcaption></figure>' : '';

  const topics = item.visual ? [...contents,['visual','Interactive visual']] : contents;
  main.innerHTML='<article class="reading">'+back+'<p class="meta">'+esc([item.code,item.minutes+' min read'].filter(Boolean).join(' · '))+
    '</p><h1>'+esc(item.title)+'</h1><p class="dek">'+esc(item.description)+'</p>'+
    '<nav class="contents" aria-label="Lesson contents"><strong>Contents</strong>'+
    topics.map(([id,label])=>'<a href="'+lessonLink(item.id)+'/'+id+'" data-section="'+id+'">'+label+'</a>').join('')+'</nav>'+
    '<section id="concept" tabindex="-1" class="lesson-section"><h2>Concept</h2><p>'+esc(item.intro)+'</p><p>'+esc(item.method)+'</p></section>'+
    '<section id="formulas" tabindex="-1" class="lesson-section"><h2>Formulas</h2><div class="formulas">'+
    item.formulas.map(line=>'<div class="formula">'+esc(line)+'</div>').join('')+'</div></section>'+
    '<section id="example" tabindex="-1" class="lesson-section"><h2>Worked example</h2><div class="example"><p>'+esc(item.example)+
    '</p>'+figure+'<ol>'+item.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></div></section>'+
    '<aside id="mistake" tabindex="-1" class="lesson-section callout"><strong>Common mistake</strong><p>'+esc(item.mistake)+'</p></aside>'+
    visualMarkup(item.visual)+'<div class="lesson-section actions">'+button(practiceLink(item.id),'Practice this lesson →','primary')+(next ? '' : button('#mixed','Mixed full-course practice →'))+'</div>'+
    '<details class="source-list lesson-section"><summary>Course sources</summary><ul>'+references(item.refs)+'</ul></details>'+
    '<nav class="lesson-nav" aria-label="Lesson navigation">'+navItem(previous,'← Previous')+
    button('#roadmap','Back to roadmap')+navItem(next,'Next →')+'</nav></article>';
  if (diagram) plot=mountSchematic(main.querySelector('.schematic canvas'),item.id);
  if (item.visual==='wave') plot=mountWave($('#visual'));
  if (item.visual==='plane') plot=mountPlane($('#visual'));
}

function formMarkup(item,key,heading) {
  const saved=state.attempts[key];
  return '<form class="practice-card" data-question="'+esc(key)+'"><h2>'+esc(heading)+'</h2>'+
    '<div role="group" aria-label="'+esc(item.prompt)+'"><p>'+esc(item.prompt)+'</p><div class="answers">'+
    item.choices.map((choice,index)=>'<label class="choice"><input type="radio" required name="answer" value="'+index+'"'+
      (saved?.choice===index?' checked':'')+'> <span>'+esc(choice)+'</span></label>').join('')+'</div></div>'+
    '<div class="actions"><button class="button primary" type="submit">Check answer</button>'+
    '<button class="button" data-hint type="button" aria-expanded="false" aria-controls="'+esc(key.replace('/','-'))+'-hint">Show hint</button></div>'+
    '<div class="hint" id="'+esc(key.replace('/','-'))+'-hint" hidden><p>'+esc(item.hint)+'</p></div>'+
    '<div class="feedback" aria-live="polite"'+(saved?'':' hidden')+'>'+ (saved ? feedback(item,saved.correct) : '')+'</div></form>';
}

function feedback(item,correct) {
  return '<p><strong>'+(correct?'Correct.':'Try again after reviewing the steps.')+'</strong></p><ol>'+
    item.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>'+
    (item.ref ? '<ul class="meta">'+references([item.ref])+'</ul>' : '');
}

function bindQuestion(form,item,key,afterSave) {
  form.querySelector('[data-hint]').addEventListener('click',event=>{
    const hint=form.querySelector('.hint');
    hint.hidden=!hint.hidden;
    event.currentTarget.textContent=hint.hidden?'Show hint':'Hide hint';
    event.currentTarget.setAttribute('aria-expanded',String(!hint.hidden));
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const choice=Number(new FormData(form).get('answer'));
    const correct=choice===item.answer;
    state.attempts[key]={choice,correct};
    save();
    const area=form.querySelector('.feedback');
    area.hidden=false;
    area.innerHTML=feedback(item,correct);
    afterSave?.();
  });
}

function showPractice(item) {
  state.last='practice/'+item.id;
  save();
  const key='unit/'+item.id;
  const practice=unitPractice[item.id];
  main.innerHTML='<article class="reading">'+back+'<p class="eyebrow">Unit practice</p><h1>'+esc(item.title)+'</h1>'+
    '<div class="actions" style="margin-bottom:18px">'+button(lessonLink(item.id),'← Return to lesson')+'</div>'+
    formMarkup(practice,key,'Check your understanding')+
    '<nav class="lesson-nav" aria-label="Practice navigation">'+button(lessonLink(item.id),'← Return to lesson')+
    button('#roadmap','Back to roadmap')+'</nav></article>';
  bindQuestion(main.querySelector('form'),practice,key);
}

function showSources() {
  main.innerHTML='<article class="reading">'+back+'<p class="eyebrow">Source notes</p><h1>How this review follows the course</h1>'+
    '<p class="dek">This is full-course review for Test 2. Practice coverage is a study choice. Check with the instructor for test coverage and the formulas provided.</p>'+
    '<section class="lesson-section"><h2>Course labels and sequence</h2><ul>'+
    '<li>The quantities deck opens with “Unit 1.” Its file label places it at Unit 1A before the Unit 1B and 1C decks. The basic-circuit deck opens with “Unit 2.” Its file label is Unit 2A.</li>'+
    '<li>The series title slide reads “Unit 2C” while its filename says Unit 3A. The AC capacitor, AC inductor and RLC title slides read Unit 10A, Unit 12 and Unit 13. Their filenames say 12a, 13 and 14.</li>'+
    '<li>The merged review presents RC before RL on pp. 11–12. This study path uses that order before AC. The file labels alone leave the exact lecture order uncertain. Complex forms are introduced before applying them to impedance. Wye–delta and three-phase close the review. The wye–delta deck filename says Unit 9 and Lab 7 introduces the DC transformation earlier. The three-phase lesson uses the deck’s AC material after AC fundamentals.</li></ul></section>'+
    '<section class="lesson-section"><h2>Source gaps and corrections</h2><ul>'+
    '<li>The supplied folder has no standalone complex-number or reactance deck. Those lessons use the RC, RL and RLC deck sections where the ideas appear.</li>'+
    '<li>Some pages of the merged review are image scans. Selected pages were read visually, including the KCL and combination examples. Lesson references identify the examples used.</li>'+
    '<li>The RC review slide 3 mixes seconds and milliseconds. The resistor and capacitor in the original drawing give 4 ms and a five-time-constant estimate of 20 ms.</li>'+
    '<li>The quantities slide 23 prints an extra zero in one metric addition. The corrected sum is 1,200 µA.</li>'+
    '<li>The wye–delta deck’s early household-supply slides conflate split-phase and two-phase descriptions. The review uses the wye and delta material on three-phase systems.</li>'+
    '</ul></section></article>';
}

function focusTarget(target) {
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'start'});
}

function render() {
  const [page,id,section]=location.hash.slice(1).split('/');
  const index=lessons.findIndex(item=>item.id===id);
  const item=lessons[index];
  plot?.dispose();
  plot=undefined;
  document.title=(item ? item.title+' · ' : '')+'Circuit Study · EMNG1001';
  if (page==='lesson' && item) showLesson(item,index);
  else if (page==='practice' && item) showPractice(item);
  else if (page==='mixed' && typeof showMixed==='function') showMixed();
  else if (page==='sources') showSources();
  else home();
  if (page==='roadmap') focusTarget($('#roadmap'));
  else if (section && contents.concat([['visual']]).some(([id])=>id===section)) focusTarget(document.getElementById(section));
  else {
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
}
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  focusTarget(main);
});
window.addEventListener('hashchange',render);
render();
