import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{_ as t,d as n,h as r,i,m as a,r as o,v as s}from"./iframe-BMVWh6d8.js";var c,l,u,d;function f(){return(f=e((()=>{r(),n(),o(),c={title:`Templates/Help Page and Site Map`,component:`stoa-site-map-filter`,args:{help:{family:{name:`Example`,home:{label:`Home`,url:`#`}}},map:{family:`Example`,helpUrl:`#help`,pages:[{title:`Overview`,url:`/`,description:`Where to start`},{title:`Guides`,url:`/guides/`,group:`Reading`,description:`How things are done`},{title:`Decisions`,url:`/decisions/`,group:`Reading`}],sites:[{name:`Docs`,url:`#`,icon:`book-open`,note:`docs.example`},{name:`Calendar`,url:`#`,icon:`calendar`,note:`calendar.example`}]},footer:{name:`© 2026 Example`,help:{help:`#help`,siteMap:`#sitemap`},thin:!0}},argTypes:{help:{description:"`renderHelpPage`'s family name and home; `sections` and `more` choose and add sections."},map:{description:"`renderSiteMap`'s pages and sister sites."},footer:{description:`The thin footer that links both.`}},parameters:{docs:{description:{component:"`renderHelpPage` and `renderSiteMap` from `stoa-site/help`: the generic Help page every site serves at /help/ and the Site Map at /sitemap/, with the thin footer linking both. A family passes its name; the Site Map takes the site's pages and sister sites."}}},render:(e,n)=>i(`${t(e.help)}${s(e.map)}${a(e.footer)}`,n)},l={name:`Help Site Map and Thin Footer`},u={args:{map:{family:`Example`,helpUrl:`#help`,filter:!0,pages:[{title:`Overview`,url:`/`,description:`Where to start`},{title:`Guides`,url:`/guides/`,group:`Reading`,description:`How things are done`},{title:`Guide: setting up`,url:`/guides/setup/`,group:`Reading`},{title:`Decisions`,url:`/decisions/`,group:`Reading`},{title:`Archive of decisions`,url:`/decisions/archive/`,group:`Reading`}],sites:[{name:`Docs`,url:`#`,icon:`book-open`,note:`docs.example`}]}},parameters:{docs:{description:{story:"With `filter: true` the Site Map has a filter above its pages. Words match titles and descriptions; a value starting with `/` matches addresses, with `*` for one part and `**` for any number, as in `/guides/*` or `/**/archive`. The query is kept in `?q=`."}}},render:(e,t)=>i(s(e.map),t)},d=[`HelpSiteMapAndThinFooter`,`SiteMapFilter`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: 'Help Site Map and Thin Footer'
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    map: {
      family: 'Example',
      helpUrl: '#help',
      filter: true,
      pages: [{
        title: 'Overview',
        url: '/',
        description: 'Where to start'
      }, {
        title: 'Guides',
        url: '/guides/',
        group: 'Reading',
        description: 'How things are done'
      }, {
        title: 'Guide: setting up',
        url: '/guides/setup/',
        group: 'Reading'
      }, {
        title: 'Decisions',
        url: '/decisions/',
        group: 'Reading'
      }, {
        title: 'Archive of decisions',
        url: '/decisions/archive/',
        group: 'Reading'
      }],
      sites: [{
        name: 'Docs',
        url: '#',
        icon: 'book-open',
        note: 'docs.example'
      }]
    }
  },
  parameters: {
    docs: {
      description: {
        story: 'With \`filter: true\` the Site Map has a filter above its pages. Words match titles and descriptions; a value starting with \`/\` matches addresses, with \`*\` for one part and \`**\` for any number, as in \`/guides/*\` or \`/**/archive\`. The query is kept in \`?q=\`.'
      }
    }
  },
  render: (args, context) => show(renderSiteMap(args.map), context)
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as HelpSiteMapAndThinFooter,u as SiteMapFilter,d as __namedExportsOrder,c as default};