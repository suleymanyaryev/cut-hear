<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'

import { useSourceFileStore } from '@/entities/source-file/model/source-file.ts'
import { rangeBetween } from '@/entities/split/lib/range-between.ts'
import { useSplitStore, type Track } from '@/entities/split/model/split.ts'
import { splitMenu, trackMenu, type ContextMenu } from '@/entities/split/ui/context-menu-entries.ts'
import { mergePeaks } from '@/shared/lib/audio/merge-peaks.ts'
import { CANVAS_FONT } from '@/shared/lib/canvas/canvas-text.ts'
import { drawConfidenceMarks } from '@/shared/lib/canvas/draw-confidence-marks.ts'
import { drawLands, drawSplitLines } from '@/shared/lib/canvas/draw-lands-and-splits.ts'
import { BAR_PITCH, drawPeakBars } from '@/shared/lib/canvas/draw-peak-bars.ts'
import { drawRangeOverlay } from '@/shared/lib/canvas/draw-range-overlay.ts'
import { hitTestSplit } from '@/shared/lib/canvas/hit-test-split.ts'
import { landSpans } from '@/shared/lib/canvas/land-spans.ts'
import { prepareCanvas } from '@/shared/lib/canvas/prepare-canvas.ts'
import { timeToX, xToTime } from '@/shared/lib/canvas/time-axis.ts'
import { useCanvasRedraw } from '@/shared/lib/canvas/use-canvas-redraw.ts'
import { useRangeDrag } from '@/shared/lib/canvas/use-range-drag.ts'
import UiContextMenu from '@/shared/ui/UiContextMenu.vue'
import { CHIP_DIAMETER, placeSplitNumbers } from '../lib/place-split-numbers.ts'
import { trackIndexAt } from '../lib/track-index-at.ts'
import { shownOutline } from '../lib/zoom-outline.ts'

const props = defineProps<{
  // Whether an export holds the lock, from the page: the export belongs to another widget.
  isExporting: boolean
}>()

const emit = defineEmits<{
  // The menu's Export track… was chosen for this track; the page opens the single export.
  exportTrack: [track: Track]
}>()

// DESIGN.md: a 22 px band above the waveform carries the split numbers.
const NUMBER_BAND_HEIGHT = 22
// DESIGN.md: the zoom window's outline is 1.5 px, in ink.
const OUTLINE_WIDTH = 1.5

const sourceFile = useSourceFileStore()
const split = useSplitStore()
const canvas = useTemplateRef('canvas')

function draw() {
  const peaks = sourceFile.peaks
  const prepared = peaks && canvas.value ? prepareCanvas(canvas.value) : null
  if (!peaks || !prepared) return
  const { context, width, height } = prepared

  const style = getComputedStyle(document.documentElement)
  const waveTop = NUMBER_BAND_HEIGHT
  const waveHeight = height - NUMBER_BAND_HEIGHT
  const duration = sourceFile.durationSeconds ?? 0

  // Thousands of 10 ms buckets fall into each bar; merging keeps each bar's extremes.
  const bars = mergePeaks(peaks, Math.floor(width / BAR_PITCH))
  // A sample of ±1 reaches the top or bottom edge of the wave area.
  const middle = waveTop + waveHeight / 2
  const halfHeight = waveHeight / 2
  drawPeakBars(context, bars, style.getPropertyValue('--color-wave'), middle, halfHeight)

  // Lands go over the bars: a gap has no waveform, and a widened one hides the bars it covers.
  drawLands(
    context,
    landSpans(split.gaps, duration, width),
    style.getPropertyValue('--color-land'),
    waveTop,
    waveHeight,
  )

  // The range under the split lines, so the splits inside it stay readable; the live one while dragging.
  const shownRange = liveRange.value ?? split.range
  if (shownRange !== null) {
    const extent = {
      left: timeToX(shownRange.startSeconds, duration, width),
      right: timeToX(shownRange.endSeconds, duration, width),
    }
    drawRangeOverlay(context, extent, style.getPropertyValue('--color-ink'), waveTop, waveHeight)
  }

  const splitColor = style.getPropertyValue('--color-split')
  const lineXs = split.splits.map((point) => timeToX(point.seconds, duration, width))
  const selectedIndex = split.selectedSplitIndex
  drawSplitLines(context, lineXs, splitColor, waveTop, waveHeight, selectedIndex)
  drawConfidenceMarks(context, style, split.splits, lineXs, waveTop, waveHeight)

  /*
  The stretch the panel shows, outlined inside the wave area so the stroke is not cut off: the zoom
  window in the zoom view, the track window in the Track view. While the Range view is shown the
  range's overlay is the only outline.
  */
  const shown = shownOutline(split, duration, width)
  if (shown !== null) {
    context.strokeStyle = style.getPropertyValue('--color-ink')
    context.lineWidth = OUTLINE_WIDTH
    context.strokeRect(
      shown.left + OUTLINE_WIDTH / 2,
      waveTop + OUTLINE_WIDTH / 2,
      Math.max(0, shown.right - shown.left - OUTLINE_WIDTH),
      waveHeight - OUTLINE_WIDTH,
    )
  }

  // Split k is the split where track k + 1 starts; as many numbers as fit the band without touching.
  context.font = CANVAS_FONT
  context.textBaseline = 'middle'
  const labels = lineXs.map((x, index) => ({
    x,
    textWidth: context.measureText(String(index + 1)).width,
  }))
  for (const { index, left: numberLeft } of placeSplitNumbers(labels, width, selectedIndex)) {
    const number = String(index + 1)
    context.fillStyle = splitColor
    if (index === selectedIndex) {
      // The selected split's number: on-split digits in a filled circle.
      context.beginPath()
      context.arc(
        numberLeft + CHIP_DIAMETER / 2,
        NUMBER_BAND_HEIGHT / 2,
        CHIP_DIAMETER / 2,
        0,
        2 * Math.PI,
      )
      context.fill()
      context.fillStyle = style.getPropertyValue('--color-on-split')
      context.textAlign = 'center'
      context.fillText(number, numberLeft + CHIP_DIAMETER / 2, NUMBER_BAND_HEIGHT / 2)
      context.textAlign = 'left'
    } else {
      context.fillText(number, numberLeft, NUMBER_BAND_HEIGHT / 2)
    }
  }
}

