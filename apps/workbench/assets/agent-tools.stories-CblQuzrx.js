import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{E as t,O as n,i as r,r as i}from"./iframe-C_IjAy1h.js";var a,o,s,c,l;function u(){return(u=e((()=>{t(),i(),a={title:`Molecules/Agent Tools`,component:`stoa-agent-tools`,args:{card:{id:`example`,name:`Example Hub`,url:`https://hub.example/`,summary:`A fictional hub for the lamp room and its guides.`}},argTypes:{card:{description:"The configuration `renderAgentTools` takes."}},parameters:{docs:{description:{component:'The Agent tools card: a header button that opens a dialog with prompts to copy, "Explore this site" and "Explore this page", and the same element registers read-only WebMCP tools on a browser that has the registry. The page tools read the open page; `dataBase` adds the site-wide tools that read `agents/pages.json` and the search index; a site adds its own through the element\'s `extraTools`. The build helpers `pageTexts`, `pagesJson` and `llmsFull` write the data files.'}}},render:({card:e},t)=>r(`<main><h1>Lamp room guides</h1><p>Where the keeper's guides are kept, with <a href="https://hub.example/guides/setup/">setting up the lamp</a>.</p><div style="display:flex;justify-content:flex-end">${n(e)}</div></main>`,t)},o={},s={name:`With Site Prompt and Site Wide Tools`,args:{card:{id:`own`,name:`Example Hub`,url:`https://hub.example/`,summary:`A fictional hub for the lamp room and its guides.`,sitePrompt:`Start at the home page, then read the guide index before answering. Cite the page you used.`,accessNote:`Use the keeper-approved assistant, signed in to the hub.`,toolPrefix:`hub`,dataBase:`/`}},parameters:{docs:{description:{story:"`sitePrompt` replaces the generated site prompt and is left as authored; `accessNote` is the site's own sentence on who may use the prompts; `toolPrefix` names the tools `hub_…`; `dataBase` adds `hub_search_site` and `hub_get_page_text`, which read the build's data files (absent in this Storybook, so they answer with an error)."}}}},c={args:{card:{id:`icon`,name:`Example Hub`,url:`https://hub.example/`,summary:`A fictional hub for the lamp room and its guides.`,icon:`gear`}},parameters:{docs:{description:{story:"`icon` replaces the button's wrench: a Stoa icon name, as here, or trusted SVG markup starting with `<`, which is used as given."}}}},l=[`Card`,`WithSitePromptAndSiteWideTools`,`WithOwnIcon`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: 'With Site Prompt and Site Wide Tools',
  args: {
    card: {
      id: 'own',
      name: 'Example Hub',
      url: 'https://hub.example/',
      summary: 'A fictional hub for the lamp room and its guides.',
      sitePrompt: 'Start at the home page, then read the guide index before answering. Cite the page you used.',
      accessNote: 'Use the keeper-approved assistant, signed in to the hub.',
      toolPrefix: 'hub',
      dataBase: '/'
    }
  },
  parameters: {
    docs: {
      description: {
        story: "\`sitePrompt\` replaces the generated site prompt and is left as authored; \`accessNote\` is the site's own sentence on who may use the prompts; \`toolPrefix\` names the tools \`hub_…\`; \`dataBase\` adds \`hub_search_site\` and \`hub_get_page_text\`, which read the build's data files (absent in this Storybook, so they answer with an error)."
      }
    }
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    card: {
      id: 'icon',
      name: 'Example Hub',
      url: 'https://hub.example/',
      summary: 'A fictional hub for the lamp room and its guides.',
      icon: 'gear'
    }
  },
  parameters: {
    docs: {
      description: {
        story: "\`icon\` replaces the button's wrench: a Stoa icon name, as here, or trusted SVG markup starting with \`<\`, which is used as given."
      }
    }
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{o as Card,c as WithOwnIcon,s as WithSitePromptAndSiteWideTools,l as __namedExportsOrder,a as default};