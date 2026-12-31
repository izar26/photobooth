import type { Edits } from './model'
export function history(initial: Edits) {
  let steps = [initial],
    index = 0
  return {
    get current() {
      return steps[index]
    },
    get canUndo() {
      return index > 0
    },
    get canRedo() {
      return index < steps.length - 1
    },
    commit(next: Edits) {
      if (next === steps[index]) return
      steps = steps.slice(0, index + 1)
      steps.push(next)
      if (steps.length > 60) steps.shift()
      index = steps.length - 1
    },
    undo() {
      if (index) index--
    },
    redo() {
      if (index < steps.length - 1) index++
    },
  }
}
