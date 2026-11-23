import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronRight, Circle, PanelLeftClose } from 'lucide-react'
import { courseApi } from '../../api/courseApi'
import { learningApi } from '../../api/learningApi'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

function LessonContent({ value }) {
  const lines = (value || 'The instructor is preparing this lesson content.').split('\n')
  const output = []
  let code = []
  let inCode = false
  lines.forEach((line, index) => {
    if (line.startsWith('```')) {
      if (inCode) { output.push(<pre className="lesson-code" key={`code-${index}`}><code>{code.join('\n')}</code></pre>); code = [] }
      inCode = !inCode
      return
    }
    if (inCode) { code.push(line); return }
    if (!line.trim()) return
    if (line.startsWith('# ')) output.push(<h2 key={index}>{line.slice(2)}</h2>)
    else if (line.startsWith('## ')) output.push(<h3 key={index}>{line.slice(3)}</h3>)
    else if (line.startsWith('- ')) output.push(<li className="lesson-bullet" key={index}>{line.slice(2)}</li>)
    else if (/^\d+\. /.test(line)) output.push(<li className="lesson-number" key={index}>{line.replace(/^\d+\. /, '')}</li>)
    else output.push(<p key={index}>{line}</p>)
  })
  if (inCode && code.length) output.push(<pre className="lesson-code" key="code-final"><code>{code.join('\n')}</code></pre>)
  return <div className="lesson-rich-content">{output}</div>
}

export default function StudentLessonPage() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [modules, setModules] = useState([])
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [expanded, setExpanded] = useState({})

  async function load() {
    setLoading(true); setError('')
    try {
      const [courseData, curriculumData, progressData] = await Promise.all([
        courseApi.get(courseId), courseApi.curriculum(courseId), learningApi.progress(courseId),
      ])
      setCourse(courseData)
      setModules(curriculumData.modules || [])
      setProgress(progressData)
      setExpanded((current) => Object.keys(current).length ? current : Object.fromEntries((curriculumData.modules || []).map((m) => [m.id, true])))
    } catch (e) { setError(e.message || 'Unable to load this lesson.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [courseId])

  const lessons = useMemo(() => modules.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, module }))), [modules])
  const currentIndex = lessons.findIndex((lesson) => String(lesson.id) === String(lessonId))
  const current = currentIndex >= 0 ? lessons[currentIndex] : lessons[0]
  const completed = new Set(progress?.completedLessonIds || [])
  const previous = currentIndex > 0 ? lessons[currentIndex - 1] : null
  const next = currentIndex >= 0 && currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null

  useEffect(() => {
    if (!loading && current && String(current.id) !== String(lessonId)) navigate(`/learn/${courseId}/${current.id}`, { replace: true })
  }, [loading, current?.id, lessonId, courseId, navigate])

  async function completeAndContinue() {
    if (!current) return
    setBusy(true)
    try {
      const updated = await learningApi.completeLesson(current.id)
      setProgress(updated)
      if (next) navigate(`/learn/${courseId}/${next.id}`)
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  if (loading) return <Spinner label="Opening your lesson..." />
  if (error && !course) return <main className="container page-body"><Alert type="error">{error}</Alert><Button to="/dashboard">Back to dashboard</Button></main>
  if (!current) return <main className="container page-body"><Alert type="info">This course does not have lessons yet.</Alert><Button to={`/courses/${courseId}`}>Back to course</Button></main>

  return <main className={`lesson-workspace ${sidebarOpen ? '' : 'lesson-sidebar-hidden'}`}>
    <header className="lesson-topbar">
      <Link to={`/courses/${courseId}`} className="lesson-brand-back"><ArrowLeft size={17}/> <span>Course overview</span></Link>
      <div className="lesson-top-course"><BookOpen size={17}/><strong>{course?.title}</strong></div>
      <button className="lesson-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle curriculum"><PanelLeftClose size={18}/></button>
    </header>
    <div className="lesson-layout">
      {sidebarOpen && <aside className="lesson-syllabus">
        <div className="lesson-syllabus-head"><span>YOUR CURRICULUM</span><strong>{lessons.length} lessons</strong></div>
        <div className="lesson-progress-summary"><div className="row between"><span>Course progress</span><strong>{progress?.percentComplete || 0}%</strong></div><div className="meter"><span style={{ width: `${progress?.percentComplete || 0}%` }}/></div><small>{progress?.completedLessons || 0} of {progress?.totalLessons || lessons.length} completed</small></div>
        {modules.map((module) => <section className="lesson-module-nav" key={module.id}>
          <button className="lesson-module-toggle" onClick={() => setExpanded((v) => ({ ...v, [module.id]: !v[module.id] }))}>
            {expanded[module.id] ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}<span><b>Module {module.moduleOrder}</b><strong>{module.title}</strong></span><small>{module.lessons.length}</small>
          </button>
          {expanded[module.id] && <div className="lesson-nav-items">{module.lessons.map((lesson) => {
            const isCurrent = String(lesson.id) === String(current.id)
            const isDone = completed.has(lesson.id)
            return <button key={lesson.id} className={`lesson-nav-item ${isCurrent ? 'is-current' : ''}`} onClick={() => navigate(`/learn/${courseId}/${lesson.id}`)}>
              {isDone ? <CheckCircle2 size={15}/> : <Circle size={15}/>}<span>{lesson.title}</span>
            </button>
          })}</div>}
        </section>)}
      </aside>}
      <section className="lesson-reading-area">
        <div className="lesson-reading-inner">
          <div className="lesson-breadcrumb">{course?.title} <ChevronRight size={13}/> {current.module.title}</div>
          <div className="lesson-heading"><span className="eyebrow">LESSON {currentIndex + 1} OF {lessons.length}</span><h1>{current.title}</h1><p>{current.description || 'Read through this lesson, explore the examples, and complete the practice questions.'}</p></div>
          <LessonContent value={current.content || current.description}/>
          <div className="lesson-end-note"><CheckCircle2 size={18}/><span>Take a moment to review the key ideas before moving on.</span></div>
          <div className="lesson-bottom-nav">
            {previous ? <Button variant="secondary" onClick={() => navigate(`/learn/${courseId}/${previous.id}`)} icon={ArrowLeft}>Previous lesson</Button> : <span/>}
            <div className="lesson-next-actions">
              {!completed.has(current.id) && <Button onClick={completeAndContinue} loading={busy}>{next ? 'Complete lesson' : 'Complete lesson'}</Button>}
              {next && <Button variant="secondary" onClick={() => navigate(`/learn/${courseId}/${next.id}`)} iconRight={ArrowRight}>Next lesson</Button>}
              {!next && completed.has(current.id) && <Button to="/dashboard?tab=learning">Back to my learning</Button>}
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
}
