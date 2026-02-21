'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { FiSearch, FiBook, FiSettings, FiBookmark, FiCopy, FiDownload, FiX, FiPlus, FiLoader, FiAlertCircle, FiTrash2, FiExternalLink, FiTag, FiCheck, FiChevronRight } from 'react-icons/fi'

// ─── Constants ──────────────────────────────────────────────────────
const AGENT_ID = '699965650fc64800c899bc9a'

// ─── Types ──────────────────────────────────────────────────────────
interface PaperData {
  title?: string
  authors?: string
  abstract?: string
  categories?: string
  date?: string
  arxiv_id?: string
  url?: string
  key_findings?: string[]
  methodology?: string
  citations?: string
  topic_category?: string
  relevance_score?: string
  objective?: string
  summary?: string
  formatted_citation?: string
  savedAt?: string
}

interface ResearchReport {
  query?: string
  total_papers?: string
  topic_categories?: string[]
  papers?: PaperData[]
}

// ─── Sample Data ────────────────────────────────────────────────────
const SAMPLE_REPORT: ResearchReport = {
  query: 'lean startup methodology',
  total_papers: '5',
  topic_categories: ['Entrepreneurship', 'Innovation Management', 'Business Strategy'],
  papers: [
    {
      title: 'Lean Startup Methodology: A Systematic Review and Framework',
      authors: 'Chen, L., Martinez, R., Yamamoto, K.',
      abstract: 'This paper provides a comprehensive systematic review of the lean startup methodology, analyzing 127 empirical studies published between 2011 and 2024. We propose a unified framework that integrates customer development, validated learning, and iterative product design into a cohesive model applicable across diverse industry contexts.',
      categories: 'cs.CY, econ.GN',
      date: '2024-08-15',
      arxiv_id: '2408.09234',
      url: 'https://arxiv.org/abs/2408.09234',
      key_findings: [
        'Lean startup adoption increases product-market fit probability by 34%',
        'Customer discovery phase is the most critical success factor',
        'Pivoting frequency correlates positively with long-term venture success',
        'Digital-native startups benefit more from lean methodology than hardware ventures'
      ],
      methodology: 'Systematic literature review with meta-analysis across 127 empirical studies, using both quantitative and qualitative synthesis methods.',
      citations: '45',
      topic_category: 'Entrepreneurship',
      relevance_score: '9',
      objective: 'To synthesize existing research on lean startup methodology and propose a unified framework for practitioners and researchers.',
      summary: 'A comprehensive review finding that lean startup methodology significantly improves venture outcomes, particularly in digital-native contexts. The paper proposes a three-phase framework integrating customer development, validated learning, and iterative design.',
      formatted_citation: 'Chen, L., Martinez, R., & Yamamoto, K. (2024). Lean Startup Methodology: A Systematic Review and Framework. arXiv:2408.09234.'
    },
    {
      title: 'Minimum Viable Products in Deep Tech: Adapting Lean Principles',
      authors: "Patel, S., O'Brien, M.",
      abstract: 'We examine how lean startup principles, specifically the concept of minimum viable products (MVPs), can be adapted for deep technology ventures where product development cycles are inherently longer and more capital-intensive. Through case studies of 23 deep tech startups, we identify modification strategies that preserve the core benefits of lean methodology.',
      categories: 'cs.CY, cs.SE',
      date: '2024-06-22',
      arxiv_id: '2406.14567',
      url: 'https://arxiv.org/abs/2406.14567',
      key_findings: [
        'Traditional MVP concepts require significant adaptation for deep tech',
        'Simulation-based MVPs can substitute for physical prototypes',
        'Staged validation reduces capital requirements by up to 40%'
      ],
      methodology: 'Multiple case study analysis of 23 deep tech startups across biotech, cleantech, and advanced materials sectors.',
      citations: '28',
      topic_category: 'Innovation Management',
      relevance_score: '8',
      objective: 'To explore how minimum viable product concepts can be meaningfully adapted for deep technology ventures.',
      summary: 'An exploration of MVP adaptation strategies for deep tech ventures, finding that simulation-based approaches and staged validation can effectively translate lean principles to capital-intensive domains.',
      formatted_citation: "Patel, S. & O'Brien, M. (2024). Minimum Viable Products in Deep Tech: Adapting Lean Principles. arXiv:2406.14567."
    },
    {
      title: 'Validated Learning at Scale: Enterprise Lean Startup Implementation',
      authors: 'Johansson, E., Kim, H., Santos, D.',
      abstract: 'This study investigates the implementation of lean startup methodology in large enterprises, focusing on the tension between organizational inertia and the agility required for validated learning. We analyze adoption patterns in 15 Fortune 500 companies and identify key success factors and common failure modes.',
      categories: 'cs.CY, cs.SE',
      date: '2024-03-10',
      arxiv_id: '2403.06789',
      url: 'https://arxiv.org/abs/2403.06789',
      key_findings: [
        'Executive sponsorship is the strongest predictor of enterprise lean success',
        'Separate innovation units outperform embedded teams by 2.3x',
        'Metrics alignment between lean teams and corporate KPIs remains the top challenge'
      ],
      methodology: 'Mixed-methods study combining survey data from 312 innovation managers with deep-dive case studies in 15 Fortune 500 organizations.',
      citations: '62',
      topic_category: 'Business Strategy',
      relevance_score: '7',
      objective: 'To understand the challenges and success factors of implementing lean startup methodology within large enterprise organizations.',
      summary: 'Reveals that enterprise lean startup implementation succeeds best with dedicated innovation units, executive sponsorship, and carefully aligned metrics between lean teams and corporate objectives.',
      formatted_citation: 'Johansson, E., Kim, H., & Santos, D. (2024). Validated Learning at Scale: Enterprise Lean Startup Implementation. arXiv:2403.06789.'
    },
    {
      title: 'Customer Discovery in B2B SaaS: Lean Methodology Applications',
      authors: 'Wright, A., Fernandez, C.',
      abstract: 'We examine customer discovery practices in B2B SaaS startups through the lens of lean startup methodology, analyzing how founders conduct problem-solution fit interviews, design experiments, and interpret market signals in enterprise software contexts.',
      categories: 'cs.SE, cs.CY',
      date: '2024-01-18',
      arxiv_id: '2401.11234',
      url: 'https://arxiv.org/abs/2401.11234',
      key_findings: [
        'B2B customer discovery requires 3-5x longer validation cycles than B2C',
        'Multi-stakeholder interviews yield more actionable insights than single-contact approaches',
        'Pilot programs serve as more effective MVPs than feature-limited products in enterprise contexts'
      ],
      methodology: 'Longitudinal study tracking 40 B2B SaaS startups over 18 months, with bi-monthly founder interviews and outcome tracking.',
      citations: '19',
      topic_category: 'Entrepreneurship',
      relevance_score: '8',
      objective: 'To analyze customer discovery best practices specific to B2B SaaS ventures using lean startup methodology.',
      summary: 'A longitudinal study finding that B2B SaaS startups benefit from extended validation cycles and multi-stakeholder interview approaches, with pilot programs serving as more effective MVPs than feature-limited products.',
      formatted_citation: 'Wright, A. & Fernandez, C. (2024). Customer Discovery in B2B SaaS: Lean Methodology Applications. arXiv:2401.11234.'
    },
    {
      title: 'Pivot or Persevere: Decision Frameworks in Lean Entrepreneurship',
      authors: 'Nakamura, T., Okonkwo, I., Rossi, P.',
      abstract: 'This paper develops a quantitative decision framework for the critical pivot or persevere decision in lean startup methodology. Using data from 200 startup trajectories, we build and validate a predictive model that identifies optimal pivot timing based on customer engagement metrics, revenue signals, and market feedback patterns.',
      categories: 'cs.CY, stat.ML',
      date: '2023-11-05',
      arxiv_id: '2311.03456',
      url: 'https://arxiv.org/abs/2311.03456',
      key_findings: [
        'Optimal pivot windows typically occur at 4-6 month intervals',
        'Customer engagement decline over 3 consecutive sprints is the strongest pivot signal',
        'Startups that pivot based on data-driven frameworks have 2.1x higher survival rates'
      ],
      methodology: 'Quantitative analysis of 200 startup trajectories with machine learning classification models for pivot prediction, validated through holdout testing.',
      citations: '37',
      topic_category: 'Business Strategy',
      relevance_score: '9',
      objective: 'To develop a data-driven decision framework for the pivot-or-persevere decision in lean startup ventures.',
      summary: 'Introduces a quantitative framework for pivot timing decisions, demonstrating that data-driven pivot approaches yield significantly higher survival rates. Key signals include customer engagement decline patterns and revenue trajectory analysis.',
      formatted_citation: 'Nakamura, T., Okonkwo, I., & Rossi, P. (2023). Pivot or Persevere: Decision Frameworks in Lean Entrepreneurship. arXiv:2311.03456.'
    }
  ]
}

