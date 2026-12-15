import {predictDeal} from './inference.mjs';

const labels = {
  Product:'Product code',Seller:'Seller code',Authority:'Contact authority',Comp_size:'Company size',
  Competitors:'Competitors present',Purch_dept:'Purchasing department involved',Partnership:'Partnership',
  Budgt_alloc:'Budget allocated',Forml_tend:'Formal tender',RFI:'Request for information',RFP:'Request for proposal',
  Growth:'Company growth',Posit_statm:'Positive statements',Source:'Opportunity source',Client:'Client relationship',
  Scope:'Scope clarity',Strat_deal:'Strategic importance',Cross_sale:'Cross-sale',Up_sale:'Up-sale',
  Deal_type:'Deal type',Needs_def:'Needs defined',Att_t_client:'Account attention',
};
const groups = [
  ['The client',['Client','Comp_size','Growth','Source','Partnership','Att_t_client']],
  ['The opportunity',['Deal_type','Up_sale','Cross_sale','Competitors','Strat_deal','Product','Seller']],
  ['The buying process',['Authority','Purch_dept','Budgt_alloc','Forml_tend','RFI','RFP','Posit_statm','Scope','Needs_def']],
];
const base = {Product:'Product A',Seller:'Seller 1',Authority:'Mid',Comp_size:'Mid',Competitors:'No',
  Purch_dept:'Yes',Partnership:'No',Budgt_alloc:'Yes',Forml_tend:'No',RFI:'No',RFP:'No',Growth:'Stable',
  Posit_statm:'Yes',Source:'Referral',Client:'Current',Scope:'Clear',Strat_deal:'Average important',
  Cross_sale:'No',Up_sale:'Yes',Deal_type:'Solution',Needs_def:'Yes',Att_t_client:'Normal'};
const presets = {
  current:{...base},
  new:{...base,Client:'New',Up_sale:'No',Att_t_client:'First deal',Source:'Event'},
  uncertain:{...base,Client:'New',Up_sale:'No',Att_t_client:'First deal',Source:'Online form',
    Budgt_alloc:'Unknown',Purch_dept:'Unknown',Competitors:'Unknown',Authority:'Low',
    Posit_statm:'Neutral',Scope:'Few questions',Needs_def:'Info gathering'},
};
const form = document.querySelector('#deal-form');
const status = document.querySelector('#load-status');
const workspace = document.querySelector('#workspace');
const resultColumn = document.querySelector('#result-column');
const inputStatus = document.querySelector('#input-status');
let model;

