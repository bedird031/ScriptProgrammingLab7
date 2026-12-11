
(() => {
  const initialSkills = [
    {name:'HTML Page Structure',status:'Completed',xp:40},{name:'CSS Layout and Styling',status:'Completed',xp:60},
    {name:'JavaScript DOM Manipulation',status:'In Progress',xp:50},{name:'MATLAB Signal Processing',status:'In Progress',xp:60},
    {name:'KiCad Schematic Design',status:'In Progress',xp:50},{name:'Responsive Interface Testing',status:'Planned',xp:40},
    {name:'PCB Layout Design',status:'Planned',xp:60}
  ];
  const statuses=['Planned','In Progress','Completed'], storageKey='bedirhan-cv-skills-v1';
  let saved={}; try { saved=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}; } catch (_) {}
  const skills=initialSkills.map(skill=>({...skill,status:statuses.includes(saved[skill.name])?saved[skill.name]:skill.status}));
  function saveSkills(){try{localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(skills.map(s=>[s.name,s.status]))));}catch(_){}}
  function updateProgress(){
    const completed=skills.filter(s=>s.status==='Completed'),xp=completed.reduce((sum,s)=>sum+s.xp,0),total=skills.reduce((sum,s)=>sum+s.xp,0);
    const level=xp>=300?[4,'Professional',300,300]:xp>=150?[3,'Specialist',150,300]:xp>=50?[2,'Trainee',50,150]:[1,'Beginner',0,50];
    const percent=level[0]===4?100:Math.round((xp-level[2])/(level[3]-level[2])*100);
    document.querySelector('#xp-total').textContent=`${xp} / ${total} XP`;
    document.querySelector('#level').textContent=`Level ${level[0]} — ${level[1]}`;
    document.querySelector('#stats').textContent=`${skills.length} total skills · ${completed.length}/${skills.length} completed · ${(completed.length/skills.length*100).toFixed(1)}% complete`;
    document.querySelector('#xp-bar').style.width=percent+'%';document.querySelector('.xp-track').setAttribute('aria-valuenow',percent);
    document.querySelector('#progress-label').textContent=percent+'% '+(level[0]===4?'maximum level':'to next level');
  }
  function renderSkills(){
    document.querySelectorAll('.skill-cards').forEach(column=>column.replaceChildren());
    skills.forEach(skill=>{const card=document.createElement('article');card.className='skill-card';const heading=document.createElement('h4');heading.textContent=skill.name;const info=document.createElement('p');info.textContent=skill.status+' · '+skill.xp+' XP';const select=document.createElement('select');select.setAttribute('aria-label','Status for '+skill.name);
      statuses.forEach(status=>{const option=document.createElement('option');option.value=status;option.textContent=status;option.selected=status===skill.status;select.append(option)});
      select.addEventListener('change',()=>{skill.status=select.value;saveSkills();renderSkills();updateProgress()});card.append(heading,info,select);document.querySelector('.skill-cards[data-status="'+skill.status+'"]').append(card);
    });
  }
  renderSkills();updateProgress();
  const form=document.querySelector('#feedback-form'),submit=form.querySelector('[type=submit]'),output=document.querySelector('#form-output');
  const controls=Array.from(form.querySelectorAll('input'));
  function message(input){
    const value=input.value.trim();if(!value)return 'This field is required.';
    if(['firstName','lastName'].includes(input.name)&&!/^\p{L}+$/u.test(value))return 'Use letters only.';
    if(input.name==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))return 'Enter a valid email address.';
    if(input.name==='phone'&&!/^\+370 6\d{2} \d{5}$/.test(value))return 'Enter a Lithuanian mobile number: +370 6xx xxxxx.';
    if(input.type==='number'&&(!Number.isInteger(Number(value))||Number(value)<1||Number(value)>10))return 'Enter a whole number from 1 to 10.';
    return '';
  }
  function validate(showAll=false){let valid=true;controls.forEach(input=>{const error=message(input);if(error)valid=false;document.getElementById(input.id+'-error').textContent=(showAll||input.dataset.touched)?error:'';input.setAttribute('aria-invalid',String(!!error&&!!(showAll||input.dataset.touched)))});submit.disabled=!valid;return valid}
  const phone=form.elements.namedItem('phone'); phone.addEventListener('input',()=>{let digits=phone.value.replace(/\D/g,'');if(digits.startsWith('370'))digits=digits.slice(3);digits=digits.slice(0,8);phone.value=digits?'+370 '+digits.slice(0,3)+(digits.length>3?' '+digits.slice(3):''):''});
  controls.forEach(input=>{input.addEventListener('input',()=>{input.dataset.touched='1';validate()});input.addEventListener('blur',()=>{input.dataset.touched='1';validate()})});
  form.addEventListener('submit',event=>{event.preventDefault();if(!validate(true))return;const values=Object.fromEntries(new FormData(form).entries());console.log(values);output.replaceChildren();Object.entries(values).forEach(([key,value])=>{const p=document.createElement('p');p.textContent=key+': '+value;output.append(p)});const average=(Number(values.clarity)+Number(values.graphs)+Number(values.navigation))/3;const p=document.createElement('p');p.textContent=values.firstName+' '+values.lastName+': '+Number(average.toFixed(2));output.append(p)});
  form.addEventListener('reset',()=>{output.replaceChildren();controls.forEach(input=>{delete input.dataset.touched;input.removeAttribute('aria-invalid');document.getElementById(input.id+'-error').textContent=''});submit.disabled=true});
})();
