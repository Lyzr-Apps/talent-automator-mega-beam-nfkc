import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  Search,
  Bell,
  Download,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Calendar,
  Filter
} from 'lucide-react'
import { cn } from '@/lib/utils'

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

// Mock data for reports
const TIME_TO_HIRE_DATA = [
  { month: 'Jan', days: 28 },
  { month: 'Feb', days: 25 },
  { month: 'Mar', days: 22 },
  { month: 'Apr', days: 24 },
  { month: 'May', days: 21 },
  { month: 'Jun', days: 19 },
]

const SOURCE_EFFECTIVENESS = [
  { source: 'LinkedIn', candidates: 45, hired: 12, rate: 26.7 },
  { source: 'Referrals', candidates: 30, hired: 15, rate: 50.0 },
  { source: 'Job Boards', candidates: 60, hired: 8, rate: 13.3 },
  { source: 'Direct Apply', candidates: 25, hired: 5, rate: 20.0 },
]

const STAGE_CONVERSION = [
  { stage: 'Sourced', count: 160, conversion: 100 },
  { stage: 'Matched', count: 120, conversion: 75 },
  { stage: 'Screening', count: 80, conversion: 50 },
  { stage: 'Interview', count: 50, conversion: 31.3 },
  { stage: 'Offer', count: 30, conversion: 18.8 },
  { stage: 'Hired', count: 24, conversion: 15 },
]

const COMPLETED_HIRES = [
  { id: 1, name: 'Sarah Johnson', role: 'Senior Engineer', department: 'Engineering', hireDate: '2024-01-15', timeToHire: 18, offerAcceptance: 'First Offer' },
  { id: 2, name: 'Michael Chen', role: 'Product Manager', department: 'Product', hireDate: '2024-01-22', timeToHire: 25, offerAcceptance: 'Counter Offer' },
  { id: 3, name: 'Emily Rodriguez', role: 'UX Designer', department: 'Design', hireDate: '2024-02-03', timeToHire: 22, offerAcceptance: 'First Offer' },
  { id: 4, name: 'David Kim', role: 'Backend Engineer', department: 'Engineering', hireDate: '2024-02-14', timeToHire: 19, offerAcceptance: 'First Offer' },
  { id: 5, name: 'Jessica Wu', role: 'Data Scientist', department: 'Data', hireDate: '2024-02-28', timeToHire: 31, offerAcceptance: 'Counter Offer' },
  { id: 6, name: 'Robert Taylor', role: 'DevOps Engineer', department: 'Engineering', hireDate: '2024-03-10', timeToHire: 16, offerAcceptance: 'First Offer' },
]

// Simple bar chart component
function BarChart({ data, height = 200 }: { data: any[], height?: number }) {
  const maxValue = Math.max(...data.map(d => d.days || d.count || 0))

  return (
    <div className="flex items-end gap-4 h-full" style={{ height }}>
      {data.map((item, index) => (
        <div key={index} className="flex-1 flex flex-col items-center gap-2">
          <div className="relative w-full flex items-end" style={{ height: height - 40 }}>
            <div
              className="w-full bg-primary rounded-t-[0.5rem] transition-all hover:opacity-80"
              style={{
                height: `${((item.days || item.count) / maxValue) * 100}%`,
                minHeight: '4px'
              }}
            />
          </div>
          <div className="text-xs text-muted-foreground font-medium">{item.month || item.stage}</div>
          <div className="text-xs font-semibold">{item.days || item.count}</div>
        </div>
      ))}
    </div>
  )
}

