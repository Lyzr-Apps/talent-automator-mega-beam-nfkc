import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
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
  Loader2,
  Plus,
  X,
  Sparkles,
  MapPin,
  DollarSign,
  Clock
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent ID
const CANDIDATE_SOURCING_AGENT_ID = '69a083ff488a186a311cc206'

// Shared Sidebar component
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

// Candidate result card
function CandidateResultCard({ candidate }: { candidate: any }) {
  return (
    <Card className="rounded-[0.875rem] mb-4">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold">{candidate.name}</h3>
              <Badge variant="secondary">{candidate.match_score}% match</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-1">{candidate.title}</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              {candidate.location}
            </div>
          </div>
          <Link to={`/candidate/${candidate.name.replace(/\s+/g, '-').toLowerCase()}`}>
            <Button size="sm" className="rounded-[0.875rem]">View Profile</Button>
          </Link>
        </div>

        <p className="text-sm text-muted-foreground mb-4">{candidate.summary}</p>

        <div className="space-y-3">
          <div>
            <div className="text-xs font-medium text-muted-foreground mb-2">Skills</div>
            <div className="flex flex-wrap gap-2">
              {candidate.skills.map((skill: string, index: number) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>{candidate.experience_years} years experience</span>
            </div>
            {candidate.linkedin_url && (
              <a
                href={candidate.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                LinkedIn Profile
              </a>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function JobSetup() {
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [requirements, setRequirements] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [salaryRange, setSalaryRange] = useState([100000, 150000])
  const [timeline, setTimeline] = useState('')

  const [loading, setLoading] = useState(false)
  const [sourcingResponse, setSourcingResponse] = useState<NormalizedAgentResponse | null>(null)

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()])
      setSkillInput('')
    }
  }

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove))
  }

  const handleSourceCandidates = async () => {
    setLoading(true)
    try {
      const searchQuery = `${jobTitle} with skills: ${skills.join(', ')}. ${requirements}`
      const result = await callAIAgent(
        searchQuery,
        CANDIDATE_SOURCING_AGENT_ID
      )
      if (result.success) {
        setSourcingResponse(result.response)
      }
    } catch (error) {
      console.error('Error sourcing candidates:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPath="/job-setup" />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="mb-6">
              <h2 className="text-3xl font-bold">Job Setup & Candidate Sourcing</h2>
              <p className="text-muted-foreground mt-2">
                Define your job requirements and let AI source the best candidates
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8">
              {/* Left Column - Job Details Form */}
              <div className="space-y-6">
                <Card className="rounded-[0.875rem]">
                  <CardHeader>
                    <CardTitle>Job Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Job Title */}
                    <div className="space-y-2">
                      <Label htmlFor="title">Job Title</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Senior Full-Stack Engineer"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className="rounded-[0.875rem]"
                      />
                    </div>

                    {/* Job Description */}
                    <div className="space-y-2">
                      <Label htmlFor="description">Job Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe the role, responsibilities, and what the candidate will be working on..."
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        className="rounded-[0.875rem] min-h-[120px]"
                      />
                    </div>

                    {/* Requirements */}
                    <div className="space-y-2">
                      <Label htmlFor="requirements">Requirements</Label>
                      <Textarea
                        id="requirements"
                        placeholder="List the must-have qualifications, certifications, or experience..."
                        value={requirements}
                        onChange={(e) => setRequirements(e.target.value)}
                        className="rounded-[0.875rem] min-h-[100px]"
                      />
                    </div>

                    {/* Skills */}
                    <div className="space-y-2">
                      <Label>Required Skills</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a skill..."
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleAddSkill()
                            }
                          }}
                          className="rounded-[0.875rem]"
                        />
                        <Button
                          type="button"
                          size="icon"
                          onClick={handleAddSkill}
                          className="rounded-[0.875rem]"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {skills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="gap-1">
                              {skill}
                              <button
                                onClick={() => handleRemoveSkill(skill)}
                                className="ml-1 hover:bg-muted rounded-full p-0.5"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Salary Range */}
                    <div className="space-y-2">
                      <Label>Salary Range (USD)</Label>
                      <div className="pt-2">
                        <Slider
                          min={50000}
                          max={300000}
                          step={5000}
                          value={salaryRange}
                          onValueChange={setSalaryRange}
                        />
                        <div className="flex items-center justify-between mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {salaryRange[0].toLocaleString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {salaryRange[1].toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="space-y-2">
                      <Label htmlFor="timeline">Hiring Timeline</Label>
                      <Input
                        id="timeline"
                        placeholder="e.g., Need to fill within 30 days"
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        className="rounded-[0.875rem]"
                      />
                    </div>

                    {/* Source Candidates Button */}
                    <Button
                      size="lg"
                      className="w-full rounded-[0.875rem]"
                      onClick={handleSourceCandidates}
                      disabled={loading || !jobTitle || skills.length === 0}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sourcing Candidates...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Source Candidates with AI
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Sourcing Results */}
              <div>
                <Card className="rounded-[0.875rem]">
                  <CardHeader>
                    <CardTitle>Candidate Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!sourcingResponse && !loading && (
                      <div className="text-center py-12 text-muted-foreground">
                        <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Fill in the job details and click Source Candidates</p>
                        <p className="text-sm mt-2">AI will find the best matches for you</p>
                      </div>
                    )}

                    {loading && (
                      <div className="text-center py-12">
                        <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary" />
                        <p className="text-muted-foreground">Searching for candidates...</p>
                      </div>
                    )}

                    {sourcingResponse && !loading && (
                      <ScrollArea className="h-[calc(100vh-280px)]">
                        <div className="pr-4">
                          {/* Search Summary */}
                          {sourcingResponse.result.search_query && (
                            <div className="mb-6 p-4 bg-muted rounded-[0.875rem]">
                              <div className="text-sm font-medium mb-2">Search Query</div>
                              <p className="text-sm text-muted-foreground">
                                {sourcingResponse.result.search_query}
                              </p>
                              <div className="mt-3 flex items-center gap-2">
                                <Badge variant="secondary">
                                  {sourcingResponse.result.total_found} candidates found
                                </Badge>
                              </div>
                            </div>
                          )}

                          {/* Candidate Cards */}
                          {sourcingResponse.result.candidates && sourcingResponse.result.candidates.length > 0 ? (
                            sourcingResponse.result.candidates.map((candidate: any, index: number) => (
                              <CandidateResultCard key={index} candidate={candidate} />
                            ))
                          ) : (
                            <div className="text-center py-8 text-muted-foreground">
                              <p>No candidates found matching your criteria</p>
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    )}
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
