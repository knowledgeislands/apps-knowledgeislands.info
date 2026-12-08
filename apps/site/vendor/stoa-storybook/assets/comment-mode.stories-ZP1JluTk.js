import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{B as t,R as n,i as r,n as i,r as a}from"./iframe-CmzRmwTp.js";var o,s,c,l,u;function d(){return(d=e((()=>{n(),a(),o=`<main id="comment-sample" style="max-width: 40rem; margin: 1rem 0">
<h2 id="route">The route in</h2>
<p>Start with the landing page, then the programme overview. Read only as far as the question needs: the map first, then the page that answers it.</p>
<h2 id="sources">Sources</h2>
<p>Each page cites the documents it draws on. A document that changes is read again, and the page follows it the next time the site is built.</p>
</main>`,s={title:`Organisms/Comment Mode`,component:`stoa-comment-mode`,args:{config:{id:`comments`,storageKey:`${i}comments`,scope:`#comment-sample`,site:`The sample site`,recipient:``,toggleShortcut:`Super+Shift+M`,commentShortcut:`Super+Shift+Enter`,prompt:`Help me understand this site: start at the landing page, then read the overview.`}},argTypes:{config:{description:"The config: `id`, `storageKey`, `scope` (a selector), `site`, `origin`, `recipient` (none when empty), `toggleShortcut`, `commentShortcut`, `prompt` and `words`."}},parameters:{docs:{description:{story:`Press the speech-bubble button, select text in the sample page and choose Comment. The comments stay in this browser; the panel has icon buttons Copy comments, Send by email, Copy prompt with my comments and Delete all work, and each comment has its own Delete button. The prompt feeds only the sparkle button in the panel.`}}},render:({config:e},n)=>r(`<div style="display: flex; gap: 0.5rem; align-items: center">${t(e)}</div>${o}`,n)},c={},l={args:{config:{id:`comments-plain`,storageKey:`${i}comments-plain`,scope:`#comment-sample`,site:`The sample site`}}},u=[`Default`,`WithoutPrompt`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source},description:{story:`The top bar button, the panel with its action icons and the page to comment on.`,...c.parameters?.docs?.description}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    config: {
      id: 'comments-plain',
      storageKey: \`\${STAGE_PREFIX}comments-plain\`,
      scope: '#comment-sample',
      site: 'The sample site'
    }
  }
}`,...l.parameters?.docs?.source},description:{story:`Without a prompt only the comment button is drawn, and the email has no recipient for the reader to fill in.`,...l.parameters?.docs?.description}}}})))()}d();export{c as Default,l as WithoutPrompt,u as __namedExportsOrder,s as default};