export type DemoState = {
  index: number
  face: 'front' | 'back'
  feedback: 'correct' | 'incorrect' | null
  complete: boolean
}
export type DemoAction =
  | { type: 'flip' }
  | { type: 'answer'; correct: boolean }
  | { type: 'next'; total: number }
  | { type: 'restart' }
export const initialDemoState: DemoState = {
  index: 0,
  face: 'front',
  feedback: null,
  complete: false,
}

// 只有看过答案并作出反馈后才能继续，避免快速重复点击跳过词卡。
export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  if (action.type === 'restart') return initialDemoState
  if (state.complete) return state
  switch (action.type) {
    case 'flip':
      return { ...state, face: state.face === 'front' ? 'back' : 'front' }
    case 'answer':
      return state.face === 'back' && !state.feedback
        ? { ...state, feedback: action.correct ? 'correct' : 'incorrect' }
        : state
    case 'next':
      return !state.feedback
        ? state
        : state.index + 1 >= action.total
          ? { ...state, complete: true }
          : { ...initialDemoState, index: state.index + 1 }
  }
}
