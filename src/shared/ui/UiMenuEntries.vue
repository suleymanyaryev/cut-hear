<script lang="ts">
import type { Component } from 'vue'

interface UiMenuItem {
  label: string
  // 16 px before the words, from the icon set in DESIGN.md.
  icon?: Component
  // An action that throws work away, in rust.
  danger?: boolean
  disabled?: boolean
  // Why the item is disabled ("An export is running"): a second, muted line under a disabled label.
  reason?: string
  /*
  Makes the item one of a choice (`menuitemradio`): true on the current one, which shows a check
  at the end. Left out, the item is a plain action.
  */
  checked?: boolean
  select: () => void
}

// A rule between two groups of items.
export type UiMenuEntry = UiMenuItem | 'separator'

/*
The surface every menu's content has, so `UiMenu` and `UiContextMenu` cannot drift apart.
DESIGN.md: flat, the Flat Sleeve Rule: surface, an edge border, panel corners, no shadow.
*/
export const MENU_SURFACE_CLASS = 'z-40 min-w-48 rounded-panel border border-edge bg-surface p-1'
</script>

<script setup lang="ts">
import {
  ContextMenuItem,
  ContextMenuSeparator,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from 'reka-ui'

import { Check } from 'lucide-vue-next'

/*
The items and separators of a menu: the one place that says how they look, for the menu behind a
button (`UiMenu`) and the one at the pointer (`UiContextMenu`). It goes inside the menu's content.
*/
defineProps<{
  items: UiMenuEntry[]
  // Which of Reka's two menus is around it: each has its own item and separator parts.
  kind: 'dropdown' | 'context'
}>()

const PARTS = {
  dropdown: { item: DropdownMenuItem, separator: DropdownMenuSeparator },
  context: { item: ContextMenuItem, separator: ContextMenuSeparator },
}

// Reka's own radio item needs a radio group around it; a choice here is an item with the radio role.
function choiceAttributes({ checked }: UiMenuItem) {
  return checked === undefined ? {} : { role: 'menuitemradio', 'aria-checked': checked }
}

const ITEM_CLASSES = {
  plain: 'text-ink data-highlighted:bg-land/40',
  danger: 'text-split data-highlighted:bg-split data-highlighted:text-on-split',
}
</script>

<template>
  <template v-for="(entry, index) in items" :key="index">
    <component
      :is="PARTS[kind].separator"
      v-if="entry === 'separator'"
      class="my-1 h-px bg-hairline"
    />
    <component
      :is="PARTS[kind].item"
      v-else
      :disabled="entry.disabled"
      v-bind="choiceAttributes(entry)"
      class="group flex min-h-8 cursor-pointer flex-wrap items-center gap-x-2 rounded-control px-2 py-1.5 text-sm font-semibold whitespace-nowrap tint-transition outline-none data-disabled:cursor-not-allowed"
      :class="ITEM_CLASSES[entry.danger ? 'danger' : 'plain']"
      @select="entry.select()"
    >
      <!-- A disabled item fades its icon and its words, not its reason, which must stay readable. -->
      <component
        :is="entry.icon"
        v-if="entry.icon"
        class="size-4 shrink-0 group-data-disabled:opacity-40"
      />
      <span class="group-data-disabled:opacity-40">{{ entry.label }}</span>
      <Check v-if="entry.checked" class="ml-auto size-4 shrink-0 group-data-disabled:opacity-40" />
      <!-- A full-width child wraps to a line of its own, indented past the icon and its gap. -->
      <span
        v-if="entry.disabled && entry.reason"
        data-reason
        class="basis-full text-xs font-normal text-muted"
        :class="entry.icon ? 'pl-6' : ''"
      >
        {{ entry.reason }}
      </span>
    </component>
  </template>
</template>
