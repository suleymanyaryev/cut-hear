import { expect, test, type Page } from '@playwright/test'

/*
The right-click menu of the whole-file view with a real pointer, which a unit test cannot stand in
for: Chrome drops the release of a press that is under a context menu, and the drag that marks out
a range must still work once the menu has closed. The file is the 40 s fixture (three tone bursts,
two 2 s silences) split into three tracks by "Find splits (2)", the splits at 9.5 s and 30.5 s.
*/
async function openSplitFile(page: Page) {
  await page.goto('/')
  await page.locator('input[type="file"]').setInputFiles('e2e/fixtures/bursts.m4a')
  await page.getByRole('button', { name: 'Find splits (2)' }).click()
  await expect(page.getByRole('button', { name: /^Select track 3/ })).toBeVisible()
}

test('a right-click opens the menu, Escape closes it, and a drag then marks out a range', async ({
  page,
}) => {
  await openSplitFile(page)
  const waveform = page
    .getByRole('region', { name: 'Whole file' })
    .getByLabel('Waveform of the whole file')
  await waveform.scrollIntoViewIfNeeded()
  const box = (await waveform.boundingBox())!
  const middleY = box.y + box.height / 2

  // Half of the 40 s file is 20 s, inside track 2 and far from both splits.
  await page.mouse.click(box.x + box.width * 0.5, middleY, { button: 'right' })

  const menu = page.getByRole('menu')
  await expect(menu).toContainText('Track 2')
  await expect(menu.getByRole('menuitem', { name: 'Select track' })).toBeVisible()
  await expect(menu.getByRole('menuitem', { name: 'Remove track' })).toBeVisible()

  await page.keyboard.press('Escape')

  await expect(menu).toBeHidden()
  // The menu selected nothing: Find splits left track 1 selected, in the Track view.
  await expect(page.getByRole('radio', { name: 'Track' })).toBeChecked()

  // A quarter to a half of the file: about 10 s to 20 s.
  await page.mouse.move(box.x + box.width * 0.25, middleY)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.5, middleY, { steps: 5 })
  await page.mouse.up()

  await expect(page.getByRole('radio', { name: 'Range' })).toBeChecked()
  await expect(page.getByRole('button', { name: 'Export range…' })).toBeVisible()
})
