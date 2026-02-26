import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { callAIAgent, type NormalizedAgentResponse } from '@/utils/aiAgent'
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  Search,
  Bell,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Clock,
  DollarSign,
  Award,
  Target,
  MessageSquare,
  FileCheck
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent IDs
const CANDIDATE_MATCHING_AGENT_ID = '69a084120979a277d616a0d9'
const CANDIDATE_EVALUATION_AGENT_ID = '69a084260979a277d616a0db'
const INTERVIEW_SCHEDULER_AGENT_ID = '69a0845220f2d8662ce27b1c'
const INTERVIEW_ANALYSIS_AGENT_ID = '69a0846df49e0d1a9c6e082c'
const COMPENSATION_NEGOTIATION_AGENT_ID = '69a084893d0251310374007e'

// Mock candidate data
const CANDIDATE_DATA = {
  name: 'John Doe',
  title: 'Senior Full-Stack Engineer',
  email: 'john.doe@email.com',
  phone: '+1 (555) 123-4567',
  location: 'Remote, US',
  linkedin: 'https://linkedin.com/in/johndoe',
  summary: 'Experienced Full-Stack Engineer with over 6 years in building and designing scalable applications using React and Node.js. Proficient in microservices architecture and system design.',
  skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'Docker', 'PostgreSQL'],
  experience_years: 6,
  current_stage: 'Screening'
}

// Sidebar component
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
              currentPath.startsWith(item.path) && item.path !== '/'
                ? 'bg-primary text-primary-foreground'
                : currentPath === item.path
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

// Header component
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

