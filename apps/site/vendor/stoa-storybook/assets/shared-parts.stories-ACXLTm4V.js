import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{F as t,I as n,i as r,r as i}from"./iframe-BBe7Cavq.js";var a,o,s;function c(){return(c=e((()=>{n(),i(),a={title:`Atoms/Shared Small Parts`,parameters:{docs:{description:{component:"The field (`.stoa-field`, 26px, its name or icon inside the frame) and the chip (`.stoa-chip`, with `.stoa-chip__field`, `.stoa-chip__text` and `.stoa-chip__remove`; `.stoa-chip--choice` for a chip that toggles a value) and the tooltip (`.stoa-tip` with `.stoa-tip__bubble`, the visible name of an icon-only control: hover or keyboard focus shows it, Escape dismisses it) that the Filter Bar, the Site Map filter and other units share, built to the look of Atrium’s parts of the same name."}}},render:(e,n)=>(t(),r(`<div style="display:grid;gap:16px;max-width:36rem">
  <label class="stoa-field"><span class="stoa-field__label">Filter pages</span><input class="stoa-field__input" type="search" placeholder="Words, or an address"></label>
  <div class="stoa-field"><input class="stoa-field__input" type="text" aria-label="Filter" placeholder="Filter…"></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap">
    <span class="stoa-chip"><span class="stoa-chip__field">state</span><span class="stoa-chip__text">open</span><button type="button" class="stoa-chip__remove" aria-label="Remove filter state:open">✕</button></span>
    <span class="stoa-chip"><span class="stoa-chip__text">ada</span></span>
    <button type="button" class="stoa-chip stoa-chip--choice" aria-pressed="true">Open</button>
    <button type="button" class="stoa-chip stoa-chip--choice" aria-pressed="false">Closed</button>
  </div>
  <div style="display:flex;gap:6px;align-items:center">
    <span class="stoa-tip"><button type="button" class="stoa-chip__remove" aria-label="Clear all filters" aria-describedby="tip-demo">✕</button><span class="stoa-tip__bubble" role="tooltip" id="tip-demo">Clear all filters</span></span>
    <span>Hover or focus the button for its tooltip.</span>
  </div>
</div>`,n))},o={name:`Field and Chips`},s=[`FieldAndChips`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: 'Field and Chips'
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as FieldAndChips,s as __namedExportsOrder,a as default};