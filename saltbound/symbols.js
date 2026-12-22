const paths={
 expedition:'M12 2L22 12 12 22 2 12ZM12 6L15 14 12 12 9 14ZM12 12V18',
 home:'M21 12H3m7-7-7 7 7 7',
 back:'M15 4 7 12l8 8',
 next:'M8 4l8 8-8 8',
 down:'M4 8l8 8 8-8',
 close:'M5 5l14 14M5 19 19 5',
 play:'M6 3v18l15-9z',
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 menu:'M3 6h18M3 12h18M3 18h18',
 help:'M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0Z',
 helm:'M12 2v20M2 12h20M5 5l14 14M5 19 19 5M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 chart:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16M6 9h.01M12 13h.01M18 8h.01',
 compass:'M21 12A9 9 0 1 1 3 12a9 9 0 0 1 18 0M16.5 7.5l-2.7 6.3-6.3 2.7 2.7-6.3zM10.2 10.2l3.6 3.6M12 1v2m0 18v2M1 12h2m18 0h2',
 ship:'M12 2v15M9 5Q7 11 3 14h6zM15 4q5 5 5 10h-5zM2 17h20l-4 4H6z',
 book:'M12 6C9 3 5 3 2 4v15q6-1 10 2 4-3 10-2V4c-3-1-7-1-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
 deck:'M8 5h12v16H8zM5 18l-3-15 12-2m0 9 2 3-2 3-2-3z',
 gold:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6l4 6-4 6-4-6Z',
 hp:'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',
 fight:'M3 3l4 1 12 13-2 2L4 7zM14 20l6-6m-2 4 4 4M15 8l3-4 4-1-1 4-4 4M9 14l-7 8m2-8 6 6',
 elite:'M6 16c-6-1-5-13 6-13s12 12 6 13v5H6zM6 10l4 2-3 1zM18 10l-4 2 3 1zM10 18v3m4-3v3',
 boss:'M3 6l5 5 4-8 4 8 5-5-3 12H6zM6 21h12M12 12v2',
 event:'M12 1 22 12 12 23 2 12zM9.5 9c0-4 6-4 5 0-.3 2-2.5 2-2.5 4M12 16h.1',
 port:'M12 9v13M7 10h10M2 14q1 5 10 8 9-3 10-8m-20 0 4 1m16-1-4 1M15 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 chest:'M2 10h20v10H2zM2 10V8q0-4 5-4h10q5 0 5 4v2M10 10v4h4v-4m-8 0v10m12-10v10',
 haven:'M8 7l4-5 4 5zM9 7 7 21h10L15 7M8 11h8M2 6l4 1m12 0 4-1M8 17l8-3',
 block:'M3 6l9-4 9 4q0 12-9 16Q3 18 3 6Z',
 en:'M14 1 4 14h7l-1 9 10-14h-7z',
 wave:'M2 13q3 3 5 0t5 0 5 0 5 0M2 18q3 3 5 0t5 0 5 0 5 0M3 8q5 1 8-4t7 3q-5-3-6 3',
 tox:'M8 3h8m-6 0v6L4 19l1 2h14l1-2-6-10V3M8 13h8',
 check:'M3 12l6 6L21 5',
 plus:'M12 3v18M3 12h18',
 gear:'M3 8h11m4 0h3M3 16h3m5 0h10M18 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 16a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 medal:'M8 14 5 22l6-2 1-3 1 3 6 2-3-8M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M12 5l2 4-2 3-2-3z',
 sun:'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0'
}
export function icon(k){return `<svg class="ico ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
export const rose=`<svg class="rose" viewBox="0 0 240 240" aria-hidden="true" fill="none" stroke="currentColor">
 <circle cx="120" cy="120" r="91"/><circle cx="120" cy="120" r="98"/><circle cx="120" cy="120" r="84"/>
 ${Array.from({length:72},(_,i)=>`<path d="M120 22v${i%3?4:11}" transform="rotate(${i*5} 120 120)"/>`).join('')}
 ${Array.from({length:16},(_,i)=>`<g transform="rotate(${i*22.5} 120 120)"><path d="M120 ${i%2?60:i%4?36:4} 130 105 120 120 110 105Z"/><path d="M120 ${i%2?60:i%4?36:4} 130 105 120 120Z" fill="currentColor"/></g>`).join('')}</svg>
`