// Funnel visualization
function ConversionFunnel({ data }: { data: any[] }) {
  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{item.stage}</span>
            <span className="text-muted-foreground">{item.count} ({item.conversion.toFixed(1)}%)</span>
          </div>
          <div className="h-12 bg-muted rounded-[0.875rem] overflow-hidden relative">
            <div
              className="h-full bg-primary flex items-center justify-center text-white font-semibold transition-all"
              style={{ width: `${item.conversion}%` }}
            >
              {item.conversion > 20 && `${item.conversion.toFixed(0)}%`}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Reports() {
  const [roleFilter, setRoleFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [dateRangeFilter, setDateRangeFilter] = useState('all')

  const filteredHires = COMPLETED_HIRES.filter(hire => {
    if (departmentFilter !== 'all' && hire.department !== departmentFilter) return false
    return true
  })

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPath="/reports" />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-auto">
          <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold">Reports & Analytics</h2>
                <p className="text-muted-foreground mt-2">
                  Track hiring metrics and optimize your recruitment process
                </p>
              </div>
              <Button className="rounded-[0.875rem]">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>

            {/* Filter Bar */}
            <Card className="rounded-[0.875rem]">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Filters:</span>
                  </div>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-[180px] rounded-[0.875rem]">
                      <SelectValue placeholder="All Roles" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="engineer">Engineer</SelectItem>
                      <SelectItem value="designer">Designer</SelectItem>
                      <SelectItem value="product">Product Manager</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger className="w-[180px] rounded-[0.875rem]">
                      <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      <SelectItem value="Engineering">Engineering</SelectItem>
                      <SelectItem value="Product">Product</SelectItem>
                      <SelectItem value="Design">Design</SelectItem>
                      <SelectItem value="Data">Data</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={dateRangeFilter} onValueChange={setDateRangeFilter}>
                    <SelectTrigger className="w-[180px] rounded-[0.875rem]">
                      <SelectValue placeholder="Date Range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="30">Last 30 Days</SelectItem>
                      <SelectItem value="90">Last 90 Days</SelectItem>
                      <SelectItem value="180">Last 6 Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Charts Grid */}
            <div className="grid grid-cols-2 gap-8">
              {/* Time to Hire Trends */}
              <Card className="rounded-[0.875rem]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Time-to-Hire Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <BarChart data={TIME_TO_HIRE_DATA} height={240} />
                  <div className="mt-4 p-3 bg-muted rounded-[0.875rem] flex items-center gap-2 text-sm">
                    <TrendingDown className="w-4 h-4 text-green-600" />
                    <span className="text-green-600 font-medium">32% decrease</span>
                    <span className="text-muted-foreground">in time-to-hire over 6 months</span>
                  </div>
                </CardContent>
              </Card>

              {/* Source Effectiveness */}
              <Card className="rounded-[0.875rem]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5" />
                    Source Effectiveness
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {SOURCE_EFFECTIVENESS.map((source, index) => (
                      <div key={index}>
                        <div className="flex items-center justify-between mb-2 text-sm">
                          <span className="font-medium">{source.source}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-muted-foreground">{source.hired}/{source.candidates}</span>
                            <Badge variant={source.rate > 30 ? 'default' : 'secondary'}>
                              {source.rate}%
                            </Badge>
                          </div>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${source.rate}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-muted rounded-[0.875rem] flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Best source:</span>
                    <span className="text-muted-foreground">Referrals (50% conversion)</span>
                  </div>
                </CardContent>
              </Card>

              {/* Stage Conversion Funnel */}
              <Card className="rounded-[0.875rem] col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Stage Conversion Funnel
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ConversionFunnel data={STAGE_CONVERSION} />
                  <div className="mt-6 grid grid-cols-3 gap-4">
                    <div className="p-4 bg-muted rounded-[0.875rem]">
                      <div className="text-2xl font-bold">15%</div>
                      <div className="text-sm text-muted-foreground mt-1">Overall Conversion Rate</div>
                    </div>
                    <div className="p-4 bg-muted rounded-[0.875rem]">
                      <div className="text-2xl font-bold">50%</div>
                      <div className="text-sm text-muted-foreground mt-1">Interview to Offer</div>
                    </div>
                    <div className="p-4 bg-muted rounded-[0.875rem]">
                      <div className="text-2xl font-bold">80%</div>
                      <div className="text-sm text-muted-foreground mt-1">Offer Acceptance Rate</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Completed Hires Table */}
            <Card className="rounded-[0.875rem]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Completed Hires ({filteredHires.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Hire Date</TableHead>
                        <TableHead>Time to Hire</TableHead>
                        <TableHead>Offer Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredHires.map((hire) => (
                        <TableRow key={hire.id}>
                          <TableCell className="font-medium">{hire.name}</TableCell>
                          <TableCell>{hire.role}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{hire.department}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              {hire.hireDate}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={hire.timeToHire < 20 ? 'default' : 'secondary'}
                            >
                              {hire.timeToHire} days
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={hire.offerAcceptance === 'First Offer' ? 'default' : 'secondary'}
                            >
                              {hire.offerAcceptance}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
