import * as Select from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import './dropdown.css'

type Choice = string | { value: string; label: string }
type Props = {
  label: string
  value: string
  options: readonly Choice[]
  onChange: (value: string) => void
  icon?: ReactNode
  display?: string
  className?: string
  previewFont?: boolean
  disabled?: boolean
}

export function Dropdown({
  label,
  value,
  options,
  onChange,
  icon,
  display,
  className = '',
  previewFont,
  disabled,
}: Props) {
  const id = useId()
  const choices = options.map((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  )
  const current = display ?? choices.find((item) => item.value === value)?.label
  // Radix reserves the empty string for placeholders. Some editor options intentionally reset a setting.
  return (
    <Select.Root
      value={'v' + value}
      onValueChange={(next) => onChange(next.slice(1))}
      disabled={disabled}
    >
      <Select.Trigger
        type="button"
        className={'dropdown ' + className}
        aria-label={label}
        aria-describedby={id}
        title={current}
      >
        {icon}
        <span className="dropdown-value" id={id}>
          <Select.Value>{current}</Select.Value>
        </span>
        <Select.Icon asChild>
          <ChevronDown className="dropdown-arrow" size={17} aria-hidden />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          align="start"
          collisionPadding={10}
          sideOffset={7}
          className="dropdown-menu"
          aria-label={label}
        >
          <Select.Viewport className="dropdown-list">
            {choices.map((item) => (
              <Select.Item
                key={item.value}
                className="dropdown-option"
                value={'v' + item.value}
                textValue={item.label}
              >
                <Select.ItemText>
                  <span style={previewFont ? { fontFamily: item.label, fontSize: 19 } : undefined}>
                    {item.label}
                  </span>
                </Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={17} strokeWidth={2.6} aria-hidden />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
