// 在样式和应用加载前应用外观；不读写学习数据库。
;(function () {
  var choice = 'system'
  try {
    var saved = localStorage.getItem('wortly-appearance-v1')
    if (saved === 'light' || saved === 'dark') choice = saved
  } catch {
    /* 存储不可用时仍可跟随系统。 */
  }
  var dark =
    choice === 'dark' ||
    (choice === 'system' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  var meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#141a17' : '#f7f9f5')
})()