// Stage progression tracker
function StageTracker({ currentStage }: { currentStage: string }) {
  const stages = ['Sourced', 'Matched', 'Screening', 'Interview', 'Offer', 'Hired']
  const currentIndex = stages.indexOf(currentStage)

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        {stages.map((stage, index) => (
          <div key={stage} className="flex-1 flex items-center">
            <div className="flex flex-col items-center flex-1">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold mb-2',
                  index <= currentIndex
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {index < currentIndex ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  index + 1
                )}
              </div>
              <div className={cn(
                'text-xs text-center',
                index <= currentIndex ? 'text-foreground font-medium' : 'text-muted-foreground'
              )}>
                {stage}
              </div>
            </div>
            {index < stages.length - 1 && (
              <div
                className={cn(
                  'h-0.5 flex-1 mx-2 mb-6',
                  index < currentIndex ? 'bg-primary' : 'bg-muted'
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CandidateProfile() {
  const { id } = useParams()

  const [matchingResponse, setMatchingResponse] = useState<NormalizedAgentResponse | null>(null)
  const [evaluationResponse, setEvaluationResponse] = useState<NormalizedAgentResponse | null>(null)
  const [schedulerResponse, setSchedulerResponse] = useState<NormalizedAgentResponse | null>(null)
  const [analysisResponse, setAnalysisResponse] = useState<NormalizedAgentResponse | null>(null)
  const [compensationResponse, setCompensationResponse] = useState<NormalizedAgentResponse | null>(null)

  const [loadingMatching, setLoadingMatching] = useState(false)
  const [loadingEvaluation, setLoadingEvaluation] = useState(false)
  const [loadingScheduler, setLoadingScheduler] = useState(false)
  const [loadingAnalysis, setLoadingAnalysis] = useState(false)
  const [loadingCompensation, setLoadingCompensation] = useState(false)

  // Interview scheduler form
  const [interviewDate, setInterviewDate] = useState('')
  const [interviewerEmails, setInterviewerEmails] = useState('')
  const [interviewDuration, setInterviewDuration] = useState('60')

  // Interview analysis form
  const [interviewTranscript, setInterviewTranscript] = useState('')

  // Compensation form
  const [baseSalary, setBaseSalary] = useState('150000')
  const [candidateExpectations, setCandidateExpectations] = useState('160000')

  const handleMatchAndRank = async () => {
    setLoadingMatching(true)
    try {
      const result = await callAIAgent(
        'Match and rank this candidate against the job requirements',
        CANDIDATE_MATCHING_AGENT_ID
      )
      if (result.success) {
        setMatchingResponse(result.response)
      }
    } finally {
      setLoadingMatching(false)
    }
  }

  const handleStartScreening = async () => {
    setLoadingEvaluation(true)
    try {
      const result = await callAIAgent(
        'Generate screening questions and evaluation criteria for this candidate',
        CANDIDATE_EVALUATION_AGENT_ID
      )
      if (result.success) {
        setEvaluationResponse(result.response)
      }
    } finally {
      setLoadingEvaluation(false)
    }
  }

  const handleScheduleInterview = async () => {
    setLoadingScheduler(true)
    try {
      const message = `Schedule interview for ${CANDIDATE_DATA.name} on ${interviewDate} with ${interviewerEmails} for ${interviewDuration} minutes`
      const result = await callAIAgent(message, INTERVIEW_SCHEDULER_AGENT_ID)
      if (result.success) {
        setSchedulerResponse(result.response)
      }
    } finally {
      setLoadingScheduler(false)
    }
  }

  const handleAnalyzeInterview = async () => {
    setLoadingAnalysis(true)
    try {
      const message = `Analyze this interview transcript: ${interviewTranscript}`
      const result = await callAIAgent(message, INTERVIEW_ANALYSIS_AGENT_ID)
      if (result.success) {
        setAnalysisResponse(result.response)
      }
    } finally {
      setLoadingAnalysis(false)
    }
  }

  const handleNegotiateOffer = async () => {
    setLoadingCompensation(true)
    try {
      const message = `Generate compensation offer: budget $${baseSalary}, candidate expects $${candidateExpectations}`
      const result = await callAIAgent(message, COMPENSATION_NEGOTIATION_AGENT_ID)
      if (result.success) {
        setCompensationResponse(result.response)
      }
    } finally {
      setLoadingCompensation(false)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPath={`/candidate/${id}`} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="grid grid-cols-3 gap-8">
              {/* Left Panel - Candidate Profile */}
              <div className="col-span-1 space-y-6">
                <Card className="rounded-[0.875rem]">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                        {CANDIDATE_DATA.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{CANDIDATE_DATA.name}</h2>
                        <p className="text-sm text-muted-foreground">{CANDIDATE_DATA.title}</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <a href={`mailto:${CANDIDATE_DATA.email}`} className="text-primary hover:underline">
                          {CANDIDATE_DATA.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{CANDIDATE_DATA.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>{CANDIDATE_DATA.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Linkedin className="w-4 h-4 text-muted-foreground" />
                        <a href={CANDIDATE_DATA.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          LinkedIn Profile
                        </a>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span>{CANDIDATE_DATA.experience_years} years experience</span>
                      </div>
                    </div>

                    <Separator className="my-6" />

                    <div>
                      <h3 className="font-semibold mb-3">Summary</h3>
                      <p className="text-sm text-muted-foreground">{CANDIDATE_DATA.summary}</p>
                    </div>

                    <Separator className="my-6" />

                    <div>
                      <h3 className="font-semibold mb-3">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {CANDIDATE_DATA.skills.map((skill) => (
                          <Badge key={skill} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <Separator className="my-6" />

                    <div>
                      <h3 className="font-semibold mb-3">Current Stage</h3>
                      <Badge className="text-sm">{CANDIDATE_DATA.current_stage}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Panel - Tabs */}
              <div className="col-span-2">
                <Card className="rounded-[0.875rem]">
                  <CardHeader>
                    <CardTitle>Candidate Evaluation</CardTitle>
                    <StageTracker currentStage={CANDIDATE_DATA.current_stage} />
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="matching" className="w-full">
                      <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="matching">Matching</TabsTrigger>
                        <TabsTrigger value="screening">Screening</TabsTrigger>
                        <TabsTrigger value="interview">Interview</TabsTrigger>
                        <TabsTrigger value="offer">Offer</TabsTrigger>
                      </TabsList>

                      {/* Matching Tab */}
                      <TabsContent value="matching" className="space-y-6">
                        <div>
                          <Button
                            onClick={handleMatchAndRank}
                            disabled={loadingMatching}
                            className="rounded-[0.875rem]"
                          >
                            {loadingMatching ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Analyzing Match...
                              </>
                            ) : (
                              <>
                                <Target className="w-4 h-4 mr-2" />
                                Match & Rank Candidate
                              </>
                            )}
                          </Button>
                        </div>

                        {matchingResponse && (
                          <ScrollArea className="h-[500px]">
                            <div className="space-y-6 pr-4">
                              {matchingResponse.result.ranked_candidates && matchingResponse.result.ranked_candidates.length > 0 && (
                                <>
                                  {matchingResponse.result.ranked_candidates.map((candidate: any, index: number) => (
                                    <div key={index} className="space-y-4">
                                      <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-semibold">{candidate.candidate_name}</h3>
                                        <Badge variant="secondary" className="text-lg px-4 py-1">
                                          {candidate.overall_score}% Overall
                                        </Badge>
                                      </div>

                                      <div className="grid grid-cols-3 gap-4">
                                        <div>
                                          <div className="text-xs text-muted-foreground mb-1">Skills Alignment</div>
                                          <Progress value={candidate.skills_alignment_score} className="h-2" />
                                          <div className="text-sm font-medium mt-1">{candidate.skills_alignment_score}%</div>
                                        </div>
                                        <div>
                                          <div className="text-xs text-muted-foreground mb-1">Experience Relevance</div>
                                          <Progress value={candidate.experience_relevance_score} className="h-2" />
                                          <div className="text-sm font-medium mt-1">{candidate.experience_relevance_score}%</div>
                                        </div>
                                        <div>
                                          <div className="text-xs text-muted-foreground mb-1">Cultural Fit</div>
                                          <Progress value={candidate.cultural_fit_score} className="h-2" />
                                          <div className="text-sm font-medium mt-1">{candidate.cultural_fit_score}%</div>
                                        </div>
                                      </div>

                                      <div>
                                        <h4 className="font-semibold mb-2 text-sm flex items-center gap-2">
                                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                                          Strengths
                                        </h4>
                                        <ul className="space-y-1">
                                          {candidate.strengths.map((strength: string, i: number) => (
                                            <li key={i} className="text-sm text-muted-foreground ml-6">{strength}</li>
                                          ))}
                                        </ul>
                                      </div>

                                      <div>
                                        <h4 className="font-semibold mb-2 text-sm flex items-center gap-2">
                                          <AlertCircle className="w-4 h-4 text-yellow-600" />
                                          Gaps
                                        </h4>
                                        <ul className="space-y-1">
                                          {candidate.gaps.map((gap: string, i: number) => (
                                            <li key={i} className="text-sm text-muted-foreground ml-6">{gap}</li>
                                          ))}
                                        </ul>
                                      </div>

                                      <div className="p-4 bg-muted rounded-[0.875rem]">
                                        <div className="font-semibold mb-1">Recommendation</div>
                                        <p className="text-sm">{candidate.recommendation}</p>
                                      </div>
                                    </div>
                                  ))}
                                </>
                              )}
                            </div>
                          </ScrollArea>
                        )}
                      </TabsContent>

                      {/* Screening Tab */}
                      <TabsContent value="screening" className="space-y-6">
                        <div>
                          <Button
                            onClick={handleStartScreening}
                            disabled={loadingEvaluation}
                            className="rounded-[0.875rem]"
                          >
                            {loadingEvaluation ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Generating Questions...
                              </>
                            ) : (
                              <>
                                <FileCheck className="w-4 h-4 mr-2" />
                                Start Screening
                              </>
                            )}
                          </Button>
                        </div>

                        {evaluationResponse && (
                          <ScrollArea className="h-[500px]">
                            <div className="space-y-6 pr-4">
                              {evaluationResponse.result.screening_questions && evaluationResponse.result.screening_questions.length > 0 && (
                                <div>
                                  <h3 className="font-semibold mb-4">Screening Questions</h3>
                                  <div className="space-y-4">
                                    {evaluationResponse.result.screening_questions.map((q: any, index: number) => (
                                      <Card key={index} className="rounded-[0.875rem]">
                                        <CardContent className="p-4">
                                          <div className="flex items-start gap-3">
                                            <Badge variant="outline">{q.question_id}</Badge>
                                            <div className="flex-1">
                                              <div className="font-medium mb-2">{q.question_text}</div>
                                              <div className="text-xs text-muted-foreground">
                                                <div><strong>Area:</strong> {q.competency_area}</div>
                                                <div><strong>Expected:</strong> {q.expected_response_type}</div>
                                              </div>
                                            </div>
                                          </div>
                                        </CardContent>
                                      </Card>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {evaluationResponse.result.recommendation && (
                                <div className="p-4 bg-muted rounded-[0.875rem]">
                                  <div className="font-semibold mb-1">Recommendation</div>
                                  <p className="text-sm">{evaluationResponse.result.recommendation}</p>
                                </div>
                              )}

                              {evaluationResponse.result.next_steps && evaluationResponse.result.next_steps.length > 0 && (
                                <div>
                                  <h4 className="font-semibold mb-2">Next Steps</h4>
                                  <ul className="space-y-1">
                                    {evaluationResponse.result.next_steps.map((step: string, i: number) => (
                                      <li key={i} className="text-sm text-muted-foreground">• {step}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </ScrollArea>
                        )}
                      </TabsContent>

                      {/* Interview Tab */}
                      <TabsContent value="interview" className="space-y-6">
                        {/* Schedule Interview Section */}
                        <div className="space-y-4">
                          <h3 className="font-semibold">Schedule Interview</h3>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Interview Date & Time</Label>
                              <Input
                                type="datetime-local"
                                value={interviewDate}
                                onChange={(e) => setInterviewDate(e.target.value)}
                                className="rounded-[0.875rem]"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Duration (minutes)</Label>
                              <Input
                                type="number"
                                value={interviewDuration}
                                onChange={(e) => setInterviewDuration(e.target.value)}
                                className="rounded-[0.875rem]"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Interviewer Emails (comma-separated)</Label>
                            <Input
                              placeholder="alice@company.com, bob@company.com"
                              value={interviewerEmails}
                              onChange={(e) => setInterviewerEmails(e.target.value)}
                              className="rounded-[0.875rem]"
                            />
                          </div>
                          <Button
                            onClick={handleScheduleInterview}
                            disabled={loadingScheduler || !interviewDate || !interviewerEmails}
                            className="rounded-[0.875rem]"
                          >
                            {loadingScheduler ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Scheduling...
                              </>
                            ) : (
                              <>
                                <Calendar className="w-4 h-4 mr-2" />
                                Schedule Interview
                              </>
                            )}
                          </Button>

                          {schedulerResponse && schedulerResponse.result.interview_scheduled && (
                            <Card className="rounded-[0.875rem] bg-green-50 border-green-200">
                              <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-2">
                                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                                  <div className="font-semibold">Interview Scheduled</div>
                                </div>
                                <div className="space-y-1 text-sm">
                                  <div><strong>Date:</strong> {schedulerResponse.result.event_details?.date}</div>
                                  <div><strong>Time:</strong> {schedulerResponse.result.event_details?.start_time}</div>
                                  <div><strong>Duration:</strong> {schedulerResponse.result.event_details?.duration_minutes} minutes</div>
                                  <div><strong>Meeting Link:</strong> <a href={schedulerResponse.result.event_details?.meeting_link} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">{schedulerResponse.result.event_details?.meeting_link}</a></div>
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </div>

                        <Separator />

                        {/* Analyze Interview Section */}
                        <div className="space-y-4">
                          <h3 className="font-semibold">Analyze Interview</h3>
                          <div className="space-y-2">
                            <Label>Interview Transcript</Label>
                            <Textarea
                              placeholder="Paste the interview transcript here..."
                              value={interviewTranscript}
                              onChange={(e) => setInterviewTranscript(e.target.value)}
                              className="rounded-[0.875rem] min-h-[120px]"
                            />
                          </div>
                          <Button
                            onClick={handleAnalyzeInterview}
                            disabled={loadingAnalysis || !interviewTranscript}
                            className="rounded-[0.875rem]"
                          >
                            {loadingAnalysis ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Analyzing...
                              </>
                            ) : (
                              <>
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Analyze Interview
                              </>
                            )}
                          </Button>

                          {analysisResponse && (
                            <ScrollArea className="h-[400px]">
                              <div className="space-y-4 pr-4">
                                <div className="grid grid-cols-3 gap-4">
                                  <Card className="rounded-[0.875rem]">
                                    <CardContent className="p-4">
                                      <div className="text-xs text-muted-foreground mb-1">Technical</div>
                                      <div className="text-2xl font-bold">{analysisResponse.result.technical_competency?.score}/100</div>
                                    </CardContent>
                                  </Card>
                                  <Card className="rounded-[0.875rem]">
                                    <CardContent className="p-4">
                                      <div className="text-xs text-muted-foreground mb-1">Communication</div>
                                      <div className="text-2xl font-bold">{analysisResponse.result.communication_skills?.score}/100</div>
                                    </CardContent>
                                  </Card>
                                  <Card className="rounded-[0.875rem]">
                                    <CardContent className="p-4">
                                      <div className="text-xs text-muted-foreground mb-1">Cultural Fit</div>
                                      <div className="text-2xl font-bold">{analysisResponse.result.cultural_fit?.score}/100</div>
                                    </CardContent>
                                  </Card>
                                </div>

                                {analysisResponse.result.hiring_recommendation && (
                                  <Card className="rounded-[0.875rem] bg-primary/5 border-primary/20">
                                    <CardContent className="p-4">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Award className="w-5 h-5 text-primary" />
                                        <div className="font-semibold">Hiring Recommendation: {analysisResponse.result.hiring_recommendation.decision}</div>
                                      </div>
                                      <div className="text-sm mb-2">
                                        <strong>Confidence:</strong> {analysisResponse.result.hiring_recommendation.confidence_score}%
                                      </div>
                                      <p className="text-sm text-muted-foreground">{analysisResponse.result.hiring_recommendation.summary}</p>
                                    </CardContent>
                                  </Card>
                                )}
                              </div>
                            </ScrollArea>
                          )}
                        </div>
                      </TabsContent>

                      {/* Offer Tab */}
                      <TabsContent value="offer" className="space-y-6">
                        <div className="space-y-4">
                          <h3 className="font-semibold">Compensation Negotiation</h3>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Budget Base Salary</Label>
                              <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                  type="number"
                                  value={baseSalary}
                                  onChange={(e) => setBaseSalary(e.target.value)}
                                  className="rounded-[0.875rem] pl-10"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Candidate Expectations</Label>
                              <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                  type="number"
                                  value={candidateExpectations}
                                  onChange={(e) => setCandidateExpectations(e.target.value)}
                                  className="rounded-[0.875rem] pl-10"
                                />
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={handleNegotiateOffer}
                            disabled={loadingCompensation}
                            className="rounded-[0.875rem]"
                          >
                            {loadingCompensation ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Generating Offer...
                              </>
                            ) : (
                              <>
                                <DollarSign className="w-4 h-4 mr-2" />
                                Generate Negotiation Strategy
                              </>
                            )}
                          </Button>

                          {compensationResponse && (
                            <ScrollArea className="h-[500px]">
                              <div className="space-y-6 pr-4">
                                {/* Recommended Offer */}
                                {compensationResponse.result.recommended_offer && (
                                  <Card className="rounded-[0.875rem]">
                                    <CardHeader>
                                      <CardTitle>Recommended Offer</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                      <div className="flex justify-between">
                                        <span className="text-muted-foreground">Base Salary</span>
                                        <span className="font-semibold">${compensationResponse.result.recommended_offer.base_salary.toLocaleString()}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-muted-foreground">Signing Bonus</span>
                                        <span className="font-semibold">${compensationResponse.result.recommended_offer.signing_bonus.toLocaleString()}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-muted-foreground">Equity Value</span>
                                        <span className="font-semibold">${compensationResponse.result.recommended_offer.equity_value.toLocaleString()}</span>
                                      </div>
                                      <Separator />
                                      <div className="flex justify-between text-lg">
                                        <span className="font-semibold">Total Compensation</span>
                                        <span className="font-bold text-primary">${compensationResponse.result.recommended_offer.total_compensation.toLocaleString()}</span>
                                      </div>
                                    </CardContent>
                                  </Card>
                                )}

                                {/* Negotiation Strategy */}
                                {compensationResponse.result.negotiation_strategy && (
                                  <div>
                                    <h4 className="font-semibold mb-3">Negotiation Strategy</h4>
                                    <div className="space-y-3">
                                      <div className="p-4 bg-muted rounded-[0.875rem]">
                                        <div className="text-sm font-medium mb-1">Opening Position</div>
                                        <p className="text-sm">{compensationResponse.result.negotiation_strategy.opening_position}</p>
                                      </div>
                                      {compensationResponse.result.negotiation_strategy.fallback_positions && (
                                        <div>
                                          <div className="text-sm font-medium mb-2">Fallback Positions</div>
                                          <ul className="space-y-1">
                                            {compensationResponse.result.negotiation_strategy.fallback_positions.map((pos: string, i: number) => (
                                              <li key={i} className="text-sm text-muted-foreground ml-4">• {pos}</li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Counter Offer Scenarios */}
                                {compensationResponse.result.counter_offer_scenarios && (
                                  <div>
                                    <h4 className="font-semibold mb-3">Counter-Offer Scenarios</h4>
                                    <div className="space-y-3">
                                      {compensationResponse.result.counter_offer_scenarios.map((scenario: any, index: number) => (
                                        <Card key={index} className="rounded-[0.875rem]">
                                          <CardContent className="p-4">
                                            <div className="font-medium mb-2">{scenario.scenario_name}</div>
                                            <div className="space-y-1 text-sm">
                                              <div><strong>Request:</strong> ${scenario.candidate_request.toLocaleString()}</div>
                                              <div><strong>Response:</strong> {scenario.recommended_response}</div>
                                              <div className="flex items-center gap-2">
                                                <strong>Acceptance Probability:</strong>
                                                <Badge variant="secondary">{scenario.probability_of_acceptance}%</Badge>
                                              </div>
                                            </div>
                                          </CardContent>
                                        </Card>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Offer Letter Draft */}
                                {compensationResponse.result.offer_letter_draft && (
                                  <div>
                                    <h4 className="font-semibold mb-3">Draft Offer Letter</h4>
                                    <Card className="rounded-[0.875rem]">
                                      <CardContent className="p-4">
                                        <pre className="text-sm whitespace-pre-wrap font-sans">
                                          {compensationResponse.result.offer_letter_draft}
                                        </pre>
                                      </CardContent>
                                    </Card>
                                  </div>
                                )}
                              </div>
                            </ScrollArea>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
