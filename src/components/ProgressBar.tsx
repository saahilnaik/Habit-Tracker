type Props = {
  completed: number
  total: number
  goalPercent: number
}

export function ProgressBar({ completed, total, goalPercent }: Props) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100)
  const aboveGoal = percent >= goalPercent

  return (
    <div className="progress-wrap">
      <div className="progress-bg">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
        <div className="progress-goal-tick" style={{ left: `${goalPercent}%` }} />
      </div>
      <div className="progress-label">
        <span>// goal: {goalPercent}%</span>
        <span className={`pct ${aboveGoal ? 'pct--above' : 'pct--below'}`}>
          {percent}% [{completed}/{total}]
        </span>
      </div>
    </div>
  )
}
