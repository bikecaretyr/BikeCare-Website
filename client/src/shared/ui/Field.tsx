import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react'

const CONTROLS = ['input', 'select', 'textarea']

const isControl = (node: ReactNode): node is ReactElement<{ id?: string }> =>
  isValidElement(node) && typeof node.type === 'string' && CONTROLS.includes(node.type)

export function Field({
  label,
  children,
  required,
  span,
}: {
  label: string
  children: ReactNode
  required?: boolean
  span?: boolean
}) {
  const generated = useId()
  const control = isControl(children) ? children : null
  const id = control?.props.id ?? generated
  const labelId = `${generated}-label`

  return (
    <div
      className={span ? 'col-span-1 sm:col-span-2' : ''}
      {...(!control && { role: 'group', 'aria-labelledby': labelId })}
    >
      <label id={labelId} className="form-label" htmlFor={control ? id : undefined}>
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {control ? cloneElement(control, { id }) : children}
    </div>
  )
}
