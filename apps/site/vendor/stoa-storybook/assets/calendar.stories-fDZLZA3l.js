import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{Bt as t,Lt as n,Pt as r,at as i,ct as a,dt as o,ft as s,i as c,it as l,nt as u,r as d,rt as f,st as p}from"./iframe-DMTm-4h0.js";import{a as m,o as h}from"./frame-CmqEj1K-.js";function g(e){let t=typeof e.set==`function`?e.set():e.set,n=e.now??new Date;return{set:t,siteUrl:e.siteUrl,pagePath:e.pagePath??_,feedPath:e.feedPath??v,resolveSource:e.resolveSource??(()=>void 0),today:n.toISOString().slice(0,10),feeds:e.feeds,tagPill:e.tagPill}}var _,v;function y(){return(y=e((()=>{a(),s(),f(),l(),p(),_=e=>`/calendars/${e.id}/`,v=e=>e.uuid===void 0?`/calendars/${e.id}.ics`:o(e)})))()}var b,x,S,C,w;function T(){return(T=e((()=>{u(),y(),m(),n(),d(),b={title:`Organisms/Calendar`,component:`stoa-calendar`,args:{today:`2026-10-22`,set:r,feeds:!1},argTypes:{set:{description:`The calendar set: its calendars, entries, time zones and tags.`},feeds:{description:`Calendar feeds; toggle them only for these public sample dates.`}},parameters:{docs:{description:{story:`List, Months and Runway views; feeds start off.`}}},render:({today:e,set:t,feeds:n},r)=>c(i(g({set:t,siteUrl:`https://storybook.example`,producer:`Storybook`,feeds:n,resolveSource:h,now:new Date(`${e}T12:00:00Z`)})),r)},x={},S={args:{set:t},parameters:{docs:{description:{story:`A calendar arranged in series beside a plain one. Gantt draws the primary tree as an indented outline with a summary bracket over each series, folding and unfolding by its button; a weekly entry starts folded. List puts each date under its series. A linked row carries a link marker: open it to see what the item is also in, affects or is affected by, and follow a link to that row, even in the Meetings calendar.`}}}},C={args:{feeds:!0,set:{...r,calendars:r.calendars.map((e,t)=>t===0?{...e,uuid:`00000000-0000-4000-8000-000000000001`}:e)}},parameters:{docs:{description:{story:`Feeds on, with the first calendar fed under its uuid (ADR-STOA-063). It has no subscribe menu in the panel and no subscribe button on its Runway lane, and its address appears nowhere on the page; the other calendars keep theirs.`}}}},w=[`Views`,`Series`,`UnguessableFeeds`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    set: seriesCalendarSet
  },
  parameters: {
    docs: {
      description: {
        story: 'A calendar arranged in series beside a plain one. Gantt draws the primary tree as an indented outline with a summary bracket over each series, folding and unfolding by its button; a weekly entry starts folded. List puts each date under its series. A linked row carries a link marker: open it to see what the item is also in, affects or is affected by, and follow a link to that row, even in the Meetings calendar.'
      }
    }
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    feeds: true,
    set: {
      ...calendarSet,
      calendars: calendarSet.calendars.map((calendar, index) =>
      // A synthetic uuid, never a real feed's.
      index === 0 ? {
        ...calendar,
        uuid: '00000000-0000-4000-8000-000000000001'
      } : calendar)
    }
  },
  parameters: {
    docs: {
      description: {
        story: 'Feeds on, with the first calendar fed under its uuid (ADR-STOA-063). It has no subscribe menu in the panel and no subscribe button on its Runway lane, and its address appears nowhere on the page; the other calendars keep theirs.'
      }
    }
  }
}`,...C.parameters?.docs?.source}}}})))()}T();export{S as Series,C as UnguessableFeeds,x as Views,w as __namedExportsOrder,b as default};