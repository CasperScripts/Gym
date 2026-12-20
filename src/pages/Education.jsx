import { BookOpen, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, Page } from '../components/ui'
import { ARTICLES } from '../data/education'

export default function Education() {
  return (
    <Page title="Learn" subtitle="Beginner guides">
      {ARTICLES.map((article) => (
        <Link key={article.id} to={`/education/${article.id}`} className="block">
          <Card className="flex items-center gap-4 transition hover:border-zinc-700">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-forge-500/15 text-forge-400">
              <BookOpen size={22} />
            </div>
            <div className="flex-1">
              <p className="font-semibold">{article.title}</p>
              <p className="text-sm text-zinc-400">{article.summary}</p>
              <p className="mt-1 text-xs text-zinc-500">{article.minutes} min read</p>
            </div>
            <ChevronRight className="text-zinc-600" size={20} />
          </Card>
        </Link>
      ))}
    </Page>
  )
}
