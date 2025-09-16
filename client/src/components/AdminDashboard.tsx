import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Settings, Users, Building2, DollarSign, Plus, Edit, Trash2, BarChart3 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Mock data //todo: remove mock functionality
const mockClients = [
  { id: "1", name: "Pension Fund Alpha", code: "PFA", type: "Pension Fund", status: "Active" },
  { id: "2", name: "Mutual Fund Beta", code: "MFB", type: "Mutual Fund", status: "Active" },
  { id: "3", name: "Insurance Co Gamma", code: "ICG", type: "Insurance", status: "Inactive" },
  { id: "4", name: "Hedge Fund Delta", code: "HFD", type: "Hedge Fund", status: "Active" },
  { id: "5", name: "Endowment Epsilon", code: "EE", type: "Endowment", status: "Active" }
]

const mockBrokers = [
  { id: "1", name: "Goldman Sachs", code: "GS", commission: 0.05, status: "Active" },
  { id: "2", name: "Morgan Stanley", code: "MS", commission: 0.04, status: "Active" },
  { id: "3", name: "JP Morgan", code: "JPM", commission: 0.045, status: "Active" },
  { id: "4", name: "Credit Suisse", code: "CS", commission: 0.055, status: "Inactive" },
  { id: "5", name: "Deutsche Bank", code: "DB", commission: 0.05, status: "Active" }
]

const mockInstruments = [
  { id: "1", code: "AAPL", name: "Apple Inc", currency: "USD", type: "Stock", status: "Active" },
  { id: "2", code: "GOOGL", name: "Alphabet Inc", currency: "USD", type: "Stock", status: "Active" },
  { id: "3", code: "MSFT", name: "Microsoft Corp", currency: "USD", type: "Stock", status: "Active" },
  { id: "4", code: "TSLA", name: "Tesla Inc", currency: "USD", type: "Stock", status: "Inactive" },
  { id: "5", code: "NVDA", name: "NVIDIA Corp", currency: "USD", type: "Stock", status: "Active" }
]

const mockUsers = [
  { id: "1", username: "john.smith", role: "trader", name: "John Smith", status: "Active" },
  { id: "2", username: "sarah.jones", role: "account_manager", name: "Sarah Jones", status: "Active" },
  { id: "3", username: "mike.chen", role: "operations", name: "Mike Chen", status: "Active" },
  { id: "4", username: "admin", role: "admin", name: "System Admin", status: "Active" }
]

const mockFees = [
  { id: "1", name: "Commission", type: "percentage", value: 0.05, currency: "USD", status: "Active" },
  { id: "2", name: "Clearing Fee", type: "fixed", value: 1.50, currency: "USD", status: "Active" },
  { id: "3", name: "Exchange Fee", type: "fixed", value: 0.75, currency: "USD", status: "Active" },
  { id: "4", name: "Regulatory Fee", type: "percentage", value: 0.01, currency: "USD", status: "Active" }
]

