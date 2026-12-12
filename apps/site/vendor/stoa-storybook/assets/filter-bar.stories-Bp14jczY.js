import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{Ft as t,It as n,Lt as r,M as i,P as a,i as o,r as s}from"./iframe-DMTm-4h0.js";var c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{i(),r(),s(),c=e=>`<tr data-filter-item data-f-state="${e.state}" data-f-topic="${e.topic}" data-f-owner="${String(e.owner).toLowerCase()}"><td>${e.code}</td><td>${e.title}</td><td>${e.state}</td><td>${e.topic}</td><td>${e.owner}</td></tr>`,l={title:`Molecules/Filter Bar`,component:`stoa-filter-bar`,args:{bar:{id:`items`,valueSeparator:`|`,fields:t,placeholder:`Filter items: state:open, topic:A or any word`,examples:[{query:`state:open`,text:`Open items`},{query:`owner:ada`,text:`Owned by Ada`}]},rows:n},argTypes:{bar:{description:"The configuration `renderFilterBar` takes."},rows:{description:`The rows the page lists, each with the fields it carries.`}},parameters:{docs:{description:{story:`Type state:open and a space, or pick a quick filter. The query is kept in the address.`}}},render:({bar:e,rows:t},n)=>o(`<section data-filter-scope>${a(e)}<p>Shown: <strong data-filter-shown>${t.length}</strong></p><table class="stage-table"><thead><tr><th>Code</th><th>Item</th><th>State</th><th>Topic</th><th>Owner</th></tr></thead><tbody>${t.map(c).join(``)}</tbody></table><p data-filter-empty hidden>No row matches the filter.</p></section>`,n)},u={},d=e=>`<tr data-filter-item data-f-state="${e.state}" data-f-owner="${e.owner}"${e.settled?` data-filter-settled`:``}><td>${e.code}</td><td>${e.title}</td><td>${e.state}</td></tr>`,f=[{code:`A1`,title:`Send the draft`,state:`open`,owner:`ada`},{code:`A2`,title:`Book the room`,state:`closed`,owner:`ben`,settled:!0},{code:`A3`,title:`Chase the quote`,state:`open`,owner:`ben`}],p=[{code:`R1`,title:`Supplier late`,state:`red`,owner:`ada`},{code:`R2`,title:`Rota agreed`,state:`green`,owner:`ben`}],m=(e,t)=>`<table class="stage-table" data-filter-group><caption>${e}: <span data-filter-shown></span></caption><tbody>${t.map(d).join(``)}</tbody><tfoot><tr><td colspan="3" data-filter-empty hidden>No row matches.</td></tr></tfoot></table>`,h={args:{bar:{id:`tables`,fields:[{key:`state`,label:`State`},{key:`owner`,label:`Owner`}],hideDone:{}}},render:({bar:e},t)=>o(`<section data-filter-scope>${a(e)}${m(`Actions`,f)}${m(`RAG`,p)}</section>`,t)},g=[`Items`,`Tables`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{}`,...u.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    bar: {
      id: 'tables',
      fields: [{
        key: 'state',
        label: 'State'
      }, {
        key: 'owner',
        label: 'Owner'
      }],
      hideDone: {}
    }
  },
  render: (/** @type {any} */{
    bar
  }, /** @type {any} */context) => show(\`<section data-filter-scope>\${renderFilterBar(bar)}\${table('Actions', actions)}\${table('RAG', rag)}</section>\`, context)
}`,...h.parameters?.docs?.source},description:{story:`Two tables share one bar: state:open narrows the actions and leaves the RAG whole; Hide done works without script.`,...h.parameters?.docs?.description}}}})))()}_();export{u as Items,h as Tables,g as __namedExportsOrder,l as default};