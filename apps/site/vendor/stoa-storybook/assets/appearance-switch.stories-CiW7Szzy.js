import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{_t as t,ht as n,i as r,o as i,r as a}from"./iframe-DMTm-4h0.js";var o,s,c,l,u;function d(){return(d=e((()=>{n(),a(),o={title:`Atoms/Appearance Switch`,component:`stoa-appearance-switch`,args:{icons:!0,panel:!1},argTypes:{icons:{description:`Compact icons in place of the words.`},panel:{description:`The Solar panel beside the switch, when Solar is offered.`}},render:(e,n)=>r(t(i(n.globals),e),n)},s={},c={args:{icons:!1,panel:!0}},l={args:{icons:!0,panel:!1},parameters:{docs:{description:{story:"A colour theme that declares one appearance (`appearances: ['dark']`) fixes it: the buttons are disabled, that appearance is marked, and the switch carries `data-appearance-fixed` set to it, as the page root does. `fixedAppearance(theme)` returns it."}}},render:(e,n)=>{let a=i(n.globals);return a.system.themes[0].appearances=[`dark`],a.offer={...a.offer,default:a.system.themes[0].id},r(t(a,e),n,a)}},u=[`Icons`,`LabelledWithSolarPanel`,`FixedByTheme`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    icons: false,
    panel: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    icons: true,
    panel: false
  },
  parameters: {
    docs: {
      description: {
        story: "A colour theme that declares one appearance (\`appearances: ['dark']\`) fixes it: the buttons are disabled, that appearance is marked, and the switch carries \`data-appearance-fixed\` set to it, as the page root does. \`fixedAppearance(theme)\` returns it."
      }
    }
  },
  render: (args, context) => {
    const theme = themeFor(context.globals);
    theme.system.themes[0].appearances = ['dark'];
    theme.offer = {
      ...theme.offer,
      default: theme.system.themes[0].id
    };
    return show(renderAppearanceSwitch(theme, args), context, theme);
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as FixedByTheme,s as Icons,c as LabelledWithSolarPanel,u as __namedExportsOrder,o as default};