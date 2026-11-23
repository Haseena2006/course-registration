import { useState } from 'react'
import { courseApi } from '../api/courseApi'
import useResource from '../hooks/useResource'
import Alert from './ui/Alert'
import Button from './ui/Button'
import { TextAreaField, TextField } from './ui/Field'

export default function CurriculumManager({ courseId }) {
  const { data, loading, error, reload } = useResource(() => courseApi.curriculum(courseId))
  const [moduleDraft, setModuleDraft] = useState({ title: '', description: '' })
  const [lessonDraft, setLessonDraft] = useState({})
  const [editing, setEditing] = useState(null)
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)

  async function act(action) {
    setBusy(true)
    setActionError('')
    try { await action(); await reload(true) } catch (e) { setActionError(e.message) } finally { setBusy(false) }
  }

  async function createModule(event) {
    event.preventDefault()
    if (!moduleDraft.title.trim()) return
    await act(async () => {
      await courseApi.createModule(courseId, { moduleOrder: (data?.modules?.length || 0) + 1, ...moduleDraft })
      setModuleDraft({ title: '', description: '' })
    })
  }

  async function createLesson(event, module) {
    event.preventDefault()
    const draft = lessonDraft[module.id] || { title: '', description: '', videoUrl: '', content: '' }
    if (!draft.title.trim()) return
    await act(async () => {
      await courseApi.createLesson(module.id, { lessonOrder: module.lessons.length + 1, ...draft })
      setLessonDraft((current) => ({ ...current, [module.id]: { title: '', description: '', videoUrl: '', content: '' } }))
    })
  }

  async function saveEdit(event) {
    event.preventDefault()
    await act(async () => {
      if (editing.type === 'module') await courseApi.updateModule(editing.id, editing.value)
      else await courseApi.updateLesson(editing.id, editing.value)
      setEditing(null)
    })
  }

  if (loading) return <p className="muted">Loading curriculum…</p>
  if (error) return <Alert type="error">{error} <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
  const modules = data?.modules || []

  return <div className="stack">
    <Alert type="error">{actionError}</Alert>
    <p className="muted text-sm">Curriculum changes are saved immediately. External video URLs are links only; CourseHub does not host media.</p>
    {modules.map((module) => <section className="card card-pad stack" key={module.id}>
      {editing?.type === 'module' && editing.id === module.id ? (
        <form className="stack" onSubmit={saveEdit}>
          <TextField label="Module title" required maxLength={150} value={editing.value.title}
            onChange={(e) => setEditing({ ...editing, value: { ...editing.value, title: e.target.value } })} />
          <TextAreaField label="Module description" maxLength={2000} value={editing.value.description || ''}
            onChange={(e) => setEditing({ ...editing, value: { ...editing.value, description: e.target.value } })} />
          <div className="row"><Button type="submit" size="sm" loading={busy}>Save module</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(null)}>Cancel</Button></div>
        </form>
      ) : <div className="row between"><div><span className="eyebrow">Module {module.moduleOrder}</span><h3>{module.title}</h3>
        {module.description && <p className="muted text-sm">{module.description}</p>}</div>
        <div className="row"><Button size="sm" variant="secondary" disabled={busy} onClick={() => setEditing({
          type: 'module', id: module.id, value: { moduleOrder: module.moduleOrder, title: module.title, description: module.description || '' },
        })}>Edit</Button><Button size="sm" variant="secondary" disabled={busy || module.lessons.length > 0}
          onClick={() => act(() => courseApi.removeModule(module.id))}>Delete</Button></div></div>}

      <ol className="lesson-list admin-lesson-list">{module.lessons.map((lesson) => <li key={lesson.id}>
        {editing?.type === 'lesson' && editing.id === lesson.id ? <form className="stack" onSubmit={saveEdit}>
          <TextField label="Lesson title" required maxLength={150} value={editing.value.title}
            onChange={(e) => setEditing({ ...editing, value: { ...editing.value, title: e.target.value } })} />
          <TextAreaField label="Description" maxLength={4000} value={editing.value.description || ''}
            onChange={(e) => setEditing({ ...editing, value: { ...editing.value, description: e.target.value } })} />
          <TextAreaField label="Lesson reading content" maxLength={30000} value={editing.value.content || ''} rows={12}
            onChange={(e) => setEditing({ ...editing, value: { ...editing.value, content: e.target.value } })} />
          <TextField label="External resource URL (optional)" type="url" maxLength={1000} value={editing.value.videoUrl || ''}
            onChange={(e) => setEditing({ ...editing, value: { ...editing.value, videoUrl: e.target.value } })} />
          <div className="row"><Button type="submit" size="sm" loading={busy}>Save lesson</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(null)}>Cancel</Button></div>
        </form> : <><div><strong>{lesson.lessonOrder}. {lesson.title}</strong>
          {lesson.description && <p className="muted text-sm">{lesson.description}</p>}</div>
          <div className="row"><Button size="sm" variant="secondary" disabled={busy} onClick={() => setEditing({
            type: 'lesson', id: lesson.id, value: { lessonOrder: lesson.lessonOrder, title: lesson.title, description: lesson.description || '', videoUrl: lesson.videoUrl || '', content: lesson.content || '' },
          })}>Edit</Button><Button size="sm" variant="secondary" disabled={busy} onClick={() => act(() => courseApi.removeLesson(lesson.id))}>Delete</Button></div></>}
      </li>)}</ol>
      <form className="curriculum-add-form" onSubmit={(event) => createLesson(event, module)}>
        <TextField label="New lesson title" required maxLength={150} value={lessonDraft[module.id]?.title || ''}
          onChange={(e) => setLessonDraft((current) => ({ ...current, [module.id]: { ...current[module.id], title: e.target.value } }))} />
        <TextAreaField label="Lesson reading content" maxLength={30000} rows={6} value={lessonDraft[module.id]?.content || ''}
          onChange={(e) => setLessonDraft((current) => ({ ...current, [module.id]: { ...current[module.id], content: e.target.value } }))} />
        <TextField label="External resource URL (optional)" type="url" maxLength={1000} value={lessonDraft[module.id]?.videoUrl || ''}
          onChange={(e) => setLessonDraft((current) => ({ ...current, [module.id]: { ...current[module.id], videoUrl: e.target.value } }))} />
        <Button type="submit" size="sm" disabled={busy}>Add lesson</Button>
      </form>
    </section>)}
    <form className="card card-pad stack" onSubmit={createModule}>
      <h3>Add module</h3>
      <TextField label="Module title" required maxLength={150} value={moduleDraft.title}
        onChange={(e) => setModuleDraft((current) => ({ ...current, title: e.target.value }))} />
      <TextAreaField label="Description" maxLength={2000} value={moduleDraft.description}
        onChange={(e) => setModuleDraft((current) => ({ ...current, description: e.target.value }))} />
      <Button type="submit" disabled={busy}>Add module</Button>
    </form>
  </div>
}
