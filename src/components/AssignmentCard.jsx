import { useRef } from 'react'
import styles from './AssignmentCard.module.css'

const PRIORITY_COLORS = {
  high: '#FF6B6B',
  medium: '#FFA94D',
  low: '#74C69D',
}

const PRIORITY_LABELS = {
  high: '🔴 High',
  medium: '🟠 Medium',
  low: '🟢 Low',
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

function getDueBadge(days) {
  if (days < 0) return { text: `${Math.abs(days)}d overdue`, cls: 'overdue' }
  if (days === 0) return { text: 'Due today!', cls: 'today' }
  if (days === 1) return { text: 'Due tomorrow', cls: 'soon' }
  if (days <= 3) return { text: `${days} days left`, cls: 'soon' }
  return { text: `${days} days left`, cls: 'comfortable' }
}

export default function AssignmentCard({
  assignment,
  submission,
  isExpanded,
  onToggle,
  onUpload,
  onComplete,
  daysUntil,
}) {
  const fileRef = useRef(null)
  const dueBadge = getDueBadge(daysUntil)

  function handleFileChange(e) {
    const file = e.target.files[0]
    if (file) onUpload(file)
  }

  return (
    <div
      className={`${styles.card} ${isExpanded ? styles.expanded : ''}`}
      style={{ '--card-color': assignment.color }}
    >
      {/* ---- Card Header ---- */}
      <div className={styles.cardHeader} onClick={onToggle} role="button" tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onToggle()}>
        <div className={styles.subjectRow}>
          <span className={styles.emoji}>{assignment.emoji}</span>
          <span className={styles.subject}>{assignment.subject}</span>
          <span className={`${styles.priorityBadge}`}
            style={{ background: PRIORITY_COLORS[assignment.priority] }}>
            {PRIORITY_LABELS[assignment.priority]}
          </span>
        </div>
        <h3 className={styles.cardTitle}>{assignment.title}</h3>

        <div className={styles.metaRow}>
          <span className={`${styles.dueBadge} ${styles[dueBadge.cls]}`}>
            📅 {formatDate(assignment.dueDate)} · {dueBadge.text}
          </span>
          <span className={styles.points}>⭐ {assignment.points} pts</span>
          <span className={styles.expandIcon}>{isExpanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* ---- Expanded Details ---- */}
      {isExpanded && (
        <div className={styles.cardBody}>
          {/* Problem Statement */}
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>📝 Problem Statement</h4>
            <p className={styles.description}>{assignment.description}</p>
          </div>

          {/* Upload Section */}
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>📤 Submit Assignment</h4>
            {submission ? (
              <div className={styles.uploadedBox}>
                <span className={styles.uploadedIcon}>✅</span>
                <div>
                  <p className={styles.uploadedName}>{submission.name}</p>
                  <p className={styles.uploadedSize}>
                    {(submission.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  className={styles.reuploadBtn}
                  onClick={() => fileRef.current.click()}
                >
                  Replace
                </button>
              </div>
            ) : (
              <div
                className={styles.uploadZone}
                onClick={() => fileRef.current.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const file = e.dataTransfer.files[0]
                  if (file) onUpload(file)
                }}
              >
                <span className={styles.uploadIcon}>📁</span>
                <p className={styles.uploadText}>
                  Drag & drop your file here, or <strong>click to browse</strong>
                </p>
                <p className={styles.uploadHint}>PDF, DOC, DOCX, JPG, PNG accepted</p>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              className={styles.hiddenInput}
              onChange={handleFileChange}
            />
          </div>

          {/* Mark Complete */}
          <button
            className={`${styles.completeBtn} ${submission ? styles.completeBtnReady : ''}`}
            onClick={onComplete}
          >
            {submission ? '🎉 Mark as Complete & Submit!' : '✔ Mark as Complete'}
          </button>
        </div>
      )}
    </div>
  )
}
