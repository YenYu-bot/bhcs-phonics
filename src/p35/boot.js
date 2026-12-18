/* ========== 開始 ========== */
const HAS=n=>!!LBY[n],ACT0=n=>LBY[n].acts[0];
const hashN=()=>{const m=(location.hash||'').match(/n=(\d+)/);return m?+m[1]:0};
addEventListener('hashchange',()=>{const n=hashN();if(n&&n!==S.n&&HAS(n)){S.n=n;S.a=ACT0(n);render()}});
const boot=d=>{if(d&&d.n&&LBY[d.n])S.n=d.n;if(HAS(hashN()))S.n=hashN();if(d&&d.scope)S.scope=d.scope;S.a=(d&&d.a)||LBY[S.n].acts[0];render()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
