import { useState, useMemo } from 'react'
import { assignments } from '../data/assignments.js'
import AssignmentCard from './AssignmentCard.jsx'
import styles from './Dashboard.module.css'

const FILTERS = ['All', 'High', 'Medium', 'Low']
const SORT_OPTIONS = ['Due Date', 'Priority', 'Points']

function getDaysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dateStr)
  const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24))
  return diff
}

export default function Dashboard() {
  const [filter, setFilter] = useState('All')
  const [sortBy, setSortBy] = useState('Due Date')
  const [submissions, setSubmissions] = useState({})
  const [completedIds, setCompletedIds] = useState(new Set())
  const [expandedId, setExpandedId] = useState(null)

  const filtered = useMemo(() => {
    let list = assignments.filter((a) => !completedIds.has(a.id))
    if (filter !== 'All') {
      list = list.filter((a) => a.priority.toLowerCase() === filter.toLowerCase())
    }
    if (sortBy === 'Due Date') {
      list = [...list].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    } else if (sortBy === 'Priority') {
      const rank = { high: 0, medium: 1, low: 2 }
      list = [...list].sort((a, b) => rank[a.priority] - rank[b.priority])
    } else if (sortBy === 'Points') {
      list = [...list].sort((a, b) => b.points - a.points)
    }
    return list
  }, [filter, sortBy, completedIds])

  const completed = useMemo(
    () => assignments.filter((a) => completedIds.has(a.id)),
    [completedIds]
  )

  function handleUpload(id, file) {
    setSubmissions((prev) => ({ ...prev, [id]: file }))
  }

  function handleComplete(id) {
    setCompletedIds((prev) => new Set([...prev, id]))
    if (expandedId === id) setExpandedId(null)
  }

  const overdue = filtered.filter((a) => getDaysUntil(a.dueDate) < 0).length
  const dueToday = filtered.filter((a) => getDaysUntil(a.dueDate) === 0).length
  const upcoming = filtered.filter((a) => getDaysUntil(a.dueDate) > 0).length

  return (
    <div className={styles.wrapper}>
      {/* ---- Header ---- */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerLeft}>
            <span className={styles.wavingEmoji}>👋</span>
            <div>
              <h1 className={styles.title}>My Homework Dashboard</h1>
              <p className={styles.subtitle}>Stay on top of your assignments – you got this! 💪</p>
            </div>
          </div>
          <div className={styles.statsRow}>
            <div className={`${styles.statBadge} ${styles.statOverdue}`}>
              🔥 {overdue} Overdue
            </div>
            <div className={`${styles.statBadge} ${styles.statToday}`}>
              ⏰ {dueToday} Due Today
            </div>
            <div className={`${styles.statBadge} ${styles.statUpcoming}`}>
              📅 {upcoming} Upcoming
            </div>
            <div className={`${styles.statBadge} ${styles.statDone}`}>
              ✅ {completed.length} Done
            </div>
          </div>
        </div>
      </header>

      {/* ---- Controls ---- */}
      <div className={styles.controls}>
        <div className={styles.filterGroup}>
          <span className={styles.controlLabel}>Priority:</span>
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className={styles.sortGroup}>
          <span className={styles.controlLabel}>Sort by:</span>
          {SORT_OPTIONS.map((s) => (
            <button
              key={s}
              className={`${styles.filterBtn} ${sortBy === s ? styles.active : ''}`}
              onClick={() => setSortBy(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* ---- Assignment Cards ---- */}
      <main className={styles.cardGrid}>
        {filtered.length === 0 && (
          <div className={styles.emptyState}>
            <span className={styles.emptyEmoji}>🎉</span>
            <p>No assignments here – great job!</p>
          </div>
        )}
        {filtered.map((assignment) => (
          <AssignmentCard
            key={assignment.id}
            assignment={assignment}
            submission={submissions[assignment.id]}
            isExpanded={expandedId === assignment.id}
            onToggle={() =>
              setExpandedId((prev) => (prev === assignment.id ? null : assignment.id))
            }
            onUpload={(file) => handleUpload(assignment.id, file)}
            onComplete={() => handleComplete(assignment.id)}
            daysUntil={getDaysUntil(assignment.dueDate)}
          />
        ))}
      </main>

      {/* ---- Completed Section ---- */}
      {completed.length > 0 && (
        <section className={styles.completedSection}>
          <h2 className={styles.completedTitle}>✅ Completed Assignments ({completed.length})</h2>
          <div className={styles.completedList}>
            {completed.map((a) => (
              <div key={a.id} className={styles.completedItem}>
                <span className={styles.completedEmoji}>{a.emoji}</span>
                <span className={styles.completedName}>{a.title}</span>
                <span className={styles.completedSubject}>{a.subject}</span>
                {submissions[a.id] && (
                  <span className={styles.submittedBadge}>📎 {submissions[a.id].name}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
