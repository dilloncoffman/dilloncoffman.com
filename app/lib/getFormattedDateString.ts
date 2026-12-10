export default function getFormattedDateString(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return ""

  const day = date.getUTCDate()
  const month = date.toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  })
  const year = date.getUTCFullYear()

  return `${day} ${month}, ${year}`
}
