import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{_t as t,i as n,o as r,r as i,yt as a}from"./iframe-BMVWh6d8.js";var o,s,c,l,u;function d(){return(d=e((()=>{t(),i(),o={title:`Atoms/Appearance Switch`,component:`stoa-appearance-switch`,args:{icons:!0,panel:!1},argTypes:{icons:{description:`Compact icons in place of the words.`},panel:{description:`The Solar panel beside the switch, when Solar is offered.`}},render:(e,t)=>n(a(r(t.globals),e),t)},s={},c={name:`Labelled with Solar Panel`,args:{icons:!1,panel:!0}},l={name:`Fixed by Theme`,args:{icons:!0,panel:!1},parameters:{docs:{description:{story:"A palette that declares one appearance (`appearances: ['dark']`) fixes it: the buttons are disabled, that appearance is marked, and the switch carries `data-appearance-fixed` set to it, as the page root does. `fixedAppearance(theme)` returns it."}}},render:(e,t)=>{let i=r(t.globals);return i.system.themes[0].appearances=[`dark`],i.offer={...i.offer,default:i.system.themes[0].id},n(a(i,e),t,i)}},u=[`Icons`,`LabelledWithSolarPanel`,`FixedByTheme`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: 'Labelled with Solar Panel',
  args: {
    icons: false,
    panel: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: 'Fixed by Theme',
  args: {
    icons: true,
    panel: false
  },
  parameters: {
    docs: {
      description: {
        story: "A palette that declares one appearance (\`appearances: ['dark']\`) fixes it: the buttons are disabled, that appearance is marked, and the switch carries \`data-appearance-fixed\` set to it, as the page root does. \`fixedAppearance(theme)\` returns it."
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