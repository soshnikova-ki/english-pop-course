import fs from 'node:fs'

const file = 'artifacts/media/2026-12-04/production/state.json'
const state = JSON.parse(fs.readFileSync(file, 'utf8'))
const failed = Object.values(state.speech).filter((item) => item.status === 'error' && item.taskId)
const summary = { recovered: 0, retryWithoutCharge: 0, stillPending: 0, unknown: 0 }
function persist() {
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(state, null, 2))
  fs.renameSync(`${file}.tmp`, file)
}
for (const item of failed) {
  const response = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(item.taskId)}`, {
    headers: { Authorization: `Bearer ${process.env.KIE_API_KEY}` },
  })
  const body = await response.json()
  const task = body.data
  if (task?.state === 'success') {
    item.status = 'created'
    delete item.error
    summary.recovered += 1
  } else if (task?.state === 'fail' && Number(task.creditsConsumed) === 0) {
    delete item.taskId
    item.status = 'review'
    item.error = 'Previous task failed with zero credits consumed; retry with full Eleven v4.'
    summary.retryWithoutCharge += 1
  } else if (task) {
    summary.stillPending += 1
  } else {
    summary.unknown += 1
  }
  persist()
  console.log(`${item.text}: ${task?.state ?? 'unknown'}`)
}
console.log(JSON.stringify(summary, null, 2))
