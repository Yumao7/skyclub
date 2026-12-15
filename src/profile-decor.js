export const decorNames = [
  '松下长椅', '星灯帐篷', '观星望远镜', '云朵秋千',
  '风车花圃', '漂流信箱', '露天画架', '星月路灯',
]

// Island-local [x, z] coordinates of the two clearings in the profile view.
export const clearings = [[-2.15, -1.43], [4.35, 4.3]]

// Legacy saves contain one numeric ID, including 0 for the bench.
export const decorList = (style) => Array.isArray(style) ? [...style] : [style]
export function validDecor(style) {
  const ids = decorList(style)
  return ids.length <= 2 && new Set(ids).size === ids.length &&
    ids.every((id) => Number.isInteger(id) && id >= 0 && id < decorNames.length)
}