export function AdminDashboard() {
  const { toast } = useToast()
  const [clients, setClients] = useState(mockClients)
  const [brokers, setBrokers] = useState(mockBrokers)
  const [instruments, setInstruments] = useState(mockInstruments)
  const [users, setUsers] = useState(mockUsers)
  const [fees, setFees] = useState(mockFees)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogType, setDialogType] = useState<"add" | "edit">("add")

  const handleAddNew = (type: string) => {
    setDialogType("add")
    setSelectedItem({ type, id: "", name: "", code: "", status: "Active" })
    setIsDialogOpen(true)
    console.log(`Adding new ${type}`)
  }

  const handleEdit = (item: any, type: string) => {
    setDialogType("edit")
    setSelectedItem({ ...item, type })
    setIsDialogOpen(true)
    console.log(`Editing ${type}:`, item)
  }

  const handleDelete = (id: string, type: string) => {
    console.log(`Deleting ${type} with id: ${id}`)
    
    switch (type) {
      case "client":
        setClients(clients.filter(c => c.id !== id))
        break
      case "broker":
        setBrokers(brokers.filter(b => b.id !== id))
        break
      case "instrument":
        setInstruments(instruments.filter(i => i.id !== id))
        break
      case "user":
        setUsers(users.filter(u => u.id !== id))
        break
      case "fee":
        setFees(fees.filter(f => f.id !== id))
        break
    }
    
    toast({
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Deleted`,
      description: `The ${type} has been successfully deleted.`,
    })
  }

  const getStatusBadgeVariant = (status: string) => {
    return status === "Active" ? "default" : "secondary"
  }

  const StatCard = ({ title, value, icon: Icon, description }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )

  const DataTable = ({ data, columns, type, onEdit, onDelete }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="capitalize">{type}s</CardTitle>
        <Button onClick={() => handleAddNew(type)} data-testid={`button-add-${type}`}>
          <Plus className="h-4 w-4 mr-2" />
          Add {type}
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column: string) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item: any) => (
              <TableRow key={item.id}>
                {columns.map((column: string) => (
                  <TableCell key={column}>
                    {column.toLowerCase() === "status" ? (
                      <Badge variant={getStatusBadgeVariant(item[column.toLowerCase()])} data-testid={`status-${item.id}`}>
                        {item[column.toLowerCase()]}
                      </Badge>
                    ) : column.toLowerCase() === "commission" || column.toLowerCase() === "value" ? (
                      item[column.toLowerCase()] ? 
                        (item.type === "percentage" ? `${item.value}%` : `$${item.value}`) :
                        item[column.toLowerCase()]
                    ) : (
                      item[column.toLowerCase()] || "—"
                    )}
                  </TableCell>
                ))}
                <TableCell>
                  <div className="flex gap-1">
                    <Button 
                      size="icon" 
                      variant="outline" 
                      className="h-8 w-8"
                      onClick={() => onEdit(item, type)}
                      data-testid={`button-edit-${item.id}`}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="outline" 
                      className="h-8 w-8"
                      onClick={() => onDelete(item.id, type)}
                      data-testid={`button-delete-${item.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6" />
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Clients" value={clients.filter(c => c.status === "Active").length} icon={Building2} description="Total active clients" />
        <StatCard title="Active Brokers" value={brokers.filter(b => b.status === "Active").length} icon={DollarSign} description="Available brokers" />
        <StatCard title="Instruments" value={instruments.filter(i => i.status === "Active").length} icon={BarChart3} description="Tradeable instruments" />
        <StatCard title="System Users" value={users.filter(u => u.status === "Active").length} icon={Users} description="Active users" />
      </div>

      {/* Data Management Tabs */}
      <Tabs defaultValue="clients" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="clients" data-testid="tab-clients">Clients</TabsTrigger>
          <TabsTrigger value="brokers" data-testid="tab-brokers">Brokers</TabsTrigger>
          <TabsTrigger value="instruments" data-testid="tab-instruments">Instruments</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
          <TabsTrigger value="fees" data-testid="tab-fees">Fees</TabsTrigger>
        </TabsList>

        <TabsContent value="clients">
          <DataTable 
            data={clients}
            columns={["Name", "Code", "Type", "Status"]}
            type="client"
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </TabsContent>

        <TabsContent value="brokers">
          <DataTable 
            data={brokers}
            columns={["Name", "Code", "Commission", "Status"]}
            type="broker"
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </TabsContent>

        <TabsContent value="instruments">
          <DataTable 
            data={instruments}
            columns={["Code", "Name", "Currency", "Type", "Status"]}
            type="instrument"
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </TabsContent>

        <TabsContent value="users">
          <DataTable 
            data={users}
            columns={["Username", "Name", "Role", "Status"]}
            type="user"
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </TabsContent>

        <TabsContent value="fees">
          <DataTable 
            data={fees}
            columns={["Name", "Type", "Value", "Currency", "Status"]}
            type="fee"
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </TabsContent>
      </Tabs>

      {/* Edit/Add Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogType === "add" ? "Add New" : "Edit"} {selectedItem?.type}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input 
                  id="name" 
                  value={selectedItem?.name || ""} 
                  onChange={(e) => setSelectedItem({...selectedItem, name: e.target.value})}
                  data-testid="input-dialog-name"
                />
              </div>
              <div>
                <Label htmlFor="code">Code</Label>
                <Input 
                  id="code" 
                  value={selectedItem?.code || ""} 
                  onChange={(e) => setSelectedItem({...selectedItem, code: e.target.value})}
                  data-testid="input-dialog-code"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  console.log(`${dialogType === "add" ? "Adding" : "Updating"} ${selectedItem?.type}:`, selectedItem)
                  setIsDialogOpen(false)
                  toast({
                    title: `${selectedItem?.type} ${dialogType === "add" ? "Added" : "Updated"}`,
                    description: `The ${selectedItem?.type} has been successfully ${dialogType === "add" ? "added" : "updated"}.`,
                  })
                }}
                data-testid="button-dialog-save"
              >
                {dialogType === "add" ? "Add" : "Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}