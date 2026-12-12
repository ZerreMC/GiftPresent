import { localToday, relationshipOptions } from './personFormData.js'

export default function PersonBasicInfo({ data, onChange, errors }) {
  return (
    <div className="space-y-5">
      <div>
        <label className="form-label" htmlFor="person-name">Nombre <span className="text-people">*</span></label>
        <input id="person-name" className="form-field" autoComplete="given-name" maxLength={100} value={data.name} onChange={event => onChange('name', event.target.value)} aria-required="true" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'error-name' : undefined} />
        {errors.name && <p id="error-name" className="form-error">{errors.name}</p>}
      </div>
      <div className="grid gap-3 min-[360px]:grid-cols-2">
        {['surname', 'nickname'].map((key, index) => <div key={key}>
          <label className="form-label" htmlFor={`person-${key}`}>{index === 0 ? 'Apellidos' : 'Apodo'} <span className="font-normal text-muted">(opcional)</span></label>
          <input id={`person-${key}`} className="form-field" maxLength={100} autoComplete={index === 0 ? 'family-name' : 'nickname'} value={data[key]} onChange={event => onChange(key, event.target.value)} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `error-${key}` : undefined} />
          {errors[key] && <p id={`error-${key}`} className="form-error">{errors[key]}</p>}
        </div>)}
      </div>
      <fieldset aria-describedby={errors.relationship ? 'error-relationship' : undefined}>
        <legend className="form-label">Relación <span className="text-people">*</span></legend>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(relationshipOptions).map(([value, label]) => <button key={value} type="button" className="form-choice" aria-pressed={data.relationship === value} onClick={() => onChange('relationship', value)}>{label}</button>)}
        </div>
        {errors.relationship && <p id="error-relationship" className="form-error">{errors.relationship}</p>}
      </fieldset>
      <div>
        <label className="form-label" htmlFor="person-birthday">Cumpleaños <span className="font-normal text-muted">(opcional)</span></label>
        <input id="person-birthday" type="date" className="form-field" max={localToday()} value={data.birthday} onChange={event => onChange('birthday', event.target.value)} aria-invalid={Boolean(errors.birthday)} aria-describedby={errors.birthday ? 'error-birthday' : undefined} />
        {errors.birthday && <p id="error-birthday" className="form-error">{errors.birthday}</p>}
      </div>
      <div>
        <label className="form-label" htmlFor="person-description">Descripción breve <span className="font-normal text-muted">(opcional)</span></label>
        <textarea id="person-description" className="form-field min-h-24 resize-y" rows={3} value={data.description} onChange={event => onChange('description', event.target.value)} />
      </div>
    </div>
  )
}
