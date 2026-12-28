// Read all sheet rows via a <script> tag (JSONP): no CORS, and works with every deployed version of Code.gs.
export function readRows(url) {
  return new Promise((resolve, reject) => {
    const cb = "pool_cb_" + Date.now() + Math.floor(Math.random() * 1e6), el = document.createElement("script");
    const done = () => { clearTimeout(timer); delete window[cb]; el.remove(); };
    const timer = setTimeout(() => { done(); reject(new Error("sheet read timed out")); }, 15000);
    window[cb] = (rows) => { done(); resolve(rows); };
    el.onerror = () => { done(); reject(new Error("sheet read failed")); };
    el.src = `${url}${url.includes("?") ? "&" : "?"}callback=${cb}&_=${Date.now()}`;
    document.head.append(el);
  });
}
