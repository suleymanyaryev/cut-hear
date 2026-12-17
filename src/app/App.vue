<script setup lang="ts">
import { computed, ref } from 'vue'
import { CircleQuestionMark, Monitor, Moon, Sun } from 'lucide-vue-next'

import { useSourceFileStore } from '@/entities/source-file/model/source-file.ts'
import { formatLoss } from '@/entities/split/lib/format-edits.ts'
import { useSplitStore } from '@/entities/split/model/split.ts'
import LoadPage from '@/pages/load/ui/LoadPage.vue'
import ReviewPage from '@/pages/review/ui/ReviewPage.vue'
import { useTheme, type ThemeChoice } from '@/shared/lib/theme/theme.ts'
import { formatDuration } from '@/shared/lib/time/format-duration.ts'
import UiButton from '@/shared/ui/UiButton.vue'
import UiDialog from '@/shared/ui/UiDialog.vue'
import UiIconButton from '@/shared/ui/UiIconButton.vue'
import UiMenu, { type UiMenuEntry } from '@/shared/ui/UiMenu.vue'
import { useShortcutsDialogStore } from '@/widgets/shortcuts-dialog/model/shortcuts-dialog.ts'

// No router: the page follows whether a file is loaded (docs/adr/0001-fsd-subset.md).
const sourceFile = useSourceFileStore()
const split = useSplitStore()
const shortcuts = useShortcutsDialogStore()

/*
The header's theme button: the module owns the choice, the button only shows and sets it. Its icon
is the theme in effect (on System, the OS's); its name and the checked item are the choice.
*/
const { themeChoice, themeInEffect, setThemeChoice } = useTheme()
const THEME_NAMES: Record<ThemeChoice, string> = { system: 'System', light: 'Light', dark: 'Dark' }
const THEME_ICONS = { system: Monitor, light: Sun, dark: Moon }
const themeItems = computed<UiMenuEntry[]>(() =>
  (['system', 'light', 'dark'] as const).map((choice) => ({
    label: THEME_NAMES[choice],
    icon: THEME_ICONS[choice],
    checked: themeChoice.value === choice,
    select: () => {
      setThemeChoice(choice)
    },
  })),
)

// The file chip: the name while loading, then its duration once the probe has read it.
const chip = computed(() => {
  if (sourceFile.status !== 'loading' && sourceFile.status !== 'ready') return null
  const name = sourceFile.file?.name ?? ''
  const duration = sourceFile.durationSeconds
  return duration === null ? name : `${name} · ${formatDuration(duration)}`
})

// "New file" throws the edits and the pending splits away, so it asks first when there are any.
const asking = ref(false)

function newFile() {
  if (split.hasEdits || split.pendingSplits.length > 0) asking.value = true
  else sourceFile.reset()
}

function discardAndReset() {
  asking.value = false
  sourceFile.reset()
}
</script>

<template>
  <header class="flex h-14 items-center gap-4 border-b border-band-edge bg-band px-8 text-on-band">
    <!--
    The cut mark: sound fades into a silent gap, and the cut sits in it. The same drawing as
    public/icon-512.png; public/favicon.svg keeps three bars a side for tab sizes.
    -->
    <svg aria-hidden="true" viewBox="0 0 64 64" class="size-7 shrink-0" stroke-linecap="round">
      <g stroke="currentColor" stroke-width="4">
        <line x1="8" y1="26" x2="8" y2="38" />
        <line x1="14" y1="17" x2="14" y2="47" />
        <line x1="20" y1="22" x2="20" y2="42" />
        <line x1="26" y1="29" x2="26" y2="35" />
        <line x1="38" y1="28" x2="38" y2="36" />
        <line x1="44" y1="14" x2="44" y2="50" />
        <line x1="50" y1="20" x2="50" y2="44" />
        <line x1="56" y1="25" x2="56" y2="39" />
      </g>
      <line x1="32" y1="8" x2="32" y2="56" stroke-width="4" class="stroke-mark" />
    </svg>
    <!-- The wordmark: the bar between the halves is a split. -->
    <span class="flex items-center text-lg font-bold">
      Cut<span
        aria-hidden="true"
        class="mx-[0.12em] h-[1.05em] w-[0.085em] rounded-[1px] bg-mark"
      />Hear
    </span>
    <span
      v-if="chip"
      class="min-w-0 truncate rounded-control border border-band-edge px-2.5 py-1 text-xs font-semibold"
    >
      {{ chip }}
    </span>
    <!-- The menu renders no element of its own, so the push to the right sits on a wrapper. -->
    <span class="ml-auto flex">
      <UiMenu
        size="md"
        variant="inverse"
        :label="`Theme: ${THEME_NAMES[themeChoice]}`"
        :items="themeItems"
      >
        <component :is="THEME_ICONS[themeInEffect]" class="size-4 shrink-0" />
      </UiMenu>
    </span>
    <span class="shrink-0 text-xs text-on-band-muted">Local only · nothing is uploaded</span>
    <UiIconButton
      v-if="sourceFile.status === 'ready'"
      variant="inverse"
      label="Keyboard shortcuts"
      hint="?"
      @click="shortcuts.show()"
    >
      <CircleQuestionMark class="size-4 shrink-0" />
    </UiIconButton>
    <UiButton v-if="sourceFile.status === 'ready'" variant="inverse" @click="newFile">
      New file
    </UiButton>
  </header>

  <UiDialog
    v-model:open="asking"
    title="Discard your edits?"
    :description="`Loading a new file discards your ${formatLoss(split.editCount, split.pendingSplits.length)}.`"
  >
    <template #actions>
      <UiButton @click="asking = false">Keep edits</UiButton>
      <UiButton variant="danger" @click="discardAndReset">New file</UiButton>
    </template>
  </UiDialog>

  <ReviewPage v-if="sourceFile.status === 'ready'" />
  <LoadPage v-else />
</template>
