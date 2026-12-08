import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,l as n,n as r,r as i,s as a,u as o}from"./iframe-CRs8A2W7.js";var s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{a(),i(),s=`<nav id="tray-menu-sample" data-side-menu-content aria-label="Contents" style="display: grid; align-content: start; gap: 4px; padding: 8px 12px">
  <a href="#overview">Overview</a><a href="#guide">Guide</a><a href="#reference">Reference</a></nav>`,c=`<div id="tray-panel-sample" data-side-menu-content role="region" aria-label="Outline" style="display: grid; align-content: start; gap: 4px; padding: 8px 16px">
  <a href="#what">What it is</a><a href="#how">How it works</a></div>`,l=`<nav id="side-menu-sample" data-side-menu-content aria-label="Side menu" style="display: grid; align-content: start; gap: 4px; padding: 0 12px 8px">
  ${o()}<a href="#overview">Overview</a><a href="#guide">Guide</a><a href="#reference">Reference</a></nav>`,u=`<div id="side-panel-sample" data-side-menu-content role="region" aria-label="Page panel" style="display: grid; align-content: start; gap: 4px; padding: 0 16px 8px">
  ${o({side:`end`,name:`page panel`})}<strong>On this page</strong><a href="#what">What it is</a><a href="#how">How it works</a></div>`,d={title:`Molecules/Side Menu`,component:`stoa-side-menu`,args:{"storage-key":`${r}side-menu`,shortcut:`Super+B`,"end-storage-key":`${r}side-panel`,"end-shortcut":`Super+Shift+B`,"shortcut-group":`On this page`},argTypes:{"storage-key":{description:`The localStorage key the side menu's choice is kept under.`},shortcut:{description:`The key that docks and folds the side menu; leave it empty for a site with no shortcut scheme.`},"end-storage-key":{description:`The localStorage key the end panel's choice is kept under.`},"end-shortcut":{description:`The key that docks and folds the end panel.`},"shortcut-group":{description:`The heading the shortcuts are listed under.`}},parameters:{layout:`fullscreen`,docs:{description:{story:`A side menu at the start and a page panel at the end. Wider than 768 px each pin, or Super+B and Super+Shift+B, folds its menu to a narrow blade at the page's edge, a labelled one here (36 px; 12 px without a label), and the page takes the width; the blade opens the menu as a drawer over the page, and Esc, a click outside or a link inside closes it. The pin in the drawer docks it again. On a site the pre-paint scripts set the reader's choices before the first paint; at 768 px and below the site's own layout holds.`}}},render:(e,r)=>t(`<div style="display: grid; grid-template-columns: var(--stoa-side-menu-width) minmax(0, 1fr) var(--stoa-side-menu-end-width); height: 360px">
  <aside style="background: var(--stoa-card)"><stoa-side-menu storage-key="${e[`storage-key`]}" shortcut="${e.shortcut}" shortcut-group="${e[`shortcut-group`]}">${n({controls:`side-menu-sample`,label:`Contents`})}${l}</stoa-side-menu></aside>
  <main style="padding: 16px">The article takes the width the menus give up, and the drawers open over it.</main>
  <aside style="background: var(--stoa-card)"><stoa-side-menu side="end" name="page panel" storage-key="${e[`end-storage-key`]}" shortcut="${e[`end-shortcut`]}" shortcut-group="${e[`shortcut-group`]}">${n({controls:`side-panel-sample`,side:`end`,name:`page panel`,label:`Outline`})}${u}</stoa-side-menu></aside>
</div>`,r)},f={name:`Both sides (pin and drawer, older)`},p={name:`Blade mode (tray, no pin)`,parameters:{docs:{description:{story:'The mode to use: `mode="blade"` on the element and `mode: \'blade\'` on the blade. Each side is a tray with one toggle and no pin. Open, the toggle is a header row over the menu, saying "Contents" at the start and "On this page" at the end; one click, or Enter, Space or the shortcut, collapses it to a labelled strip, "Contents" or "Outline" set sideways, and the page takes the width. `aria-expanded` is true while open. The choice is kept per reader. With `drawer` as well a tray never docks, and its blade opens the menu over the page, as a wide page needs.'}}},render:(e,r)=>t(`<div style="display: grid; grid-template-columns: var(--stoa-side-menu-width) minmax(0, 1fr) var(--stoa-side-menu-end-width); height: 360px">
  <aside style="background: var(--stoa-card)"><stoa-side-menu mode="blade" name="contents" storage-key="${e[`storage-key`]}-tray" shortcut="${e.shortcut}" shortcut-group="${e[`shortcut-group`]}">${n({controls:`tray-menu-sample`,name:`contents`,label:`Contents`,mode:`blade`})}${s}</stoa-side-menu></aside>
  <main style="padding: 16px">The article takes the width the trays give up.</main>
  <aside style="background: var(--stoa-card)"><stoa-side-menu mode="blade" side="end" name="outline" storage-key="${e[`end-storage-key`]}-tray" shortcut="${e[`end-shortcut`]}" shortcut-group="${e[`shortcut-group`]}">${n({controls:`tray-panel-sample`,side:`end`,name:`outline`,label:`Outline`,openLabel:`On this page`,mode:`blade`})}${c}</stoa-side-menu></aside>
</div>`,r)},m=[`BothSides`,`BladeMode`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  name: 'Both sides (pin and drawer, older)'
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  name: 'Blade mode (tray, no pin)',
  parameters: {
    docs: {
      description: {
        story: 'The mode to use: \`mode="blade"\` on the element and \`mode: \\'blade\\'\` on the blade. Each side is a tray with one toggle and no pin. Open, the toggle is a header row over the menu, saying "Contents" at the start and "On this page" at the end; one click, or Enter, Space or the shortcut, collapses it to a labelled strip, "Contents" or "Outline" set sideways, and the page takes the width. \`aria-expanded\` is true while open. The choice is kept per reader. With \`drawer\` as well a tray never docks, and its blade opens the menu over the page, as a wide page needs.'
      }
    }
  },
  render: (args, context) => show(\`<div style="display: grid; grid-template-columns: var(--stoa-side-menu-width) minmax(0, 1fr) var(--stoa-side-menu-end-width); height: 360px">
  <aside style="background: var(--stoa-card)"><stoa-side-menu mode="blade" name="contents" storage-key="\${args['storage-key']}-tray" shortcut="\${args.shortcut}" shortcut-group="\${args['shortcut-group']}">\${renderSideMenuBlade({
    controls: 'tray-menu-sample',
    name: 'contents',
    label: 'Contents',
    mode: 'blade'
  })}\${trayMenu}</stoa-side-menu></aside>
  <main style="padding: 16px">The article takes the width the trays give up.</main>
  <aside style="background: var(--stoa-card)"><stoa-side-menu mode="blade" side="end" name="outline" storage-key="\${args['end-storage-key']}-tray" shortcut="\${args['end-shortcut']}" shortcut-group="\${args['shortcut-group']}">\${renderSideMenuBlade({
    controls: 'tray-panel-sample',
    side: 'end',
    name: 'outline',
    label: 'Outline',
    openLabel: 'On this page',
    mode: 'blade'
  })}\${trayPanel}</stoa-side-menu></aside>
</div>\`, context)
}`,...p.parameters?.docs?.source}}}})))()}h();export{p as BladeMode,f as BothSides,m as __namedExportsOrder,d as default};