import { CheckCircle2, ChevronLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Card, EmptyState, Page } from '../components/ui'
import { getArticle } from '../data/education'

export default function Article() {
  const article = getArticle(useParams().id)

  if (!article) {
    return (
      <Page title="Learn">
        <EmptyState title="Guide not found" />
      </Page>
    )
  }

  return (
    <Page
      title={article.title}
      subtitle={`${article.minutes} min read`}
      action={
        <Link to="/education" className="rounded-full p-2 text-zinc-400 hover:bg-zinc-800" aria-label="Back to guides">
          <ChevronLeft size={22} />
        </Link>
      }
    >
      <Card className="border-forge-500/30 bg-forge-500/10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-forge-300">Key points</p>
        <ul className="space-y-1.5">
          {article.keyPoints.map((point) => (
            <li key={point} className="flex gap-2">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-forge-400" />
              {point}
            </li>
          ))}
        </ul>
      </Card>

      {article.sections.map((section) => (
        <section key={section.heading}>
          <h2 className="mb-2 text-xl font-bold">{section.heading}</h2>
          {section.text?.map((paragraph) => (
            <p key={paragraph} className="mb-3 leading-relaxed text-zinc-300">
              {paragraph}
            </p>
          ))}
          {section.list && (
            <ul className="space-y-2">
              {section.list.map((item) => (
                <li key={item} className="flex gap-2 leading-relaxed text-zinc-300">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-forge-500" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <p className="pt-2 text-xs text-zinc-500">
        General education, not medical advice. If you have an injury or health condition, talk to your GP or a physio.
      </p>
    </Page>
  )
}
