
type FormInputProps = {
  label: string
  type?: string
  name: string
  placeholder: string
  value?: string
  onChange?: (value: string) => void
  required?: boolean
  minLength?: number
}

function FormInput({
  label,
  type = 'text',
  name,
  placeholder,
  value,
  onChange,
  required = false,
  minLength,
}: FormInputProps) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>

      <input
        id={name}
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={
          onChange
            ? (event) => onChange(event.target.value)
            : undefined
        }
        required={required}
        minLength={minLength}
      />
    </div>
  )
}

export default FormInput
