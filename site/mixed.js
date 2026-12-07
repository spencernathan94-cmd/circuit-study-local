const mixedTopics = [
  'Units, resistance & materials','Charge, meters & Ohm’s law','Series circuits & DC power',
  'Parallel & combination circuits','RC & RL transients','AC fundamentals & complex forms',
  'Reactance, impedance & phase','AC power & three-phase'
];

// Topic IDs index the reporting labels above. Question order interleaves topics.
const mixedPractice = [
  [0,question('Convert 0.0047 MΩ to kΩ.', '0.0000047 kΩ|0.047 kΩ|4.7 kΩ|47 kΩ',2,'One megohm is 1,000 kilohms.',['Multiply 0.0047 by 1,000.','The result is 4.7 kΩ.'],['units','slides 19 and 21'])],
  [4,question('An RC circuit has R = 2.2 kΩ and C = 10 µF. Find its time constant.', '0.22 ms|4.55 ms|22 ms|220 ms',2,'Convert both prefixes before multiplying.',['Multiply 2,200 Ω by 10 × 10⁻⁶ F.','The product is 0.022 s = 22 ms.'],['rcTime','slide 26, adapted'])],
  [1,question('A voltmeter reads −6 V with red on A and black on B. Which node is at the higher potential?', 'A, by 6 V|B, by 6 V|They are equal|The sign indicates resistance',1,'The reading is VA − VB.',['VA − VB = −6 V.','Therefore VB − VA = +6 V. Node B is higher by 6 V.'],['lab2','Part 1, adapted'])],
  [6,question('At 60 Hz an ideal inductor has reactance of 30 Ω. What is its reactance at 120 Hz?', '15 Ω|30 Ω|45 Ω|60 Ω',3,'XL is directly proportional to f.',['The frequency ratio is 120/60 = 2.','XL therefore doubles to 60 Ω.'],['rlc','reactance slides, adapted'])],
  [2,question('A 9 V source feeds a 1 kΩ and a 2 kΩ resistor in series. What is the voltage across the 2 kΩ resistor?', '3 V|4.5 V|6 V|9 V',2,'The 2 kΩ element accounts for two-thirds of the resistance.',['Total resistance is 3 kΩ and the loop current is 3 mA.','The 2 kΩ resistor drops 3 mA × 2 kΩ = 6 V.'],['series','voltage-divider section, adapted'])],
  [7,question('A sinusoidal load has P = 80 W and Q = −60 var. What is its power factor?', '0.60 leading|0.60 lagging|0.80 leading|0.80 lagging',2,'Find the hypotenuse of the power triangle first.',['S = √(80² + 60²) = 100 VA.','PF = 80/100 = 0.80. Negative Q indicates capacitive, leading power factor.'],['power','power triangle section, adapted'])],
  [3,question('A 10 mA current reaches a node and splits into 6 mA and one unknown outgoing branch. Find the unknown.', '4 mA entering|4 mA leaving|16 mA entering|16 mA leaving',1,'Total outgoing current equals the incoming current.',['Set 10 = 6 + I in milliamperes.','The remaining branch carries 4 mA leaving.'],['parallel','KCL section, adapted'])],
  [5,question('A centred 50 Hz sine has a 10 V peak. What are its period and RMS voltage?', '20 ms and 7.07 V|20 ms and 14.14 V|50 ms and 5.00 V|50 ms and 7.07 V',0,'Invert frequency and divide the peak by √2.',['T = 1/50 s = 20 ms.','Vrms = 10/√2 ≈ 7.07 V.'],['ac','sine values section, adapted'])],
  [0,question('A four-band resistor is red–violet–brown–gold. Find the nominal resistance and tolerance.', '27 Ω ±5%|270 Ω ±5%|270 Ω ±10%|2.7 kΩ ±5%',1,'Use the first two bands for digits and brown as the multiplier.',['Red and violet make 27. Brown multiplies by 10.','The nominal value is 270 Ω. Gold specifies ±5%.'],['resistance','slides 12–17, adapted'])],
  [6,question('A series RC circuit has R = 30 Ω and XC = 40 Ω. Choose its polar impedance.', '50∠+53.13° Ω|70∠−53.13° Ω|50∠−53.13° Ω|50∠−36.87° Ω',2,'Plot the capacitive contribution below the real axis.',['Z = 30 − j40 Ω and |Z| = √(30² + 40²) = 50 Ω.','atan2(−40, 30) ≈ −53.13°.'],['rc','slides 7–9, adapted'])],
  [1,question('A steady current of 25 mA flows for 4 s. How much charge passes a point?', '0.00625 C|0.10 C|6.25 C|100 C',1,'Charge is current times time. Use amperes.',['Convert 25 mA to 0.025 A.','Q = 0.025 × 4 = 0.10 C.'],['charge','slide 13, adapted'])],
  [7,question('In a balanced delta load, each branch carries 10 A RMS. Find the RMS line current.', '5.77 A|10 A|17.32 A|30 A',2,'Every line connects to the junction of two delta branches.',['In a balanced delta, IL = √3 Iφ.','Multiply 10 A by √3 to get 17.32 A.'],['wye','delta and three-phase sections, adapted'])],
  [4,question('An RL circuit starts its current decay at 10 mA. What current remains one time constant later?', '0 mA|3.68 mA|6.32 mA|10 mA',1,'For decay to zero, multiply the initial current by e^(−t/τ).',['At one time constant the decay factor is e⁻¹ ≈ 0.368.','10 mA × 0.368 ≈ 3.68 mA.'],['pdf','p. 12, adapted'])],
  [3,question('A 2 kΩ resistor feeds a parallel pair of two 4 kΩ resistors from a 12 V source. Find one branch current.', '1.5 mA|2 mA|3 mA|6 mA',0,'Reduce the pair, then split the total current between the equal branches.',['The pair reduces to 2 kΩ, and the total resistance is 4 kΩ.','The supply current is 12/4 = 3 mA. Equal branches each take 1.5 mA.'],['combination','slides 9–12, adapted'])],
  [0,question('Which feature of a metal accounts for its ability to conduct current readily?', 'Many mobile electrons|A net positive charge in every atom|The movement of protons along the wire|A lack of valence electrons',0,'Look for something that can move in response to an electric field.',['A metal has mobile electrons available for conduction.','Those electrons can drift when an electric field is applied.'],['atoms','slides 12–16'])],
  [5,question('Which angle represents the complex number −3 + j4?', '−126.87°|−53.13°|+53.13°|+126.87°',3,'Re is negative and Im is positive. Find the quadrant first.',['The point is in quadrant II.','atan2(4, −3) ≈ +126.87°.'],['rc','slides 7–9, extension to quadrant II'])],
  [2,question('A 50 Ω resistor has 10 V across it for 30 s. How much energy is dissipated?', '6 J|20 J|60 J|300 J',2,'Find watts before finding joules.',['P = V²/R = 100/50 = 2 W.','E = Pt = 2 × 30 = 60 J.'],['energy','power and energy sections, adapted'])],
  [6,question('A series RLC circuit has R = 12 Ω, XL = 20 Ω and XC = 11 Ω. What is its impedance magnitude?', '9 Ω|12 Ω|15 Ω|31 Ω',2,'Find the net signed reactance before taking the magnitude.',['XL − XC = +9 Ω and Z = 12 + j9 Ω.','|Z| = √(12² + 9²) = 15 Ω.'],['pdf','p. 13, adapted'])],
  [7,question('A balanced wye load uses 4 A line current, 208 V line voltage and power factor 0.80. Find total real power.', '384 W|666 W|1,153 W|1,441 W',2,'Use the balanced three-phase formula with line values.',['P = √3 VL IL PF.','√3 × 208 × 4 × 0.80 ≈ 1,153 W.'],['wye','balanced three-phase relationships, adapted'])],
  [1,question('Lab 3 plots I on the vertical axis and V on the horizontal axis for a fixed resistor. What does the slope represent?', 'Resistance|Conductance|Power|Energy per charge',1,'Write the slope as change in current divided by change in voltage.',['I = V/R, so ∆I/∆V = 1/R.','The reciprocal of resistance is conductance, measured in siemens.'],['lab3','Figure 2 and Part 1 questions'])]
];