/*
A click within reach of a split's line selects it, which centres the zoom window on it. A click
anywhere else moves the window there with nothing selected, which is how a gap that was missed is
found. `x` is the press's place on the canvas, in its pixels.
*/
function onClick(x: number) {
  if (sourceFile.durationSeconds === null) return
  const { duration, width } = canvasAxis()
  const hitSplit = splitNear(x)
  if (hitSplit === null) split.moveZoomTo(xToTime(x, duration, width))
  else split.selectSplit(hitSplit.id)
}

// The canvas's width and the file's length: what turns the pointer's pixels into times.
function canvasAxis() {
  const duration = sourceFile.durationSeconds ?? 0
  return { duration, width: canvas.value?.getBoundingClientRect().width ?? 0 }
}

// The split whose line is within reach of `x`, for the left click and the right-click alike.
function splitNear(x: number) {
  const { duration, width } = canvasAxis()
  const lineXs = split.splits.map((point) => timeToX(point.seconds, duration, width))
  const hit = hitTestSplit(x, lineXs)
  return hit === null ? null : (split.splits[hit] ?? null)
}

const { liveRange, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, cancelPress } =
  useRangeDrag({
    timeAt: (x) => {
      const { duration, width } = canvasAxis()
      return xToTime(x, duration, width)
    },
    rangeBetween: (anchorSeconds, pointerSeconds) =>
      rangeBetween(anchorSeconds, pointerSeconds, canvasAxis().duration),
    commit: (anchorSeconds, pointerSeconds) => split.setRange(anchorSeconds, pointerSeconds),
    click: onClick,
  })

/*
What the open menu is about. Only ids are remembered, not the split or the track itself: the store
makes new track objects on every change, and the menu must show the track as it is now.
*/
type MenuTarget =
  | { kind: 'split'; id: number }
  // A track is known by the split where it starts: null for the first track.
  | { kind: 'track'; startSplitId: number | null }
const menuTarget = ref<MenuTarget | null>(null)

const NO_MENU: ContextMenu = { label: '', items: [] }

// A computed, so an item's disabled state follows the store and the page while the menu is open.
const menu = computed(() => {
  const target = menuTarget.value
  if (target?.kind === 'split') {
    const found = split.splits.find((point) => point.id === target.id)
    if (found !== undefined) return splitMenu(found)
  }
  if (target?.kind === 'track') {
    const found = split.tracks.find(
      (track) => (track.startSplit?.id ?? null) === target.startSplitId,
    )
    if (found !== undefined) {
      return trackMenu(found, {
        exportTrack: (track) => {
          emit('exportTrack', track)
        },
        isExporting: props.isExporting,
      })
    }
  }
  return NO_MENU
})

/*
A right-click opens the menu of what is under the pointer, and only its x counts, so the number
band is the waveform under it. A split's line is tried first, with the left click's reach; a miss
is the track that holds the time there, so every x has a target. The event is left alone, which
is what opens `UiContextMenu`; nothing is selected or moved.
*/
function onContextMenu(event: MouseEvent) {
  /*
  On macOS a Ctrl+click is a left press first and this event second. Dropping the press keeps its
  release from also being a click or a range.
  */
  cancelPress()
  const { duration, width } = canvasAxis()
  const x = event.clientX - (event.currentTarget as HTMLElement).getBoundingClientRect().left
  const hitSplit = splitNear(x)
  if (hitSplit !== null) {
    menuTarget.value = { kind: 'split', id: hitSplit.id }
    return
  }
  const splitTimes = split.splits.map((point) => point.seconds)
  const track = split.tracks[trackIndexAt(xToTime(x, duration, width), splitTimes)]
  // No track means no file is open yet: neither this menu nor the browser's opens.
  if (track === undefined) {
    event.preventDefault()
    return
  }
  menuTarget.value = { kind: 'track', startSplitId: track.startSplit?.id ?? null }
}

// The split numbers are canvas text, so the first draw is repeated once Albert Sans has loaded.
useCanvasRedraw(canvas, draw)

watch(
  () => [
    sourceFile.peaks,
    split.gaps,
    split.splits.map((point) => point.seconds),
    // Checking a split takes its mark away and changes nothing else.
    split.splits.map((point) => point.confidence?.band),
    split.selectedSplit?.id,
    split.zoomCentreSeconds,
    split.view,
    split.trackWindow?.startSeconds,
    split.trackWindow?.endSeconds,
    split.range,
    liveRange.value,
  ],
  draw,
)
</script>

<template>
  <!-- No time axis of its own: the Whole file panel's one axis is under the loudness curve. -->
  <UiContextMenu :label="menu.label" :items="menu.items">
    <canvas
      ref="canvas"
      class="block h-30 w-full cursor-pointer"
      aria-label="Waveform of the whole file"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @lostpointercapture="onPointerCancel"
      @contextmenu="onContextMenu"
    />
  </UiContextMenu>
</template>
