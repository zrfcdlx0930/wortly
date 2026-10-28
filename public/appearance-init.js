// 在样式和应用加载前应用外观；不读写学习数据库。
;(function () {
  var choice = 'light'
  try {
    var saved = localStorage.getItem('wortly-appearance-v1')
    if (saved === 'light' || saved === 'dark' || saved === 'system')
      choice = saved
  } catch {
    /* 存储不可用时默认浅色，不覆盖任何已保存值。 */
  }
  var dark =
    choice === 'dark' ||
    (choice === 'system' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  var meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#292C2F' : '#ECE8DF')
})()