// ─── ErrorBoundary ──────────────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-none text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Markdown Renderer ──────────────────────────────────────────────
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ─── Relevance Score Bar ────────────────────────────────────────────
function RelevanceBar({ score }: { score: string | undefined }) {
  const numScore = parseInt(score ?? '0') || 0
  const clampedScore = Math.min(10, Math.max(0, numScore))
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 bg-muted rounded-none overflow-hidden">
        <div
          className="h-full bg-foreground transition-all duration-500"
          style={{ width: `${clampedScore * 10}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground font-mono">{clampedScore}/10</span>
    </div>
  )
}

// ─── Skeleton Cards ─────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="border border-border p-6 space-y-3 animate-pulse">
      <div className="h-5 bg-muted rounded-none w-3/4" />
      <div className="h-3 bg-muted rounded-none w-1/2" />
      <div className="flex gap-2">
        <div className="h-5 bg-muted rounded-none w-24" />
        <div className="h-5 bg-muted rounded-none w-16" />
      </div>
      <div className="h-3 bg-muted rounded-none w-full" />
      <div className="h-3 bg-muted rounded-none w-5/6" />
    </div>
  )
}

// ─── Paper Card Component ───────────────────────────────────────────
function PaperCard({
  paper,
  isSaved,
  onSave,
  onRemove,
  copiedId,
  onCopy,
  onExport,
}: {
  paper: PaperData
  isSaved: boolean
  onSave: (paper: PaperData) => void
  onRemove: (arxivId: string) => void
  copiedId: string | null
  onCopy: (paper: PaperData) => void
  onExport: (paper: PaperData) => void
}) {
  const paperId = paper?.arxiv_id ?? 'unknown'
  const isCopied = copiedId === paperId

  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value={paperId} className="border border-border rounded-none">
        <div className="p-6 pb-0">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1 min-w-0">
              <AccordionTrigger className="p-0 hover:no-underline text-left [&>svg]:ml-2">
                <h3 className="font-serif font-bold text-base leading-snug pr-2">
                  {paper?.title ?? 'Untitled Paper'}
                </h3>
              </AccordionTrigger>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{paper?.authors ?? 'Unknown authors'}</p>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {paper?.topic_category && (
              <Badge className="bg-[hsl(0,80%,45%)] text-white border-0 rounded-none text-xs font-medium">
                {paper.topic_category}
              </Badge>
            )}
            {paper?.date && (
              <span className="text-xs text-muted-foreground font-mono">{paper.date}</span>
            )}
            {paper?.citations && (
              <span className="text-xs text-muted-foreground">{paper.citations} citations</span>
            )}
          </div>
          <RelevanceBar score={paper?.relevance_score} />
          <p className="text-sm text-muted-foreground mt-3 mb-4 line-clamp-2 leading-relaxed">
            {paper?.summary ?? paper?.abstract ?? 'No summary available.'}
          </p>
          <div className="flex items-center gap-1 mb-4">
            {!isSaved ? (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-none h-8 px-2 text-muted-foreground hover:text-foreground"
                onClick={(e) => { e.stopPropagation(); onSave(paper) }}
                title="Save to Library"
              >
                <FiBookmark className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-none h-8 px-2 text-[hsl(0,80%,45%)] hover:text-foreground"
                onClick={(e) => { e.stopPropagation(); onRemove(paperId) }}
                title="Remove from Library"
              >
                <FiTrash2 className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="rounded-none h-8 px-2 text-muted-foreground hover:text-foreground"
              onClick={(e) => { e.stopPropagation(); onCopy(paper) }}
              title="Copy Citation"
            >
              {isCopied ? <FiCheck className="w-4 h-4 text-green-600" /> : <FiCopy className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-none h-8 px-2 text-muted-foreground hover:text-foreground"
              onClick={(e) => { e.stopPropagation(); onExport(paper) }}
              title="Export Summary"
            >
              <FiDownload className="w-4 h-4" />
            </Button>
            {paper?.url && (
              <a
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-8 px-2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={(e) => e.stopPropagation()}
                title="View on ArXiv"
              >
                <FiExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
        <AccordionContent className="px-6 pb-6 pt-0">
          <Separator className="mb-6" />
          <div className="space-y-6">
            {paper?.objective && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Objective</h4>
                <p className="text-sm leading-relaxed">{paper.objective}</p>
              </div>
            )}
            {Array.isArray(paper?.key_findings) && paper.key_findings.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Key Findings</h4>
                <ul className="space-y-1.5">
                  {paper.key_findings.map((finding, idx) => (
                    <li key={idx} className="text-sm flex items-start gap-2">
                      <FiChevronRight className="w-3 h-3 mt-1.5 flex-shrink-0 text-[hsl(0,80%,45%)]" />
                      <span className="leading-relaxed">{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {paper?.methodology && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Methodology</h4>
                <p className="text-sm leading-relaxed">{paper.methodology}</p>
              </div>
            )}
            {paper?.abstract && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Abstract</h4>
                <p className="text-sm leading-relaxed text-muted-foreground">{paper.abstract}</p>
              </div>
            )}
            {(paper?.formatted_citation || paper?.citations) && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Citation</h4>
                <div className="bg-muted border border-border p-4">
                  <p className="text-sm font-mono leading-relaxed">{paper?.formatted_citation ?? ''}</p>
                </div>
              </div>
            )}
            {paper?.arxiv_id && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">arXiv:{paper.arxiv_id}</span>
                {paper?.categories && (
                  <>
                    <span>|</span>
                    <span>{paper.categories}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

// ─── Dashboard Section ──────────────────────────────────────────────
function DashboardSection({
  searchQuery,
  setSearchQuery,
  scopeTags,
  setScopeTags,
  scopeInput,
  setScopeInput,
  isLoading,
  error,
  papers,
  researchReport,
  elapsedSeconds,
  defaultScopes,
  handleRunResearch,
  groupedPapers,
  isPaperSaved,
  savePaper,
  removePaper,
  copiedId,
  copyCitation,
  exportSummary,
}: {
  searchQuery: string
  setSearchQuery: (v: string) => void
  scopeTags: string[]
  setScopeTags: React.Dispatch<React.SetStateAction<string[]>>
  scopeInput: string
  setScopeInput: (v: string) => void
  isLoading: boolean
  error: string | null
  papers: PaperData[]
  researchReport: ResearchReport | null
  elapsedSeconds: number
  defaultScopes: string[]
  handleRunResearch: () => void
  groupedPapers: Record<string, PaperData[]>
  isPaperSaved: (id: string | undefined) => boolean
  savePaper: (paper: PaperData) => void
  removePaper: (id: string) => void
  copiedId: string | null
  copyCitation: (paper: PaperData) => void
  exportSummary: (paper: PaperData) => void
}) {
  const addScopeTag = () => {
    const trimmed = scopeInput.trim()
    if (trimmed && !scopeTags.includes(trimmed)) {
      setScopeTags(prev => [...prev, trimmed])
    }
    setScopeInput('')
  }

  const removeScopeTag = (tag: string) => {
    setScopeTags(prev => prev.filter(t => t !== tag))
  }

  return (
    <div className="space-y-8">
      {/* Search Input */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g., lean startup methodology"
              className="h-14 pl-12 text-base rounded-none border-border font-sans"
              onKeyDown={(e) => { if (e.key === 'Enter' && !isLoading) handleRunResearch() }}
              disabled={isLoading}
            />
          </div>
          <Button
            onClick={handleRunResearch}
            disabled={isLoading || !searchQuery.trim()}
            className="h-14 px-8 rounded-none font-sans text-base font-medium"
          >
            {isLoading ? (
              <>
                <FiLoader className="w-4 h-4 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              'Run Research'
            )}
          </Button>
        </div>

        {/* Scope Tags Input */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Research Scope</Label>
          <div className="flex gap-2">
            <Input
              value={scopeInput}
              onChange={(e) => setScopeInput(e.target.value)}
              placeholder="Add a domain tag (e.g., machine learning)"
              className="h-9 text-sm rounded-none"
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addScopeTag() } }}
              disabled={isLoading}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={addScopeTag}
              disabled={!scopeInput.trim()}
              className="rounded-none h-9 px-3"
            >
              <FiPlus className="w-3 h-3" />
            </Button>
          </div>
          {/* Default scopes suggestion */}
          {defaultScopes.length > 0 && scopeTags.length === 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              <span className="text-xs text-muted-foreground">Suggested:</span>
              {defaultScopes.map(scope => (
                <button
                  key={scope}
                  onClick={() => { if (!scopeTags.includes(scope)) setScopeTags(prev => [...prev, scope]) }}
                  className="text-xs text-muted-foreground hover:text-foreground underline transition-colors"
                >
                  {scope}
                </button>
              ))}
            </div>
          )}
          {scopeTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-1">
              {scopeTags.map(tag => (
                <Badge key={tag} variant="outline" className="rounded-none text-xs font-normal py-1 px-2 gap-1">
                  <FiTag className="w-3 h-3" />
                  {tag}
                  <button onClick={() => removeScopeTag(tag)} className="ml-0.5 hover:text-[hsl(0,80%,45%)] transition-colors">
                    <FiX className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-muted-foreground">
            <FiLoader className="w-4 h-4 animate-spin" />
            <span className="text-sm font-sans">
              Analyzing papers{elapsedSeconds > 0 ? ` (${elapsedSeconds}s)` : ''}...
            </span>
          </div>
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <Card className="rounded-none border-[hsl(0,80%,45%)]/30">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="w-5 h-5 text-[hsl(0,80%,45%)] flex-shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-sm font-medium">{error}</p>
                <p className="text-xs text-muted-foreground">Try broadening your search query or adjusting scope tags.</p>
                <Button variant="outline" size="sm" className="rounded-none mt-2" onClick={handleRunResearch}>
                  Retry
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {!isLoading && !error && papers.length > 0 && researchReport && (
        <div className="space-y-8">
          {/* Results Header */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif font-bold text-2xl tracking-tight">Results</h2>
              <span className="text-sm text-muted-foreground font-mono">
                {researchReport?.total_papers ?? papers.length} papers found
              </span>
            </div>
            {researchReport?.query && (
              <p className="text-sm text-muted-foreground">
                Query: &ldquo;{researchReport.query}&rdquo;
              </p>
            )}
            {Array.isArray(researchReport?.topic_categories) && researchReport.topic_categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {researchReport.topic_categories.map(cat => (
                  <Badge key={cat} variant="secondary" className="rounded-none text-xs font-normal">
                    {cat}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Grouped Papers */}
          {Object.entries(groupedPapers).map(([category, categoryPapers]) => (
            <div key={category} className="space-y-4">
              <div className="flex items-center gap-3">
                <h3 className="font-serif font-bold text-lg">{category}</h3>
                <Badge variant="outline" className="rounded-none text-xs font-mono">
                  {Array.isArray(categoryPapers) ? categoryPapers.length : 0}
                </Badge>
              </div>
              <div className="space-y-4">
                {Array.isArray(categoryPapers) && categoryPapers.map((paper, idx) => (
                  <PaperCard
                    key={paper?.arxiv_id ?? `paper-${idx}`}
                    paper={paper}
                    isSaved={isPaperSaved(paper?.arxiv_id)}
                    onSave={savePaper}
                    onRemove={removePaper}
                    copiedId={copiedId}
                    onCopy={copyCitation}
                    onExport={exportSummary}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && papers.length === 0 && !researchReport && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 border border-border flex items-center justify-center mb-6">
            <FiSearch className="w-7 h-7 text-muted-foreground" />
          </div>
          <h2 className="font-serif font-bold text-3xl tracking-tight mb-3">Begin Your Research</h2>
          <p className="text-muted-foreground text-sm max-w-md leading-relaxed">
            Enter a topic to discover and analyze academic papers from ArXiv.
            Add scope tags to narrow your search to specific domains.
          </p>
        </div>
      )}
    </div>
  )
}

// ─── Library Section ────────────────────────────────────────────────
function LibrarySection({
  savedPapers,
  libraryFilter,
  setLibraryFilter,
  librarySort,
  setLibrarySort,
  savePaper,
  removePaper,
  copiedId,
  copyCitation,
  exportSummary,
  setActiveSection,
}: {
  savedPapers: PaperData[]
  libraryFilter: string
  setLibraryFilter: (v: string) => void
  librarySort: 'relevance' | 'date'
  setLibrarySort: (v: 'relevance' | 'date') => void
  savePaper: (paper: PaperData) => void
  removePaper: (id: string) => void
  copiedId: string | null
  copyCitation: (paper: PaperData) => void
  exportSummary: (paper: PaperData) => void
  setActiveSection: (v: 'dashboard' | 'library' | 'settings') => void
}) {
  const libraryCategories: string[] = []
  savedPapers.forEach(p => {
    const cat = p?.topic_category
    if (cat && !libraryCategories.includes(cat)) libraryCategories.push(cat)
  })

  let filteredLibrary = libraryFilter === 'all'
    ? savedPapers
    : savedPapers.filter(p => p?.topic_category === libraryFilter)

  filteredLibrary = [...filteredLibrary].sort((a, b) => {
    if (librarySort === 'relevance') {
      return (parseInt(b?.relevance_score ?? '0') || 0) - (parseInt(a?.relevance_score ?? '0') || 0)
    }
    return (b?.savedAt ?? '').localeCompare(a?.savedAt ?? '')
  })

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="font-serif font-bold text-2xl tracking-tight">Research Library</h2>
        <p className="text-sm text-muted-foreground">
          {savedPapers.length} saved {savedPapers.length === 1 ? 'paper' : 'papers'}
        </p>
      </div>

      {savedPapers.length > 0 && (
        <>
          <div className="flex items-center gap-4">
            <div className="w-48">
              <Select value={libraryFilter} onValueChange={setLibraryFilter}>
                <SelectTrigger className="rounded-none h-9 text-sm">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  <SelectItem value="all">All Categories</SelectItem>
                  {libraryCategories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Select value={librarySort} onValueChange={(v) => setLibrarySort(v as 'relevance' | 'date')}>
                <SelectTrigger className="rounded-none h-9 text-sm">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  <SelectItem value="date">Date Saved (Newest)</SelectItem>
                  <SelectItem value="relevance">Relevance (Highest)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            {filteredLibrary.map((paper, idx) => (
              <PaperCard
                key={paper?.arxiv_id ?? `lib-${idx}`}
                paper={paper}
                isSaved={true}
                onSave={savePaper}
                onRemove={removePaper}
                copiedId={copiedId}
                onCopy={copyCitation}
                onExport={exportSummary}
              />
            ))}
          </div>

          {filteredLibrary.length === 0 && libraryFilter !== 'all' && (
            <div className="text-center py-12">
              <p className="text-sm text-muted-foreground">No papers found in this category.</p>
              <Button variant="link" className="text-sm mt-2 rounded-none" onClick={() => setLibraryFilter('all')}>
                Show all papers
              </Button>
            </div>
          )}
        </>
      )}

      {savedPapers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 border border-border flex items-center justify-center mb-6">
            <FiBook className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="font-serif font-bold text-xl mb-2">No saved papers yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
            Run a research query to discover papers, then save the ones you want to reference later.
          </p>
          <Button
            variant="outline"
            className="rounded-none mt-6"
            onClick={() => setActiveSection('dashboard')}
          >
            Go to Dashboard
          </Button>
        </div>
      )}
    </div>
  )
}

// ─── Settings Section ───────────────────────────────────────────────
function SettingsSection({
  defaultScopes,
  setDefaultScopes,
  confirmOutOfScope,
  setConfirmOutOfScope,
}: {
  defaultScopes: string[]
  setDefaultScopes: React.Dispatch<React.SetStateAction<string[]>>
  confirmOutOfScope: boolean
  setConfirmOutOfScope: (v: boolean) => void
}) {
  const [newScopeInput, setNewScopeInput] = useState('')

  const addDefaultScope = () => {
    const trimmed = newScopeInput.trim()
    if (trimmed && !defaultScopes.includes(trimmed)) {
      const updated = [...defaultScopes, trimmed]
      setDefaultScopes(updated)
      localStorage.setItem('researchaccel_scopes', JSON.stringify(updated))
    }
    setNewScopeInput('')
  }

  const removeDefaultScope = (tag: string) => {
    const updated = defaultScopes.filter(t => t !== tag)
    setDefaultScopes(updated)
    localStorage.setItem('researchaccel_scopes', JSON.stringify(updated))
  }

  return (
    <div className="space-y-8 max-w-lg">
      <div className="space-y-2">
        <h2 className="font-serif font-bold text-2xl tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">Configure your research preferences.</p>
      </div>

      <Separator />

      {/* Research Scope Manager */}
      <div className="space-y-4">
        <div>
          <h3 className="font-serif font-bold text-base mb-1">Research Scope Manager</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Domain tags added here will appear as suggestions when running research queries.
          </p>
        </div>

        <div className="flex gap-2">
          <Input
            value={newScopeInput}
            onChange={(e) => setNewScopeInput(e.target.value)}
            placeholder="Add a domain tag"
            className="rounded-none h-9 text-sm"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addDefaultScope() } }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={addDefaultScope}
            disabled={!newScopeInput.trim()}
            className="rounded-none h-9 px-3"
          >
            <FiPlus className="w-3 h-3 mr-1" />
            Add
          </Button>
        </div>

        {defaultScopes.length > 0 ? (
          <div className="space-y-0">
            {defaultScopes.map(scope => (
              <div key={scope} className="flex items-center justify-between py-2.5 border-b border-border">
                <div className="flex items-center gap-2">
                  <FiTag className="w-3 h-3 text-muted-foreground" />
                  <span className="text-sm">{scope}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDefaultScope(scope)}
                  className="rounded-none h-7 px-2 text-muted-foreground hover:text-[hsl(0,80%,45%)]"
                >
                  <FiX className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No default scope tags configured.</p>
        )}
      </div>

      <Separator />

      {/* Confirmation Toggle */}
      <div className="space-y-3">
        <div>
          <h3 className="font-serif font-bold text-base mb-1">Confirmation Preferences</h3>
        </div>
        <div className="flex items-start justify-between gap-4 py-2">
          <div className="space-y-1">
            <Label htmlFor="confirm-toggle" className="text-sm font-medium">
              Ask before processing out-of-scope papers
            </Label>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When enabled, you will be prompted before the system processes papers that fall outside your defined research scope.
            </p>
          </div>
          <Switch
            id="confirm-toggle"
            checked={confirmOutOfScope}
            onCheckedChange={(checked) => {
              setConfirmOutOfScope(checked)
              localStorage.setItem('researchaccel_confirm', String(checked))
            }}
          />
        </div>
      </div>
    </div>
  )
}

// ─── Main Page Component ────────────────────────────────────────────
export default function Page() {
  // Navigation
  const [activeSection, setActiveSection] = useState<'dashboard' | 'library' | 'settings'>('dashboard')

  // Search
  const [searchQuery, setSearchQuery] = useState('')
  const [scopeTags, setScopeTags] = useState<string[]>([])
  const [scopeInput, setScopeInput] = useState('')

  // Agent
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Results
  const [researchReport, setResearchReport] = useState<ResearchReport | null>(null)
  const [papers, setPapers] = useState<PaperData[]>([])

  // Library (localStorage)
  const [savedPapers, setSavedPapers] = useState<PaperData[]>([])
  const [libraryFilter, setLibraryFilter] = useState('all')
  const [librarySort, setLibrarySort] = useState<'relevance' | 'date'>('date')

  // Settings
  const [defaultScopes, setDefaultScopes] = useState<string[]>([])
  const [confirmOutOfScope, setConfirmOutOfScope] = useState(true)

  // UI State
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  // ─── Load from localStorage on mount ────────────────────────────
  useEffect(() => {
    try {
      const saved = localStorage.getItem('researchaccel_library')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setSavedPapers(parsed)
      }
    } catch { /* ignore */ }

    try {
      const scopes = localStorage.getItem('researchaccel_scopes')
      if (scopes) {
        const parsed = JSON.parse(scopes)
        if (Array.isArray(parsed)) setDefaultScopes(parsed)
      }
    } catch { /* ignore */ }

    try {
      const confirmPref = localStorage.getItem('researchaccel_confirm')
      if (confirmPref !== null) {
        setConfirmOutOfScope(confirmPref === 'true')
      }
    } catch { /* ignore */ }
  }, [])

  // ─── Timer for loading state ────────────────────────────────────
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined
    if (isLoading) {
      setElapsedSeconds(0)
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1)
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isLoading])

  // ─── Sample data toggle ────────────────────────────────────────
  const sampleReportRef = React.useRef(SAMPLE_REPORT)
  useEffect(() => {
    if (showSampleData) {
      setResearchReport(sampleReportRef.current)
      setPapers(Array.isArray(sampleReportRef.current?.papers) ? sampleReportRef.current.papers : [])
      setSearchQuery('lean startup methodology')
      setScopeTags(['entrepreneurship', 'business strategy'])
    } else {
      setResearchReport(null)
      setPapers([])
      setSearchQuery('')
      setScopeTags([])
    }
  }, [showSampleData])

  // ─── Agent call ─────────────────────────────────────────────────
  const handleRunResearch = useCallback(async () => {
    if (!searchQuery.trim()) return
    setIsLoading(true)
    setError(null)
    setPapers([])
    setResearchReport(null)
    setActiveAgentId(AGENT_ID)

    try {
      const scopeContext = scopeTags.length > 0
        ? `Research scope: ${scopeTags.join(', ')}. `
        : ''
      const message = `${scopeContext}Search for academic papers about: ${searchQuery}`

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const agentResult = result?.response?.result
        const report = agentResult?.research_report || agentResult

        if (report) {
          setResearchReport(report as ResearchReport)
          const papersList = Array.isArray(report?.papers) ? report.papers : []
          setPapers(papersList as PaperData[])
        } else {
          setError('No research report found in response. Please try a different query.')
        }
      } else {
        setError(result.error || 'Failed to get research results. Please try again.')
      }
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }, [searchQuery, scopeTags])

  // ─── Library operations ─────────────────────────────────────────
  const savePaper = useCallback((paper: PaperData) => {
    setSavedPapers(prev => {
      const alreadySaved = prev.some(p => p.arxiv_id === paper.arxiv_id)
      if (alreadySaved) return prev
      const updated = [...prev, { ...paper, savedAt: new Date().toISOString() }]
      localStorage.setItem('researchaccel_library', JSON.stringify(updated))
      return updated
    })
  }, [])

  const removePaper = useCallback((arxivId: string) => {
    setSavedPapers(prev => {
      const updated = prev.filter(p => p.arxiv_id !== arxivId)
      localStorage.setItem('researchaccel_library', JSON.stringify(updated))
      return updated
    })
  }, [])

  const isPaperSaved = useCallback((arxivId: string | undefined) => {
    if (!arxivId) return false
    return savedPapers.some(p => p.arxiv_id === arxivId)
  }, [savedPapers])

  // ─── Copy citation ─────────────────────────────────────────────
  const copyCitation = useCallback(async (paper: PaperData) => {
    const citation = paper?.formatted_citation ?? `${paper?.authors ?? 'Unknown'}. ${paper?.title ?? 'Untitled'}.`
    try {
      await navigator.clipboard.writeText(citation)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = citation
      textarea.style.position = 'fixed'
      textarea.style.left = '-9999px'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopiedId(paper?.arxiv_id ?? null)
    setTimeout(() => setCopiedId(null), 2000)
  }, [])

  // ─── Export summary ─────────────────────────────────────────────
  const exportSummary = useCallback((paper: PaperData) => {
    const findings = Array.isArray(paper?.key_findings)
      ? paper.key_findings.map((f: string) => `  - ${f}`)
      : []
    const content = [
      `Title: ${paper?.title ?? 'Untitled'}`,
      `Authors: ${paper?.authors ?? 'Unknown'}`,
      `Date: ${paper?.date ?? 'Unknown'}`,
      `ArXiv ID: ${paper?.arxiv_id ?? 'N/A'}`,
      '',
      `Objective: ${paper?.objective ?? 'N/A'}`,
      '',
      `Summary: ${paper?.summary ?? 'N/A'}`,
      '',
      'Key Findings:',
      ...findings,
      '',
      `Methodology: ${paper?.methodology ?? 'N/A'}`,
      '',
      `Relevance Score: ${paper?.relevance_score ?? 'N/A'}/10`,
      '',
      'Citation:',
      paper?.formatted_citation ?? '',
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(paper?.title ?? 'paper').replace(/[^a-z0-9]/gi, '_').substring(0, 50)}_summary.txt`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  // ─── Group papers by category ──────────────────────────────────
  const groupedPapers = papers.reduce((groups: Record<string, PaperData[]>, paper: PaperData) => {
    const category = paper?.topic_category || 'Uncategorized'
    if (!groups[category]) groups[category] = []
    groups[category].push(paper)
    return groups
  }, {})

  // ─── Navigation Items ──────────────────────────────────────────
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: FiSearch },
    { id: 'library' as const, label: 'Library', icon: FiBook },
    { id: 'settings' as const, label: 'Settings', icon: FiSettings },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* ─── Sidebar ────────────────────────────────────────── */}
        <aside className="w-[260px] border-r border-border bg-card flex flex-col flex-shrink-0 h-screen sticky top-0">
          {/* Branding */}
          <div className="p-6 pb-4">
            <h1 className="font-serif font-bold text-xl tracking-tight">ResearchAccel</h1>
            <p className="text-xs text-muted-foreground mt-0.5 tracking-wide">Academic Research Assistant</p>
          </div>

          <Separator />

          {/* Navigation */}
          <nav className="flex-1 py-4 px-3">
            <div className="space-y-1">
              {navItems.map(item => {
                const IconComp = item.icon
                const isActive = activeSection === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors text-left',
                      isActive
                        ? 'bg-muted text-foreground border-l-2 border-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border-l-2 border-transparent'
                    )}
                  >
                    <IconComp className="w-4 h-4 flex-shrink-0" />
                    {item.label}
                    {item.id === 'library' && savedPapers.length > 0 && (
                      <span className="ml-auto text-xs font-mono text-muted-foreground">{savedPapers.length}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </nav>

          {/* Sample Data Toggle */}
          <div className="px-6 py-3 border-t border-border">
            <div className="flex items-center justify-between">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </div>

          {/* Agent Status */}
          <div className="px-6 py-4 border-t border-border">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Agent Status</p>
              <div className="flex items-center gap-2">
                <div className={cn('w-2 h-2 rounded-full flex-shrink-0', activeAgentId ? 'bg-green-500' : 'bg-muted-foreground/30')} />
                <span className="text-xs text-muted-foreground">Research Orchestrator</span>
              </div>
              <p className="text-[10px] text-muted-foreground font-mono leading-relaxed">
                Coordinates: Search, Analysis, Report
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-border">
            <p className="text-[10px] text-muted-foreground/60 tracking-wide">Powered by Lyzr</p>
          </div>
        </aside>

        {/* ─── Main Content ───────────────────────────────────── */}
        <main className="flex-1 min-h-screen overflow-y-auto">
          <ScrollArea className="h-screen">
            <div className="max-w-3xl mx-auto px-8 py-10">
              {/* Section Title Bar */}
              <div className="mb-8">
                <p className="font-serif font-bold text-sm uppercase tracking-[0.15em] text-muted-foreground">
                  {activeSection === 'dashboard' && 'Research Dashboard'}
                  {activeSection === 'library' && 'Research Library'}
                  {activeSection === 'settings' && 'Settings'}
                </p>
              </div>

              {/* Section Content */}
              {activeSection === 'dashboard' && (
                <DashboardSection
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  scopeTags={scopeTags}
                  setScopeTags={setScopeTags}
                  scopeInput={scopeInput}
                  setScopeInput={setScopeInput}
                  isLoading={isLoading}
                  error={error}
                  papers={papers}
                  researchReport={researchReport}
                  elapsedSeconds={elapsedSeconds}
                  defaultScopes={defaultScopes}
                  handleRunResearch={handleRunResearch}
                  groupedPapers={groupedPapers}
                  isPaperSaved={isPaperSaved}
                  savePaper={savePaper}
                  removePaper={removePaper}
                  copiedId={copiedId}
                  copyCitation={copyCitation}
                  exportSummary={exportSummary}
                />
              )}
              {activeSection === 'library' && (
                <LibrarySection
                  savedPapers={savedPapers}
                  libraryFilter={libraryFilter}
                  setLibraryFilter={setLibraryFilter}
                  librarySort={librarySort}
                  setLibrarySort={setLibrarySort}
                  savePaper={savePaper}
                  removePaper={removePaper}
                  copiedId={copiedId}
                  copyCitation={copyCitation}
                  exportSummary={exportSummary}
                  setActiveSection={setActiveSection}
                />
              )}
              {activeSection === 'settings' && (
                <SettingsSection
                  defaultScopes={defaultScopes}
                  setDefaultScopes={setDefaultScopes}
                  confirmOutOfScope={confirmOutOfScope}
                  setConfirmOutOfScope={setConfirmOutOfScope}
                />
              )}
            </div>
          </ScrollArea>
        </main>
      </div>
    </ErrorBoundary>
  )
}
