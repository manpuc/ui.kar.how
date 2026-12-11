// Site demos only. Keep the content readable even without native dialog.
if (typeof document.createElement('dialog').showModal !== 'function') {
  document.documentElement.setAttribute('data-no-dialog', '');
} else if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', event => {
    const button = event.target.closest('button[commandfor][command]');
    if (!button || event.defaultPrevented) return;
    const target = document.getElementById(button.getAttribute('commandfor'));
    if (target?.localName !== 'dialog' || typeof target.showModal !== 'function') return;

    const command = button.getAttribute('command');
    if (command === 'show-modal' && !target.open) {
      event.preventDefault();
      target.showModal();
    } else if (command === 'close' && target.open) {
      event.preventDefault();
      target.close();
    }
  });
}
