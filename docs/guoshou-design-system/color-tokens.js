document.getElementById('visual-panel-general')?.addEventListener('click', event => {
  const card = event.target.closest('button[data-color-token]');
  if (!card) return;
  copy(card.querySelector('.color-token-hex').textContent.trim());
});
