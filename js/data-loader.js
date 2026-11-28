// ============================================================
// data-loader.js - loads data files on demand
// Every data file (data/**/*.js) registers itself in window.QS_DATA.
// They are loaded with <script> tags, so the site works when
// index.html is opened by double-click: no Live Server, no fetch().
// ============================================================

window.QS_DATA = window.QS_DATA || {};
const _qsPending = {};

function loadData(path) {
  if (QS_DATA[path]) return Promise.resolve(QS_DATA[path]);
  if (_qsPending[path]) return _qsPending[path];
  _qsPending[path] = new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = path;
    tag.onload  = () => QS_DATA[path] ? resolve(QS_DATA[path]) : reject(new Error('Unexpected content in ' + path));
    tag.onerror = () => reject(new Error('Could not load ' + path));
    document.head.appendChild(tag);
  }).finally(() => { delete _qsPending[path]; });
  return _qsPending[path];
}
