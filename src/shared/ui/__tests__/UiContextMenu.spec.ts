import { afterEach, describe, it, expect, vi } from 'vitest'
import { h } from 'vue'

import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import UiContextMenu from '../UiContextMenu.vue'
import type { UiMenuEntry } from '../UiMenu.vue'

enableAutoUnmount(afterEach)

// The wrapped element is a button, so a test can also give it the focus.
function mountMenu(items: UiMenuEntry[], onContextmenu?: (event: MouseEvent) => void) {
  return mount(UiContextMenu, {
    props: { label: 'Split at 0:00:22.00', items },
    slots: { default: () => h('button', { 'data-target': '', onContextmenu }, 'Strip') },
    attachTo: document.body,
  })
}

const menu = () => document.querySelector('[role="menu"]')
const menuItems = () => [...document.querySelectorAll('[role="menuitem"]')]

function deleteItem() {
  const found = menuItems().find((item) => item.textContent?.includes('Delete split'))
  if (!found) throw new Error('no Delete split item')
  return found
}

// A right-click, Shift+F10 and the Menu key all reach the page as a `contextmenu` event.
async function rightClick(wrapper: ReturnType<typeof mountMenu>) {
  await wrapper.get('[data-target]').trigger('contextmenu', { clientX: 40, clientY: 10 })
  await flushPromises()
}

// Reka puts the focus back a task after the menu has gone.
async function closed() {
  await flushPromises()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('UiContextMenu', () => {
  it('shows the element it wraps and no menu to start', () => {
    const wrapper = mountMenu([{ label: 'Delete split', select: () => {} }])

    expect(wrapper.get('[data-target]').text()).toBe('Strip')
    expect(menu()).toBeNull()
  })

  it('opens on a right-click with its label above its items in order', async () => {
    const wrapper = mountMenu([
      { label: 'Select split', select: () => {} },
      'separator',
      { label: 'Delete split', danger: true, select: () => {} },
    ])

    await rightClick(wrapper)

    expect(menu()?.firstElementChild?.textContent?.trim()).toBe('Split at 0:00:22.00')
    expect(menuItems().map((item) => item.textContent?.trim())).toEqual([
      'Select split',
      'Delete split',
    ])
    expect(menu()?.querySelectorAll('[role="separator"]')).toHaveLength(1)
  })

  it('stays shut when the wrapped element prevents the event, having hit nothing', async () => {
    const wrapper = mountMenu([{ label: 'Delete split', select: () => {} }], (event) => {
      event.preventDefault()
    })

    await rightClick(wrapper)

    expect(menu()).toBeNull()
  })

  it('shows the items the wrapped element chose when the event arrived', async () => {
    const wrapper = mountMenu([], () => {
      void wrapper.setProps({
        label: 'Track 2 · Opening',
        items: [{ label: 'Remove track', select: () => {} }],
      })
    })

    await rightClick(wrapper)

    expect(menu()?.firstElementChild?.textContent?.trim()).toBe('Track 2 · Opening')
    expect(menuItems().map((item) => item.textContent?.trim())).toEqual(['Remove track'])
  })

  it('says under a disabled item why it is disabled, and does not run it', async () => {
    const select = vi.fn()
    const wrapper = mountMenu([
      { label: 'Delete split', disabled: true, reason: 'An export is running', select },
    ])
    await rightClick(wrapper)

    const item = deleteItem()
    expect(item.getAttribute('aria-disabled')).toBe('true')
    expect(item.querySelector('[data-reason]')?.textContent?.trim()).toBe('An export is running')
    item.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(select).not.toHaveBeenCalled()
  })

  it('closes on Escape and runs nothing', async () => {
    const select = vi.fn()
    const wrapper = mountMenu([{ label: 'Delete split', select }])
    await rightClick(wrapper)

    menu()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await closed()

    expect(menu()).toBeNull()
    expect(select).not.toHaveBeenCalled()
  })

  it('runs the chosen item and closes', async () => {
    const select = vi.fn()
    const wrapper = mountMenu([{ label: 'Delete split', select }])
    await rightClick(wrapper)

    deleteItem().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await closed()

    expect(select).toHaveBeenCalledOnce()
    expect(menu()).toBeNull()
  })

  it('takes the focus while open and puts it back where it was when it closes', async () => {
    const wrapper = mountMenu([{ label: 'Delete split', select: () => {} }])
    const target = wrapper.get<HTMLButtonElement>('[data-target]').element
    target.focus()
    await rightClick(wrapper)
    await closed()

    // The page's keys are off while the focus is in a menu (`usePageKeys`).
    expect(menu()?.contains(document.activeElement)).toBe(true)

    menu()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await closed()

    expect(document.activeElement).toBe(target)
  })

  it('leaves the focus on the page when nothing had it', async () => {
    const wrapper = mountMenu([{ label: 'Delete split', select: () => {} }])
    await rightClick(wrapper)
    await closed()

    deleteItem().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await closed()

    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(document.body)
  })
})
