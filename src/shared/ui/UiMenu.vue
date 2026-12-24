<script lang="ts">
// The entry type lives with the items' look; callers of the menu import it from here.
export type { UiMenuEntry } from './UiMenuEntries.vue'
</script>

<script setup lang="ts">
import { ref } from 'vue'
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'

import UiIconButton from './UiIconButton.vue'
import UiMenuEntries, { MENU_SURFACE_CLASS, type UiMenuEntry } from './UiMenuEntries.vue'

const { size = 'sm', variant = 'secondary' } = defineProps<{
  // The button's accessible name and tooltip ("More actions").
  label: string
  items: UiMenuEntry[]
  size?: 'sm' | 'md'
  // `inverse` is only for the header band; the menu itself keeps the page's colours.
  variant?: 'secondary' | 'inverse'
}>()

// The button's one icon.
defineSlots<{ default: () => unknown }>()

/*
Reka puts the focus back on the button when the menu closes. That is right for a menu opened with
a key, but a menu opened with a mouse press leaves the focus nowhere, as any other button does
(DESIGN.md, Focus), so the next key goes to the view on show.
*/
const isOpenedByPointer = ref(false)

function onCloseAutoFocus(event: Event) {
  if (isOpenedByPointer.value) event.preventDefault()
}
</script>

<template>
  <!-- Not modal: the page keeps scrolling and the rest of it stays pressable, like a tooltip. -->
  <DropdownMenuRoot :modal="false">
    <DropdownMenuTrigger
      as-child
      @pointerdown="isOpenedByPointer = true"
      @keydown="isOpenedByPointer = false"
    >
      <UiIconButton :label="label" :size="size" :variant="variant">
        <slot />
      </UiIconButton>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        align="end"
        :side-offset="4"
        :class="MENU_SURFACE_CLASS"
        @close-auto-focus="onCloseAutoFocus"
      >
        <UiMenuEntries kind="dropdown" :items="items" />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