function selectPreset(name) {
  for (const [field,value] of Object.entries(presets[name])) form.elements.namedItem(field).value=value;
  document.querySelectorAll('[data-preset]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.preset===name)));
  markChanged();
}
function markChanged() {
  resultColumn.hidden=true;
  workspace.classList.remove('has-result');
  inputStatus.hidden=true;
  inputStatus.textContent='';
}
function renderFields() {
  const fieldContainer=document.querySelector('#fields');
  groups.forEach(([title,names],index)=>{
    const section=document.createElement('details');section.className='field-group';section.open=index===0;
    const heading=document.createElement('summary');heading.textContent=title;section.append(heading);
    const grid=document.createElement('div');grid.className='fields-grid';
    names.forEach(name=>{
      const field=model.fields.find(item=>item.name===name);
      const container=document.createElement('div');container.className='field';
      if(name==='Product')container.classList.add('field-code-start');
      const label=document.createElement('label');label.htmlFor=name;label.textContent=labels[name];
      const select=document.createElement('select');select.id=name;select.name=name;select.required=true;
      field.categories.forEach(value=>{
        const option=document.createElement('option');option.value=value;
        const recommended=(name==='Product'||name==='Seller')&&value===base[name];
        option.textContent=recommended?`${value} — recommended`:value;
        select.append(option);
      });
      container.append(label,select);
      if(name==='Seller'||name==='Product'){
        const help=document.createElement('p');help.className='field-help';help.id=`${name}-help`;
        help.textContent='The recommended option is a demo default.';
        select.setAttribute('aria-describedby',help.id);container.append(help);
      }
      grid.append(container);
    });section.append(grid);fieldContainer.append(section);
  });
}
form.addEventListener('change',()=>{
  document.querySelectorAll('[data-preset]').forEach(button=>button.setAttribute('aria-pressed','false'));
  markChanged();
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  const deal=Object.fromEntries(new FormData(form));
  try {
    const {score,label}=predictDeal(model,deal);
    document.querySelector('#score').textContent=`${(score*100).toFixed(1)}%`;
    document.querySelector('#score-fill').style.width=`${score*100}%`;
    const outcome=document.querySelector('#outcome');outcome.textContent=label;outcome.dataset.outcome=label;
    document.querySelector('#score-explanation').textContent=label==='Won'
      ? 'This scenario scores above the model’s default cutoff. It is a prompt for review, not a promise of a sale.'
      : 'This scenario scores at or below the model’s default cutoff. A low score is not a reason to abandon an opportunity.';
    document.querySelector('#client-note').textContent=deal.Client==='New'
      ? 'New-client caution: in held-out evaluation, this method found only about 7% of new-client wins at this cutoff.'
      : deal.Client==='Past' ? 'Very limited evidence: the dataset contains only four past-client deals. This scenario is especially uncertain.'
      : 'Current-client caution: in held-out evaluation, about 77% of current-client losses were incorrectly labeled Won.';
    inputStatus.hidden=true;
    resultColumn.hidden=false;
    workspace.classList.add('has-result');
    resultColumn.scrollIntoView({block:'nearest'});
  } catch(error) {inputStatus.textContent=error.message;inputStatus.hidden=false;}
});
document.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>selectPreset(button.dataset.preset)));
document.querySelector('#reset').addEventListener('click',()=>selectPreset('current'));

const ethicsHelp=document.querySelector('#ethics-help');
const ethicsButton=document.querySelector('#ethics-button');
const ethicsTooltip=document.querySelector('#ethics-tooltip');
let ethicsHovered=false, ethicsFocused=false, ethicsTapped=false, ethicsDismissed=false;
function updateEthicsTooltip() {
  ethicsTooltip.hidden=ethicsDismissed||!(ethicsHovered||ethicsFocused||ethicsTapped);
}
ethicsHelp.addEventListener('pointerenter',event=>{
  if(event.pointerType==='touch')return;
  ethicsHovered=true;ethicsDismissed=false;updateEthicsTooltip();
});
ethicsHelp.addEventListener('pointerleave',event=>{
  if(event.pointerType==='touch')return;
  ethicsHovered=false;updateEthicsTooltip();
});
ethicsButton.addEventListener('focus',()=>{
  ethicsFocused=ethicsButton.matches(':focus-visible');
  if(ethicsFocused)ethicsDismissed=false;
  updateEthicsTooltip();
});
ethicsButton.addEventListener('blur',()=>{
  ethicsFocused=false;updateEthicsTooltip();
});
ethicsButton.addEventListener('click',event=>{
  if(event.pointerType==='touch'||matchMedia('(hover: none)').matches){
    ethicsTapped=!ethicsTapped;ethicsDismissed=false;
  }else if(event.detail===0){
    ethicsFocused=true;ethicsDismissed=false;
  }
  updateEthicsTooltip();
});
document.addEventListener('pointerdown',event=>{
  if(!ethicsHelp.contains(event.target)){
    ethicsTapped=false;updateEthicsTooltip();
  }
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    ethicsDismissed=true;ethicsTapped=false;updateEthicsTooltip();
  }
});

try {
  const response=await fetch(new URL('./model.json',import.meta.url));
  if(!response.ok) throw new Error('Model download failed.');
  model=await response.json();
  if(model.schema_version!==1||model.fields?.length!==22||!model.trees?.length)throw new Error('Model format is not supported.');
  renderFields();selectPreset('current');
  status.hidden=true;document.querySelector('#workspace').hidden=false;
} catch(error) {
  status.classList.add('error');status.textContent='The model could not be loaded. Refresh the page to try again. If you opened a downloaded HTML file, use the hosted demo or a local web server.';
}
