// Each option already has its exact witness in the page.
(()=>{
  const root=document.querySelector('#interactive .ds');
  if(!root)return;
  const buttons=root.querySelectorAll('[data-point]');
  const examples=root.querySelectorAll('[data-for]');
  for(const button of buttons){
    button.disabled=false;
    button.addEventListener('click',()=>{
      for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
      for(const panel of examples)panel.hidden=panel.dataset.for!==button.dataset.point;
    });
  }
  root.querySelector('.js-hint').hidden=false;
})();
