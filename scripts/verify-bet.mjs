import assert from 'node:assert/strict';

/** Parcours commun aux quatre familles, avec émulation tactile. */
export async function verifyBet(browser, url, families, formats) {
  const page = await browser.newPage({ hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(5000);
  const dock = page.locator('.dock');
  const open = dock.getByRole('button', { name: 'Modifier le montant de la mise' });
  const dialog = page.getByRole('dialog', { name: 'Choisir la mise' });
  const input = dialog.getByRole('textbox');
  const confirm = dialog.getByRole('button', { name: 'Confirmer' });
  const key = name => dialog.getByRole('group', { name: 'Pavé numérique' }).getByRole('button', { name, exact: true });
  const amount = () => dock.locator('.bet-value').textContent();

  for (const [family, label, initial] of families) {
    await page.goto(`${url}/scene/${family}`);
    for (const [format, , width, height] of formats) {
      await page.setViewportSize({ width, height });
      await page.locator(`main[data-layout="${format}"]`).waitFor();
      await open.tap();
      await input.waitFor();
      assert.equal(await input.inputValue(), '10');
      for (const digit of '137') await key(digit).tap();
      assert.equal(await input.inputValue(), '137', 'Le premier chiffre remplace la mise précédente.');
      assert.equal(await amount(), '10', 'La saisie reste locale avant confirmation.');
      assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1),
        `${label} ${format} : le sélecteur tient à l’écran.`);
      if (family === 'instantanees') await page.screenshot({ path: `reports/mise-${format}.png` });
      await confirm.tap();
      assert.equal(await amount(), '137');
      assert.equal(await page.locator('main').getAttribute('data-scenario'), initial, 'Confirmer ne joue pas.');
      await dock.locator('.stepper-btn.up').tap();
      assert.equal(await amount(), '200');
      await open.focus();
      await page.keyboard.press('Enter');
      await input.waitFor();
      await page.keyboard.type('137');
      await page.keyboard.press('Enter');
      assert.equal(await amount(), '137');
      assert(await open.evaluate(button => button === document.activeElement), 'Le focus revient à la mise.');
      await dock.locator('.stepper-btn.down').tap();
      assert.equal(await amount(), '100');
      await open.tap();
      await dialog.getByRole('button', { name: '10 FCFA', exact: true }).tap();
      await page.keyboard.press('Escape');
      assert.equal(await amount(), '100');
      await open.tap();
      await dialog.getByRole('button', { name: '10 FCFA', exact: true }).tap();
      await confirm.tap();
    }
    console.log(`OK mise ${label} · 4 formats, toucher, clavier, annulation et flèches.`);
  }

  await page.setViewportSize({ width: 320, height: 568 });
  await open.tap();
  for (const value of ['', '0', '9', '1001', '1e2', '12,5', '-50']) {
    await input.fill(value);
    assert(await confirm.isDisabled(), `La valeur « ${value} » doit être refusée.`);
    await page.keyboard.press('Enter');
    assert(await dialog.isVisible());
  }
  await key('Tout effacer').tap();
  for (const digit of '137') await key(digit).tap();
  await key('Effacer un chiffre').tap();
  assert.equal(await input.inputValue(), '13');
  await dialog.getByRole('button', { name: 'Mise suivante' }).tap();
  assert.equal(await input.inputValue(), '20');
  await dialog.getByRole('button', { name: /^Maximum/ }).tap();
  assert.equal(await input.inputValue(), '1000');
  assert(await dialog.getByRole('button', { name: 'Mise suivante' }).isDisabled());
  await page.screenshot({ path: 'reports/mise-320.png' });
  await page.touchscreen.tap(10, 10);
  assert(await dialog.isHidden());
  assert.equal(await amount(), '10');
  await open.tap();
  await page.keyboard.type('137');
  await page.setViewportSize({ width: 568, height: 320 });
  await page.locator('main[data-layout="landscape"]').waitFor();
  assert.equal(await input.inputValue(), '137', 'Le brouillon survit à la rotation.');
  await page.screenshot({ path: 'reports/mise-568.png', animations: 'disabled' });
  await dialog.getByRole('button', { name: 'Fermer le choix de mise' }).tap();
  assert.equal(await amount(), '10');
  for (const [family, scenario] of [['crash', 'queued'], ['instantanees', 'playing'], ['slots', 'freeSpins'], ['slots', 'spinning']]) {
    await page.goto(`${url}/scene/${family}?scenario=${scenario}`);
    assert(await open.isDisabled(), `${family} ${scenario} : mise verrouillée`);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log('OK limites, corrections, rotation, fermeture et mises verrouillées.');
}
