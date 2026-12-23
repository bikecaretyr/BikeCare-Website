const TYPES = [
  { plain: false, label: 'Tax invoice', hint: 'Printing gives it a permanent number dated today' },
  { plain: true, label: 'Plain bill', hint: 'Job number, no GST, no invoice number' },
]

export function BillTypeChoice({ plain, onChange }: { plain: boolean; onChange: (plain: boolean) => void }) {
  return (
    <fieldset className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-5">
      <legend className="form-label">Print as</legend>
      {TYPES.map(type => (
        <label key={type.label} className="flex min-h-11 items-center gap-2 text-sm">
          <input type="radio" name="bill-type" checked={plain === type.plain} onChange={() => onChange(type.plain)} />
          <span>
            <span className="font-semibold">{type.label}</span>
            <span className="block text-xs text-subtle">{type.hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
