import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Progress } from './ui'

describe('进度条边界', () => {
  it.each([
    { value: -3, max: 5, expected: '0' },
    { value: 9, max: 5, expected: '5' },
    { value: 0, max: 0, expected: '0' },
  ])('安全显示 $value / $max', ({ value, max, expected }) => {
    render(<Progress value={value} max={max} label="测试进度" />)
    expect(
      screen.getByRole('progressbar', { name: '测试进度' }),
    ).toHaveAttribute('aria-valuenow', expected)
  })
})
