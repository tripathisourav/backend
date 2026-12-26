/**
 * cn - Class name utility (tailwind-style class joining)
 * Joins CSS classes conditionaly, similar to tailwind's classNames
 */
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ')
}

export default cn