import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent, type NormalizedAgentResponse } from '@/utils/aiAgent'
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  Search,
  Bell,
  TrendingUp,
  TrendingDown,
  Loader2,
  BarChart3,
  Calendar,
  Clock,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent IDs
const PIPELINE_STATUS_AGENT_ID = '69a084b970183593a1c94168'

// Mock candidate data for the Kanban board
const MOCK_CANDIDATES = [
  { id: '1', name: 'John Doe', role: 'Senior Full-Stack Engineer', match: 92, stage: 'Sourced' },
  { id: '2', name: 'Alice Smith', role: 'Senior Software Engineer', match: 88, stage: 'Sourced' },
  { id: '3', name: 'Michael Johnson', role: 'Lead Full-Stack Developer', match: 85, stage: 'Matched' },
  { id: '4', name: 'Sarah Williams', role: 'Backend Engineer', match: 90, stage: 'Matched' },
  { id: '5', name: 'Robert Brown', role: 'Full-Stack Developer', match: 87, stage: 'Screening' },
  { id: '6', name: 'Emma Davis', role: 'Software Engineer', match: 91, stage: 'Screening' },
  { id: '7', name: 'James Wilson', role: 'Senior Engineer', match: 86, stage: 'Interview' },
  { id: '8', name: 'Olivia Martinez', role: 'Full-Stack Engineer', match: 93, stage: 'Offer' },
]

// Stage colors
const STAGE_COLORS: Record<string, string> = {
  Sourced: 'bg-slate-100 text-slate-700 border-slate-300',
  Matched: 'bg-blue-100 text-blue-700 border-blue-300',
  Screening: 'bg-purple-100 text-purple-700 border-purple-300',
  Interview: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  Offer: 'bg-green-100 text-green-700 border-green-300',
  Hired: 'bg-emerald-100 text-emerald-700 border-emerald-300',
}

// Sidebar navigation
function Sidebar({ currentPath }: { currentPath: string }) {
  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Pipeline Dashboard' },
    { path: '/job-setup', icon: Briefcase, label: 'Job Setup' },
    { path: '/candidate/1', icon: Users, label: 'Candidates' },
    { path: '/reports', icon: FileText, label: 'Reports' },
  ]

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col h-screen">
      <div className="p-6 border-b border-border">
        <h1 className="text-2xl font-bold text-foreground">RecruitAI</h1>
        <p className="text-sm text-muted-foreground mt-1">Intelligent Hiring</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-[0.875rem] transition-colors',
              currentPath === item.path
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-muted'
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground">
          Powered by Lyzr AI Agents
        </div>
      </div>
    </div>
  )
}

// Top header
function Header() {
  return (
    <div className="h-16 border-b border-border bg-card px-6 flex items-center justify-between">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <Search className="w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search candidates, jobs, or skills..."
          className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-full">
          <Bell className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
            HR
          </div>
        </div>
      </div>
    </div>
  )
}

// Stat card component
function StatCard({
  title,
  value,
  change,
  icon: Icon,
  trend
}: {
  title: string
  value: string | number
  change: string
  icon: any
  trend: 'up' | 'down'
}) {
  return (
    <Card className="rounded-[0.875rem]">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 mt-1 text-xs">
          {trend === 'up' ? (
            <TrendingUp className="w-3 h-3 text-green-600" />
          ) : (
            <TrendingDown className="w-3 h-3 text-red-600" />
          )}
          <span className={trend === 'up' ? 'text-green-600' : 'text-red-600'}>
            {change}
          </span>
          <span className="text-muted-foreground">vs last month</span>
        </div>
      </CardContent>
    </Card>
  )
}

