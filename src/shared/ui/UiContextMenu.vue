<script setup lang="ts">
import {
  ContextMenuContent,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuTrigger,
} from 'reka-ui'

import UiMenuEntries, { MENU_SURFACE_CLASS, type UiMenuEntry } from './UiMenuEntries.vue'

/*
A menu at the pointer for the element it wraps: a right-click, Shift+F10 or the Menu key on that
element opens it. All three arrive as one `contextmenu` event, which is the caller's moment to
decide what the menu is about:

  <UiContextMenu :label="menu.label" :items="menu.items">
    <canvas @contextmenu="onContextMenu" />
  </UiContextMenu>

In `onContextMenu` the caller finds what is under the pointer and sets the `label` and the `items`
it passes here. When nothing is hit it calls `event.preventDefault()`: Reka's trigger leaves a
prevented event alone, so this menu stays shut, and the prevented event keeps the browser's own
menu away too. Reka looks at the event a tick later, so the caller's handler always comes first.
*/
defineProps<{
  // What the menu is about ("Split at 0:12:34.00"), a plain line of text above the items.
  label: string
  items: UiMenuEntry[]
}>()

// The one element the menu serves: it becomes the trigger itself, with no wrapper around it.
defineSlots<{ default: () => unknown }>()
</script>

<template>
  <!--
  Modal, unlike `UiMenu`: a press outside closes the menu and reaches nothing under it. The menu
  takes the focus while it is open, so the page's keys are off, and when it closes Reka puts the
  focus back where it was before, so the keys go back to the view on show (ADR 0002).
  -->
  <ContextMenuRoot>
    <!--
    Reka keeps its trigger pressable while the menu is open, so a left click on the wrapped element
    would close the menu and also act on the element. `inherit` undoes that: the element is as
    inert as the rest of the page. A second right-click on it still closes the menu and opens it
    again at the new place, as its `contextmenu` event arrives after the page is live again.
    -->
    <ContextMenuTrigger as-child :style="{ pointerEvents: 'inherit' }">
      <slot />
    </ContextMenuTrigger>
    <ContextMenuPortal>
      <!-- A right-click on the menu itself gets no browser menu either. -->
      <ContextMenuContent class="max-w-80" :class="MENU_SURFACE_CLASS" @contextmenu.prevent>
        <ContextMenuLabel
          v-if="label"
          class="flex h-8 items-center px-2 text-xs font-semibold text-muted"
        >
          <span class="truncate">{{ label }}</span>
        </ContextMenuLabel>
        <UiMenuEntries kind="context" :items="items" />
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>
