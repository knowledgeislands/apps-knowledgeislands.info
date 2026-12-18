import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{M as t,P as n,i as r,j as i,k as a,r as o}from"./iframe-C_IjAy1h.js";var s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{t(),a(),o(),s=[{key:`planned`,label:`Planned`,state:`ns`},{key:`running`,label:`Running`,state:`risk`,progress:50},{key:`failed`,label:`Failed`,state:`fail`,progress:0},{key:`passed`,label:`Passed`,state:`pass`,progress:100}],c=[{key:`east`,label:`East`},{key:`west`,label:`West`},{key:`north`,label:`North`}],l=[[`L-01`,`east`,`passed`,`Lamp lens clean`],[`L-02`,`east`,`passed`,`Lamp motor runs`],[`L-03`,`east`,`running`,`Fog signal tested`],[`L-04`,`west`,`failed`,`Beam turns at night`],[`L-05`,`west`,`running`,`Spare bulb fitted`],[`L-06`,`west`,`planned`,`Log book signed`],[`L-07`,`north`,`planned`,`Stairs rail checked`],[`L-08`,`north`,`planned`,`Roof sealed`],[`L-09`,`north`,`passed`,`Door latch oiled`]],u=l.map(([e,t,n])=>({id:e,group:t,status:n,documented:n===`passed`})),d=(e,t)=>({date:e,items:Object.fromEntries(t),documented:[]}),f=[d(`2026-11-27`,l.map(([e])=>[e,`planned`])),d(`2026-12-02`,l.map(([e],t)=>[e,t<2?`running`:`planned`])),d(`2026-12-04`,l.map(([e,,t],n)=>[e,n<5?t:`planned`])),d(`2026-12-06`,l.map(([e,,t])=>[e,t]))],p={title:`Organisms/Status Dashboard`,component:`stoa-status-dashboard`,args:{dashboard:{id:`lamps`,title:`Lamp checks`,groupLabel:`Room`,noun:{one:`check`,many:`checks`},statuses:s,groups:c,groupField:`room`,idAttr:`data-check-id`,completeStatus:`passed`,evidenceAttr:`data-evidence`,history:{snapshots:f},historyNote:`A snapshot is kept each time the checks are listed.`}},argTypes:{dashboard:{description:"The configuration `renderStatusDashboard` takes: the vocabulary, groups, field names and dated snapshots."}},parameters:{docs:{description:{component:"Headline boxes, a Current view (status donut and status by group) and an Over time view (trend and movement), drawn in plain SVG and HTML from the `[data-filter-item]` rows the Filter Bar lists. Type `status:failed` in the filter: the dashboard counts only the rows shown. The vocabulary lives only in the configuration; a status's `state` names its colour (`pass`, `risk`, `fail`, `ns`, or a site's own `--stoa-dash-<state>`)."}}},render:({dashboard:e},t)=>r(`<section data-filter-scope>${n({id:`lamp-filter`,fields:[{key:`status`,label:`Status`,values:s.map(({key:e,label:t})=>({value:e,label:t}))},{key:`room`,label:`Room`}],placeholder:`Filter checks: status:failed or any word`})}${i(e,{records:u})}<table class="stage-table"><thead><tr><th>Check</th><th>Room</th><th>Status</th><th>What</th></tr></thead><tbody>${l.map(([e,t,n,r])=>`<tr data-filter-item data-check-id="${e}" data-f-status="${n}" data-f-room="${t}"${n===`passed`?` data-evidence="1"`:``}><td>${e}</td><td>${t}</td><td>${n}</td><td>${r}</td></tr>`).join(``)}</tbody></table></section>`,t)},m={name:`Current and Over Time`},h={args:{dashboard:{id:`now`,title:`Lamp checks now`,groupLabel:`Room`,statuses:s,groups:c,groupField:`room`,idAttr:`data-check-id`,completeStatus:`passed`}},parameters:{docs:{description:{story:"Without `history` there is no Over time view and no tabs."}}}},g=[`CurrentAndOverTime`,`CurrentOnly`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: 'Current and Over Time'
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    dashboard: {
      id: 'now',
      title: 'Lamp checks now',
      groupLabel: 'Room',
      statuses,
      groups,
      groupField: 'room',
      idAttr: 'data-check-id',
      completeStatus: 'passed'
    }
  },
  parameters: {
    docs: {
      description: {
        story: 'Without \`history\` there is no Over time view and no tabs.'
      }
    }
  }
}`,...h.parameters?.docs?.source}}}})))()}_();export{m as CurrentAndOverTime,h as CurrentOnly,g as __namedExportsOrder,p as default};