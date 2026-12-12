import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{F as t,L as n,i as r,r as i}from"./iframe-DWHBmw7F.js";import{n as a,t as o}from"./diagrams-B66WkYxU.js";var s,c,l,u;function d(){return(d=e((()=>{t(),a(),i(),s={title:`Organisms/Diagram Viewer`,component:`stoa-diagram-viewer`,args:o.svg,argTypes:{id:{description:`A unique id in the document.`},label:{description:`The diagram's accessible name.`},captionHtml:{description:"Trusted caption markup; or `caption`, plain text."},image:{description:"Inline SVG as `svg`, or an image as `src`, `alt`, `width` and `height`."}},parameters:{docs:{description:{story:`Click the diagram or Explore. Zoom, pan, Fit and Reset; Escape closes.`}}},render:(e,t)=>r(n(e),t)},c={},l={args:{...o.svg,overlay:!0,overlayLabel:`Interactive`},argTypes:{overlay:{description:`Opt in to the expand icon and label over the inline diagram.`,control:`boolean`},overlayLabel:{description:`The overlay's label; "Interactive" by default.`}},parameters:{docs:{description:{story:'With `overlay: true` the inline diagram carries an expand icon and an "Interactive" label that open it. The overlay button replaces the Explore button, so the diagram has one button for the one action. Hover the diagram, or tab to it, to see it; where there is no hover it always shows.'}}}},u=[`InlineSvg`,`WithOverlay`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    ...diagrams.svg,
    overlay: true,
    overlayLabel: 'Interactive'
  },
  argTypes: {
    overlay: {
      description: 'Opt in to the expand icon and label over the inline diagram.',
      control: 'boolean'
    },
    overlayLabel: {
      description: 'The overlay\\'s label; "Interactive" by default.'
    }
  },
  parameters: {
    docs: {
      description: {
        story: 'With \`overlay: true\` the inline diagram carries an expand icon and an "Interactive" label that open it. The overlay button replaces the Explore button, so the diagram has one button for the one action. Hover the diagram, or tab to it, to see it; where there is no hover it always shows.'
      }
    }
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{c as InlineSvg,l as WithOverlay,u as __namedExportsOrder,s as default};