import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{J as t,K as n,i as r,r as i}from"./iframe-BMVWh6d8.js";import{n as a,t as o}from"./plan-items-6cwY9gV9.js";var s,c,l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),o(),i(),s={...a,items:a.items.map(e=>e.id===`PA.W2`?{...e,start:`2027-08`,predecessors:[...e.predecessors??[],{to:`PA.W9`,source:`sheet`}]}:e)},c={title:`Organisms/Plan Gantt`,component:`stoa-plan-gantt`,args:{today:`2027-07-01`,outline:2,maxLinks:3,set:a},argTypes:{set:{description:`The item set (ADR-STOA-062).`},outline:{control:{type:`number`,min:1,max:4},description:`The level the tree opens to.`},maxLinks:{control:{type:`number`,min:1,max:6},description:`The most links an item may carry.`}},parameters:{docs:{description:{story:`Click a row to trace its links; Escape clears. Arrow keys move and open rows; Enter opens or closes one. Zoom, the depth buttons and the critical path are in the toolbar.`}}},render:({today:e,outline:n,maxLinks:i,set:a},o)=>r(t(a,{today:e,outline:n,maxLinks:i}),o)},l={},u={name:`Open to Every Level`,args:{outline:4}},d={args:{set:s}},f={args:{chosen:`pa-analysis`,trace:`chain`,outline:4},parameters:{docs:{description:{story:`Full chain follows every link to the start and the end; Direct goes one step each way. T traces the row in focus, Shift+T its full chain. A row inherits its summary rows' links, shown as coming through them.`}}}},p={parameters:{docs:{description:{story:`A choice for each facet the vocabulary names. The rows whose facet holds the value show, with the rows above them; a trace lists a row the filter hides and draws no link to it. This story opens with Strand set to Access strand, as a browser restores a choice.`}}},render:({today:e,outline:n,maxLinks:i,set:a},o)=>r(t(a,{today:e,outline:n,maxLinks:i}).replace(`<option value="strand-access">`,`<option value="strand-access" selected>`),o)},m={name:`Jump to Today`,args:{zoom:`week`,today:`2028-06-15`},parameters:{docs:{description:{story:`Where today lies beyond the part of the timeline in view, a marker at that edge points to it; a click scrolls the timeline to it. Before or after the timeline, the marker says so.`}}}},h={args:{"storage-key":`stage-plan-gantt`},parameters:{docs:{description:{story:"Drag the divider at the head of the tree, or focus it and use the arrow keys (Shift for larger steps), Home and End; a double-click puts the width back. With a `storage-key` the width is kept in this browser."}}}},g={parameters:{docs:{story:{inline:!1,height:`640px`},description:{story:`Full view lifts the chart over the page to fill the window; Full screen asks the browser for the whole screen, for sharing in a call, and falls back to Full view where the browser refuses. Either shows an exit control at the top, and Esc leaves. This story opens in Full view.`}}},render:({today:e,outline:n,maxLinks:i,set:a},o)=>{let s=r(t(a,{today:e,outline:n,maxLinks:i}),o);return setTimeout(()=>s.querySelector(`stoa-plan-gantt`)?.enterFull(`view`)),s}},_={args:{chosen:`PA.W2`,critical:!0},parameters:{docs:{story:{inline:!1,height:`560px`},description:{story:"Print, or the browser's own print, lays the chart out at the page's width, whatever the zoom or the tree's width, draws its links there, and prints the rows shown on landscape pages of their own, without the toolbar or the detail panel. `--plan-print-width`, 960px by default, suits A4 and Letter; set it on the chart for other paper. This story shows the layout the chart takes just before printing; press Print to see the pages."}}},render:({today:e,outline:n,maxLinks:i,set:a},o)=>{let s=r(t(a,{today:e,outline:n,maxLinks:i}),o);return setTimeout(()=>s.ownerDocument.defaultView?.dispatchEvent(new Event(`beforeprint`))),s}},v={name:`Detail Panel`,args:{chosen:`PA.W2`},parameters:{docs:{story:{inline:!1,height:`560px`},description:{story:"The chart takes the whole width. Choosing a row opens its details as an overlay near the right edge; the close button or Esc shuts it, and focus goes back to the row. Pin docks the panel on the right, as the chart narrows beside it, and Unpin puts it back; the choice is kept under `storage-key` (`<key>.pin`), and the `pinned` attribute sets where none is stored. Under 900px the panel stays an overlay and Pin is not shown. This story is chosen on PA.W2; tick the `pinned` control to see it docked."}}}},y={args:{chosen:`PA.W2`,critical:!0},parameters:{docs:{description:{story:"The trace and the critical path read `--stoa-plan-pred`, `--stoa-plan-succ` and `--stoa-plan-critical`, theme tokens in `styles/tokens.css`. This story sets them on a wrapper around the chart, as a theme or a site would on `:root`."}}},render:({today:e,outline:n,maxLinks:i,set:a},o)=>r(`<div style="--stoa-plan-pred: var(--stoa-cal-1-text); --stoa-plan-succ: var(--stoa-cal-4-text); --stoa-plan-critical: var(--stoa-cal-3-text)">${t(a,{today:e,outline:n,maxLinks:i})}</div>`,o)},b=[`Outline`,`OpenToEveryLevel`,`WithPlanChecks`,`FullChain`,`Filtered`,`JumpToToday`,`ResizableTree`,`FullView`,`Print`,`DetailPanel`,`TraceColours`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  name: 'Open to Every Level',
  args: {
    outline: 4
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    set: withProblems
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    chosen: 'pa-analysis',
    trace: 'chain',
    outline: 4
  },
  parameters: {
    docs: {
      description: {
        story: "Full chain follows every link to the start and the end; Direct goes one step each way. T traces the row in focus, Shift+T its full chain. A row inherits its summary rows' links, shown as coming through them."
      }
    }
  }
}`,...f.parameters?.docs?.source},description:{story:`A row traced along the full chain: every link back to the start and on to the end, each row with its steps.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'A choice for each facet the vocabulary names. The rows whose facet holds the value show, with the rows above them; a trace lists a row the filter hides and draws no link to it. This story opens with Strand set to Access strand, as a browser restores a choice.'
      }
    }
  },
  render: (/** @type {any} */{
    today,
    outline,
    maxLinks,
    set
  }, /** @type {any} */context) => show(renderPlanGantt(set, {
    today,
    outline,
    maxLinks
  }).replace('<option value="strand-access">', '<option value="strand-access" selected>'), context)
}`,...p.parameters?.docs?.source},description:{story:`Filtered by a facet: the rows that match show with the rows above them, opened.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: 'Jump to Today',
  args: {
    zoom: 'week',
    today: '2028-06-15'
  },
  parameters: {
    docs: {
      description: {
        story: 'Where today lies beyond the part of the timeline in view, a marker at that edge points to it; a click scrolls the timeline to it. Before or after the timeline, the marker says so.'
      }
    }
  }
}`,...m.parameters?.docs?.source},description:{story:`Today out of view: a marker at the edge of the timeline points to it, and a click scrolls there.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    'storage-key': 'stage-plan-gantt'
  },
  parameters: {
    docs: {
      description: {
        story: 'Drag the divider at the head of the tree, or focus it and use the arrow keys (Shift for larger steps), Home and End; a double-click puts the width back. With a \`storage-key\` the width is kept in this browser.'
      }
    }
  }
}`,...h.parameters?.docs?.source},description:{story:`The divider between the tree and the timeline, its width kept under the stage's own storage key.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      // In its own frame on the docs page, so filling the window fills only that frame.
      story: {
        inline: false,
        height: '640px'
      },
      description: {
        story: 'Full view lifts the chart over the page to fill the window; Full screen asks the browser for the whole screen, for sharing in a call, and falls back to Full view where the browser refuses. Either shows an exit control at the top, and Esc leaves. This story opens in Full view.'
      }
    }
  },
  render: (/** @type {any} */{
    today,
    outline,
    maxLinks,
    set
  }, /** @type {any} */context) => {
    const node = show(renderPlanGantt(set, {
      today,
      outline,
      maxLinks
    }), context);
    setTimeout(() => /** @type {any} */node.querySelector('stoa-plan-gantt')?.enterFull('view'));
    return node;
  }
}`,...g.parameters?.docs?.source},description:{story:`Full view: the chart fills the window over the page, with its exit control; Esc or the control leaves.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    chosen: 'PA.W2',
    critical: true
  },
  parameters: {
    docs: {
      // In its own frame, so laying the chart out for print touches only that frame.
      story: {
        inline: false,
        height: '560px'
      },
      description: {
        story: "Print, or the browser's own print, lays the chart out at the page's width, whatever the zoom or the tree's width, draws its links there, and prints the rows shown on landscape pages of their own, without the toolbar or the detail panel. \`--plan-print-width\`, 960px by default, suits A4 and Letter; set it on the chart for other paper. This story shows the layout the chart takes just before printing; press Print to see the pages."
      }
    }
  },
  render: (/** @type {any} */{
    today,
    outline,
    maxLinks,
    set
  }, /** @type {any} */context) => {
    const node = show(renderPlanGantt(set, {
      today,
      outline,
      maxLinks
    }), context);
    setTimeout(() => node.ownerDocument.defaultView?.dispatchEvent(new Event('beforeprint')));
    return node;
  }
}`,..._.parameters?.docs?.source},description:{story:`The chart as it prints: the rows shown, at the page's width, on landscape pages.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: 'Detail Panel',
  args: {
    chosen: 'PA.W2'
  },
  parameters: {
    docs: {
      story: {
        inline: false,
        height: '560px'
      },
      description: {
        story: 'The chart takes the whole width. Choosing a row opens its details as an overlay near the right edge; the close button or Esc shuts it, and focus goes back to the row. Pin docks the panel on the right, as the chart narrows beside it, and Unpin puts it back; the choice is kept under \`storage-key\` (\`<key>.pin\`), and the \`pinned\` attribute sets where none is stored. Under 900px the panel stays an overlay and Pin is not shown. This story is chosen on PA.W2; tick the \`pinned\` control to see it docked.'
      }
    }
  }
}`,...v.parameters?.docs?.source},description:{story:`The details panel is closed until a row is chosen; pinned, it docks on the right and the chart narrows.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    chosen: 'PA.W2',
    critical: true
  },
  parameters: {
    docs: {
      description: {
        story: 'The trace and the critical path read \`--stoa-plan-pred\`, \`--stoa-plan-succ\` and \`--stoa-plan-critical\`, theme tokens in \`styles/tokens.css\`. This story sets them on a wrapper around the chart, as a theme or a site would on \`:root\`.'
      }
    }
  },
  render: (/** @type {any} */{
    today,
    outline,
    maxLinks,
    set
  }, /** @type {any} */context) => show(\`<div style="--stoa-plan-pred: var(--stoa-cal-1-text); --stoa-plan-succ: var(--stoa-cal-4-text); --stoa-plan-critical: var(--stoa-cal-3-text)">\${renderPlanGantt(set, {
    today,
    outline,
    maxLinks
  })}</div>\`, context)
}`,...y.parameters?.docs?.source},description:{story:`The trace and the critical path take their colours from three theme tokens, set here around the chart.`,...y.parameters?.docs?.description}}}})))()}x();export{v as DetailPanel,p as Filtered,f as FullChain,g as FullView,m as JumpToToday,u as OpenToEveryLevel,l as Outline,_ as Print,h as ResizableTree,y as TraceColours,d as WithPlanChecks,b as __namedExportsOrder,c as default};