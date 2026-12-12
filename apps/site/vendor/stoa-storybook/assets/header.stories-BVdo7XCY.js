import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,o as n,r}from"./iframe-DMTm-4h0.js";import{a as i,i as a,r as o}from"./frame-CmqEj1K-.js";var s,c,l,u,d;function f(){return(f=e((()=>{i(),r(),s={title:`Organisms/Header`,component:`stoa-header`,args:a,argTypes:{brand:{description:`The site's name, logo and home link.`},nav:{description:`Links, groups of links and separators.`},currentUrl:{description:`The page the Header marks as current.`},collapseAt:{description:`The Header's own width at which the navigation folds behind the burger.`},identity:{description:`The signed-in person, asked of Access; off here, where there is no Access.`}},parameters:{layout:`fullscreen`,docs:{description:{story:`The top bar contract: search, tools, colour theme and appearance in one order, each a round control with one edge and hover shade; the tools dialog shows the shared modal frame. Pick Phone or Tablet in the viewport menu for the burger and the compact search. Brand, navigation and slots are the site's.`}}},render:(e,r)=>t(o(e,n(r.globals)),r)},c={},l={args:{layout:{panel:`beneath`,burger:`icon`,bands:[{below:600,tokens:{"--stoa-header-gap":`0.5rem`}}]}},parameters:{docs:{description:{story:`layout: panel beneath, icon burger, a tighter band below 600 pixels. Pick Phone in the viewport menu and open the burger.`}}}},u={args:{layout:{groups:`inline`,groupNames:`assistive`}},parameters:{docs:{description:{story:`layout: each group open in the row instead of behind its button.`}}}},d=[`TopBar`,`LayoutBeneathPanel`,`LayoutInlineGroups`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    layout: {
      panel: 'beneath',
      burger: 'icon',
      bands: [{
        below: 600,
        tokens: {
          '--stoa-header-gap': '0.5rem'
        }
      }]
    }
  },
  parameters: {
    docs: {
      description: {
        story: 'layout: panel beneath, icon burger, a tighter band below 600 pixels. Pick Phone in the viewport menu and open the burger.'
      }
    }
  }
}`,...l.parameters?.docs?.source},description:{story:"The layout extension point: the panel opens beneath the row over the page, the burger is an icon and the\nlinks tighten in a band before they fold. A site sets these through `layout` and `--stoa-header-*` tokens, and\nnever edits the vendored Header.",...l.parameters?.docs?.description}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    layout: {
      groups: 'inline',
      groupNames: 'assistive'
    }
  },
  parameters: {
    docs: {
      description: {
        story: 'layout: each group open in the row instead of behind its button.'
      }
    }
  }
}`,...u.parameters?.docs?.source},description:{story:`Groups shown inline from the collapse width, their names kept for assistive technology.`,...u.parameters?.docs?.description}}}})))()}f();export{l as LayoutBeneathPanel,u as LayoutInlineGroups,c as TopBar,d as __namedExportsOrder,s as default};