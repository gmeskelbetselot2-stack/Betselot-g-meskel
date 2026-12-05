import { useState } from 'react'
import { Check, CheckCircle2, ChevronDown, Clock3, Lightbulb } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import { useAppData } from '../context/AppData.jsx'
import { CATEGORIES, LESSONS } from '../data/lessons.js'

export default function Lessons() {
  const { lessonProgress, saveLesson } = useAppData()
  const [category, setCategory] = useState('All')
  const [openId, setOpenId] = useState(null)
  const [error, setError] = useState(null)

  const filtered =
    category === 'All' ? LESSONS : LESSONS.filter((lesson) => lesson.category === category)
  const completedCount = LESSONS.filter(
    (lesson) => (lessonProgress[lesson.id]?.length || 0) === lesson.steps.length
  ).length
  const totalSteps = LESSONS.reduce((sum, lesson) => sum + lesson.steps.length, 0)
  const doneSteps = LESSONS.reduce(
    (sum, lesson) => sum + (lessonProgress[lesson.id]?.length || 0),
    0
  )
  const percent = Math.round((doneSteps / totalSteps) * 100)

  const update = async (lesson, steps) => {
    try {
      await saveLesson(lesson.id, steps)
      setError(null)
    } catch (err) {
      setError(err.message)
    }
  }

  const toggleStep = (lesson, index) => {
    const current = lessonProgress[lesson.id] || []
    const next = current.includes(index)
      ? current.filter((item) => item !== index)
      : [...current, index].sort((a, b) => a - b)
    update(lesson, next)
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Curriculum"
        title="Lessons"
        subtitle="Short, focused lessons that build technique, rhythm, and ear."
      />

      <section className="card lesson-overview">
        <div>
          <p className="eyebrow">Your progress</p>
          <h2>
            {completedCount} of {LESSONS.length} lessons complete
          </h2>
        </div>
        <div className="lesson-overview__bar">
          <div className="progress progress--lg">
            <span style={{ width: `${percent}%` }} />
          </div>
          <span>
            {doneSteps} of {totalSteps} steps · {percent}%
          </span>
        </div>
      </section>

      {error && <div className="notice notice--error">{error}</div>}

      <div className="chips" role="group" aria-label="Filter lessons by category">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            className={`chip ${category === item ? 'chip--active' : ''}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="lessons-grid">
        {filtered.map((lesson) => {
          const done = lessonProgress[lesson.id] || []
          const isComplete = done.length === lesson.steps.length
          const isOpen = openId === lesson.id
          const stepPercent = Math.round((done.length / lesson.steps.length) * 100)

          return (
            <article key={lesson.id} className={`card lesson ${isComplete ? 'lesson--complete' : ''}`}>
              <div className="lesson__top">
                <div className="lesson__pills">
                  <span className="pill">{lesson.category}</span>
                  <span className="pill pill--level">{lesson.level}</span>
                </div>
                {isComplete ? (
                  <span className="lesson__done">
                    <CheckCircle2 size={16} /> Complete
                  </span>
                ) : (
                  <span className="lesson__time">
                    <Clock3 size={14} /> {lesson.minutes} min
                  </span>
                )}
              </div>

              <h3>{lesson.title}</h3>
              <p className="lesson__desc">{lesson.description}</p>

              <div className="lesson__progress">
                <div className="progress">
                  <span style={{ width: `${stepPercent}%` }} />
                </div>
                <span>
                  {done.length} of {lesson.steps.length} steps
                </span>
              </div>

              <div className="lesson__foot">
                <button
                  className="text-link"
                  onClick={() => setOpenId(isOpen ? null : lesson.id)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? 'Hide steps' : 'View steps'}
                  <ChevronDown size={16} className={`chevron ${isOpen ? 'is-open' : ''}`} />
                </button>

                {isComplete ? (
                  <button className="btn btn--soft btn--sm" onClick={() => update(lesson, [])}>
                    Reset
                  </button>
                ) : (
                  <button
                    className="btn btn--soft btn--sm"
                    onClick={() => update(lesson, lesson.steps.map((_, index) => index))}
                  >
                    Mark all done
                  </button>
                )}
              </div>

              {isOpen && (
                <div className="lesson__steps">
                  <p className="lesson__tip">
                    <Lightbulb size={16} />
                    <span>{lesson.tip}</span>
                  </p>
                  <ol>
                    {lesson.steps.map((step, index) => {
                      const checked = done.includes(index)
                      return (
                        <li key={index}>
                          <button
                            className={`step ${checked ? 'step--done' : ''}`}
                            onClick={() => toggleStep(lesson, index)}
                            aria-pressed={checked}
                          >
                            <span className="step__check">
                              {checked ? <Check size={14} /> : index + 1}
                            </span>
                            <span>{step}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              )}
            </article>
          )
        })}
      </section>
    </div>
  )
}
