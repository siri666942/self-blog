// lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 多巴胺颜色映射
export const tagColors: Record<string, { bg: string; text: string; border: string }> = {
  pink: { bg: 'bg-dopamine-pink/10', text: 'text-dopamine-pink', border: 'border-dopamine-pink/20' },
  yellow: { bg: 'bg-dopamine-yellow/10', text: 'text-dopamine-yellow-dark', border: 'border-dopamine-yellow/20' },
  blue: { bg: 'bg-dopamine-blue/10', text: 'text-dopamine-blue', border: 'border-dopamine-blue/20' },
  green: { bg: 'bg-dopamine-green/10', text: 'text-dopamine-green', border: 'border-dopamine-green/20' },
  purple: { bg: 'bg-dopamine-purple/10', text: 'text-dopamine-purple', border: 'border-dopamine-purple/20' },
  orange: { bg: 'bg-dopamine-orange/10', text: 'text-dopamine-orange', border: 'border-dopamine-orange/20' },
}

export function getTagColor(colorName: string) {
  return tagColors[colorName] || tagColors.blue
}
