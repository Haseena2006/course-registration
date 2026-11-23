import { useRef, useState } from 'react'
import { courseApi } from '../api/courseApi'
import Alert from './ui/Alert'
import Button from './ui/Button'
import { SelectField, TextAreaField, TextField } from './ui/Field'
import { errorMessage } from '../utils/format'

const EMPTY = { code: '', title: '', description: '', category: '', instructor: '', durationWeeks: '', capacity: '', status: 'ACTIVE',
  level: 'Beginner', thumbnailUrl: '', learningOutcomes: '', prerequisites: '', language: 'English' }

// Mirrors the backend CourseRequest validation rules.
function validate(v) {
  const e = {}
  if (!v.code.trim()) e.code = 'Course code is required'
  else if (v.code.trim().length > 20) e.code = 'Code must be at most 20 characters'
  if (!v.title.trim()) e.title = 'Title is required'
  else if (v.title.trim().length > 150) e.title = 'Title must be at most 150 characters'
  if (!v.description.trim()) e.description = 'Description is required'
  else if (v.description.trim().length > 2000) e.description = 'Description must be at most 2000 characters'
  if (!v.category.trim()) e.category = 'Category is required'
  else if (v.category.trim().length > 60) e.category = 'Category must be at most 60 characters'
  if (!v.instructor.trim()) e.instructor = 'Instructor is required'
  else if (v.instructor.trim().length > 100) e.instructor = 'Instructor must be at most 100 characters'
  const weeks = Number(v.durationWeeks)
  if (v.durationWeeks === '' || !Number.isInteger(weeks) || weeks < 1 || weeks > 104) e.durationWeeks = 'Enter a whole number from 1 to 104'
  const cap = Number(v.capacity)
  if (v.capacity === '' || !Number.isInteger(cap) || cap < 1 || cap > 1000) e.capacity = 'Enter a whole number from 1 to 1000'
  return e
}

/**
 * Create (no `course`) or edit (`course` given). Uses courseApi, so it inherits the shared
 * API client, auth header and error handling. Calls onSaved(savedCourse, wasEdit) after success.
 */
export default function CourseForm({ course, onSaved, onCancel }) {
  const editing = Boolean(course)
  const [values, setValues] = useState(editing ? {
    code: course.code, title: course.title, description: course.description, category: course.category,
    instructor: course.instructor, durationWeeks: String(course.durationWeeks), capacity: String(course.capacity), status: course.status,
    level: course.level || 'Beginner', thumbnailUrl: course.thumbnailUrl || '', learningOutcomes: course.learningOutcomes || '',
    prerequisites: course.prerequisites || '', language: course.language || 'English',
  } : EMPTY)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef(null)

  const bind = (field) => ({
    value: values[field], error: errors[field],
    onChange: (e) => setValues((v) => ({ ...v, [field]: e.target.value })),
  })

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    const found = validate(values)
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length) {
      // Keyboard and screen-reader users land on the first problem.
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0)
      return
    }

    const payload = {
      code: values.code.trim(), title: values.title.trim(), description: values.description.trim(),
      category: values.category.trim(), instructor: values.instructor.trim(),
      durationWeeks: Number(values.durationWeeks), capacity: Number(values.capacity), status: values.status,
      level: values.level, thumbnailUrl: values.thumbnailUrl.trim(), learningOutcomes: values.learningOutcomes.trim(),
      prerequisites: values.prerequisites.trim(), language: values.language.trim(),
    }
    setSubmitting(true)
    try {
      const saved = editing ? await courseApi.update(course.id, payload) : await courseApi.create(payload)
      onSaved(saved, editing)
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setServerError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <form className="course-form" ref={formRef} onSubmit={handleSubmit} noValidate>
      <Alert type="error" onClose={() => setServerError('')}>{serverError}</Alert>
      <p className="muted text-sm" style={{ marginBottom: 'var(--sp-4)' }}>Fields marked <span className="req">*</span> are required.</p>

      <fieldset className="form-section" disabled={submitting}>
        <legend className="sr-only">Course information</legend>
        <h3 aria-hidden="true">Course information</h3>
        <div className="form-grid">
          <TextField label="Course code" required maxLength={20} placeholder="e.g. CS101" {...bind('code')} />
          <TextField label="Category" required maxLength={60} placeholder="e.g. Programming" {...bind('category')} />
          <TextField className="span-2" label="Title" required maxLength={150} {...bind('title')} />
          <TextAreaField className="span-2" label="Description" required rows={4} maxLength={2000} {...bind('description')} />
        </div>
      </fieldset>

      <fieldset className="form-section" disabled={submitting}>
        <legend className="sr-only">Delivery and availability</legend>
        <h3 aria-hidden="true">Delivery and availability</h3>
        <div className="form-grid">
          <TextField className="span-2" label="Instructor" required maxLength={100} {...bind('instructor')} />
          <TextField label="Duration (weeks)" required type="number" min="1" max="104" inputMode="numeric" {...bind('durationWeeks')} />
          <TextField label="Capacity (seats)" required type="number" min="1" max="1000" inputMode="numeric" {...bind('capacity')} />
          <SelectField label="Difficulty level" {...bind('level')}>
            <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
          </SelectField>
          <TextField label="Language" maxLength={40} {...bind('language')} />
          <TextField className="span-2" label="Thumbnail image URL" type="url" maxLength={500} {...bind('thumbnailUrl')} />
          <TextAreaField className="span-2" label="Learning outcomes (separate with semicolons)" rows={3} maxLength={4000} {...bind('learningOutcomes')} />
          <TextAreaField className="span-2" label="Prerequisites" rows={2} maxLength={2000} {...bind('prerequisites')} />
          <SelectField className="span-2" label="Status" hint="Only active courses are visible to students." {...bind('status')}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </SelectField>
        </div>
      </fieldset>

      <div className="form-actions">
        <Button type="submit" loading={submitting}>{editing ? 'Save changes' : 'Create course'}</Button>
        {onCancel && <Button variant="secondary" onClick={onCancel} disabled={submitting}>Cancel</Button>}
      </div>
    </form>
  )
}
