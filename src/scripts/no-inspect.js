// Turns off the right-click menu and the keyboard shortcuts for the developer tools and the page source.
// It only discourages: the browser's own menu still opens the tools, and no website can block that.
// Only on the published site, so the tools still work in `npm run dev`.
if (import.meta.env.PROD) {
  addEventListener('contextmenu', (event) => event.preventDefault());

  addEventListener('keydown', (event) => {
    const { code, ctrlKey, metaKey, shiftKey, altKey } = event;
    const tools = ['KeyI', 'KeyJ', 'KeyC', 'KeyK'].includes(code);
    const windows = ctrlKey && !altKey && ((shiftKey && tools) || (!shiftKey && code === 'KeyU'));
    const mac = metaKey && ((altKey && (tools || code === 'KeyU')) || (shiftKey && code === 'KeyC'));
    if (code === 'F12' || windows || mac) event.preventDefault();
  }, { capture: true });
}