// Candidate card for Kanban
function CandidateCard({
  candidate
}: {
  candidate: typeof MOCK_CANDIDATES[0]
}) {
  return (
    <Link to={`/candidate/${candidate.id}`}>
      <Card className="rounded-[0.875rem] hover:shadow-md transition-shadow cursor-pointer mb-3">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h4 className="font-semibold text-sm">{candidate.name}</h4>
              <p className="text-xs text-muted-foreground mt-1">{candidate.role}</p>
            </div>
            <Badge variant="secondary" className="text-xs">
              {candidate.match}%
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

// Kanban column
function KanbanColumn({
  stage,
  candidates,
  count
}: {
  stage: string
  candidates: typeof MOCK_CANDIDATES
  count: number
}) {
  return (
    <div className="flex-1 min-w-[280px]">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm">{stage}</h3>
          <Badge variant="outline" className="text-xs">
            {count}
          </Badge>
        </div>
        <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full"
            style={{ width: `${Math.min((count / 15) * 100, 100)}%` }}
          />
        </div>
      </div>

      <ScrollArea className="h-[500px]">
        <div className="pr-4">
          {candidates.map((candidate) => (
            <CandidateCard key={candidate.id} candidate={candidate} />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

// Pipeline summary display
function PipelineSummary({ response }: { response: NormalizedAgentResponse }) {
  const data = response.result

  return (
    <Card className="rounded-[0.875rem] mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Pipeline Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Pipeline Summary */}
        {data.pipeline_summary && (
          <div>
            <h3 className="font-semibold mb-3">Summary</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 bg-muted rounded-[0.875rem]">
                <div className="text-2xl font-bold">{data.pipeline_summary.total_candidates}</div>
                <div className="text-xs text-muted-foreground mt-1">Total Candidates</div>
              </div>
              <div className="p-4 bg-muted rounded-[0.875rem]">
                <div className="text-2xl font-bold">{data.pipeline_summary.active_candidates}</div>
                <div className="text-xs text-muted-foreground mt-1">Active Candidates</div>
              </div>
              <div className="p-4 bg-muted rounded-[0.875rem]">
                <div className="text-2xl font-bold">{data.pipeline_summary.total_positions}</div>
                <div className="text-xs text-muted-foreground mt-1">Total Positions</div>
              </div>
              <div className="p-4 bg-muted rounded-[0.875rem]">
                <div className="text-2xl font-bold">{data.pipeline_summary.open_positions}</div>
                <div className="text-xs text-muted-foreground mt-1">Open Positions</div>
              </div>
            </div>
          </div>
        )}

        <Separator />

        {/* Stage Breakdown */}
        {data.stage_breakdown && data.stage_breakdown.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Stage Breakdown</h3>
            <div className="space-y-3">
              {data.stage_breakdown.map((stage: any, index: number) => (
                <div key={index} className="p-4 border border-border rounded-[0.875rem]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">{stage.stage_name}</div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground">
                        {stage.candidate_count} candidates
                      </span>
                      <Badge variant={stage.bottleneck_detected ? 'destructive' : 'secondary'}>
                        {stage.conversion_rate.toFixed(1)}% conversion
                      </Badge>
                    </div>
                  </div>
                  {stage.avg_time_in_stage_days > 0 && (
                    <div className="text-xs text-muted-foreground">
                      Avg time: {stage.avg_time_in_stage_days} days
                      {stage.bottleneck_detected && (
                        <span className="text-destructive ml-2">⚠ Bottleneck detected</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Bottlenecks */}
        {data.bottlenecks && data.bottlenecks.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3 text-destructive">Bottlenecks Identified</h3>
            <div className="space-y-3">
              {data.bottlenecks.map((bottleneck: any, index: number) => (
                <div key={index} className="p-4 bg-destructive/10 border border-destructive/20 rounded-[0.875rem]">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-medium">{bottleneck.stage}</div>
                      <Badge variant="destructive" className="mt-1">{bottleneck.severity}</Badge>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    <div><strong>Issue:</strong> {bottleneck.issue}</div>
                    <div className="mt-1"><strong>Impact:</strong> {bottleneck.impact}</div>
                    <div className="mt-2 text-foreground"><strong>Recommendation:</strong> {bottleneck.recommendation}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Actionable Recommendations */}
        {data.actionable_recommendations && data.actionable_recommendations.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Recommendations</h3>
            <ul className="space-y-2">
              {data.actionable_recommendations.map((rec: string, index: number) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <ChevronRight className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Trend Analysis */}
        {data.trend_analysis && (
          <div>
            <h3 className="font-semibold mb-3">Trend Analysis</h3>
            <p className="text-sm text-muted-foreground">{data.trend_analysis}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function Home() {
  const [pipelineResponse, setPipelineResponse] = useState<NormalizedAgentResponse | null>(null)
  const [loading, setLoading] = useState(false)

  // Group candidates by stage
  const stages = ['Sourced', 'Matched', 'Screening', 'Interview', 'Offer', 'Hired']
  const candidatesByStage = stages.map(stage => ({
    stage,
    candidates: MOCK_CANDIDATES.filter(c => c.stage === stage),
    count: MOCK_CANDIDATES.filter(c => c.stage === stage).length
  }))

  const handleGetPipelineSummary = async () => {
    setLoading(true)
    try {
      const result = await callAIAgent(
        'Analyze the current recruitment pipeline and provide insights',
        PIPELINE_STATUS_AGENT_ID
      )
      if (result.success) {
        setPipelineResponse(result.response)
      }
    } catch (error) {
      console.error('Error fetching pipeline summary:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPath="/" />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-auto">
          <div className="p-8 space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
              <StatCard
                title="Active Roles"
                value="12"
                change="+2"
                icon={Briefcase}
                trend="up"
              />
              <StatCard
                title="Total Candidates"
                value="156"
                change="+23"
                icon={Users}
                trend="up"
              />
              <StatCard
                title="Interviews This Week"
                value="8"
                change="-2"
                icon={Calendar}
                trend="down"
              />
              <StatCard
                title="Avg Time-to-Hire"
                value="24 days"
                change="-3 days"
                icon={Clock}
                trend="up"
              />
            </div>

            {/* Kanban Board */}
            <Card className="rounded-[0.875rem]">
              <CardHeader>
                <CardTitle>Recruitment Pipeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 overflow-x-auto pb-4">
                  {candidatesByStage.map(({ stage, candidates, count }) => (
                    <KanbanColumn
                      key={stage}
                      stage={stage}
                      candidates={candidates}
                      count={count}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Pipeline Summary Button */}
            <div className="flex justify-center">
              <Button
                size="lg"
                onClick={handleGetPipelineSummary}
                disabled={loading}
                className="rounded-[0.875rem]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing Pipeline...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Get Pipeline Summary
                  </>
                )}
              </Button>
            </div>

            {/* Pipeline Summary Display */}
            {pipelineResponse && <PipelineSummary response={pipelineResponse} />}
          </div>
        </div>
      </div>
    </div>
  )
}