function mixedRecord(index) {
  return state.attempts['mixed/'+index];
}

function mixedResults() {
  const answered=mixedPractice.filter((_,index)=>mixedRecord(index)).length;
  const correct=mixedPractice.filter((_,index)=>mixedRecord(index)?.correct).length;
  return '<p><strong>'+correct+' correct · '+answered+' of '+mixedPractice.length+' answered</strong></p>'+
    '<table class="score-table"><thead><tr><th scope="col">Topic</th><th scope="col">Correct</th><th scope="col">Answered</th></tr></thead><tbody>'+
    mixedTopics.map((topic,category)=>{
      const indices=mixedPractice.flatMap(([id],index)=>id===category ? [index] : []);
      const count=indices.filter(index=>mixedRecord(index)).length;
      const score=indices.filter(index=>mixedRecord(index)?.correct).length;
      return '<tr><th scope="row">'+esc(topic)+'</th><td>'+score+'</td><td>'+count+' / '+indices.length+'</td></tr>';
    }).join('')+'</tbody></table>';
}

function showMixed() {
  const index=Number.isInteger(state.mixedIndex) && state.mixedIndex>=0 && state.mixedIndex<mixedPractice.length ? state.mixedIndex : 0;
  const [topic,item]=mixedPractice[index];
  const key='mixed/'+index;
  state.last='mixed';
  save();
  main.innerHTML='<article class="reading">'+back+'<p class="eyebrow">Full-course review for Test 2</p>'+
    '<h1>Mixed Practice</h1><p class="dek">The questions span the course for study. Check with the instructor for test coverage and exam weighting.</p>'+
    '<p class="meta">Question '+(index+1)+' of '+mixedPractice.length+' · '+esc(mixedTopics[topic])+'</p>'+
    formMarkup(item,key,'Solve this problem')+
    '<nav class="lesson-nav" aria-label="Mixed question navigation">'+
    '<button class="button" type="button" id="previous-question"'+(index===0?' disabled':'')+'>← Previous question</button>'+
    (index+1<mixedPractice.length ? '<button class="button" type="button" id="next-question">Next question →</button>' :
      '<a class="button" href="#mixed" id="show-results">View topic results ↓</a>')+'</nav>'+
    '<section id="mixed-results" class="lesson-section results" tabindex="-1"><h2>Results by topic</h2><div id="score-summary" aria-live="polite">'+mixedResults()+'</div></section></article>';
  bindQuestion(main.querySelector('form'),item,key,()=>{$('#score-summary').innerHTML=mixedResults();});
  const move = offset => {
    state.mixedIndex=index+offset;
    showMixed();
    focusTarget(main);
  };
  $('#previous-question').addEventListener('click',()=>move(-1));
  $('#next-question')?.addEventListener('click',()=>move(1));
  $('#show-results')?.addEventListener('click',event=>{event.preventDefault();focusTarget($('#mixed-results'));});
}
