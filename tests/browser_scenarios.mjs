// Pages for tests/browser_check.mjs. Paths are relative to the site's prefix.
export const PREFIX = '/mapsheet-site/';

export const PAGES = [
  { path: '' },
  { path: 'free-geopdf-maps-by-state.html', async run({ evaluate, expect }) {
      expect((await evaluate('document.querySelectorAll("section.state").length')) === 52, 'all 50 states, DC and Puerto Rico are listed');
      expect(await evaluate('!document.querySelector(".state-find").hidden'), 'the find box shows when JavaScript runs');
      const type = (q) => evaluate(`(() => { const i = document.getElementById('state-filter'); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('section.state')].filter(s => !s.hidden).map(s => s.id); })()`);
      const wyoming = await type('Wyoming');
      expect(wyoming.length === 1 && wyoming[0] === 'wyoming', 'typing Wyoming shows only Wyoming: ' + wyoming);
      const idaho = await type('Idaho');
      expect(idaho.includes('idaho') && idaho.includes('montana'), 'Idaho also finds Montana, where Idaho Panhandle National Forests reach: ' + idaho);
      const boise = await type('boise');
      expect(boise.includes('idaho'), 'typing a forest name finds its state: ' + boise);
      const none = await type('zzzz');
      expect(none.length === 0 && /No state/.test(await evaluate('document.getElementById("state-count").textContent')), 'no match says so');
      expect((await type('')).length === 52, 'clearing the box shows every state again');
      expect((await evaluate('document.querySelectorAll("#colorado a").length')) > 5, 'Colorado has its forests, BLM and CPW links');
    } },
  { path: 'free-geopdf-maps-by-state.html', width: 390 },
  { path: 'forest-service-mvum-on-your-phone.html' },
  { path: 'fr/' },
];
