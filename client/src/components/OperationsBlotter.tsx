import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { FileCheck, DollarSign, Calendar, Plus, Check } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface FilledOrder {
  id: string;
  timestamp: string;
  client: string;
  clientId: string;
  side: string;
  instrument: string;
  instrumentName: string;
  quantity: number;
  executions: {
    id: string;
    quantity: number;
    price: number;
    broker: string;
    timestamp: string;
  }[];
  fees?: {
    commission?: number;
    clearingFee?: number;
    exchangeFee?: number;
    regulatoryFee?: number;
  };
  status: "FILLED" | "ENRICHED" | "BOOKED";
  enrichedBy?: string;
  bookedBy?: string;
}

// Mock data for filled orders //todo: remove mock functionality
const mockFilledOrders: FilledOrder[] = [
  {
    id: "ORD-123458",
    timestamp: "2024-01-15 10:30:15",
    client: "Pension Fund Alpha",
    clientId: "1",
    side: "BUY",
    instrument: "AAPL",
    instrumentName: "Apple Inc",
    quantity: 1000,
    executions: [
      {
        id: "EXE-001",
        quantity: 500,
        price: 150.25,
        broker: "Goldman Sachs",
        timestamp: "2024-01-15 10:30:15"
      },
      {
        id: "EXE-002",
        quantity: 500,
        price: 150.30,
        broker: "Goldman Sachs", 
        timestamp: "2024-01-15 10:32:20"
      }
    ],
    status: "FILLED"
  },
  {
    id: "ORD-123459",
    timestamp: "2024-01-15 11:15:32",
    client: "Mutual Fund Beta",
    clientId: "2",
    side: "SELL",
    instrument: "GOOGL",
    instrumentName: "Alphabet Inc",
    quantity: 500,
    executions: [
      {
        id: "EXE-003",
        quantity: 500,
        price: 2750.80,
        broker: "Morgan Stanley",
        timestamp: "2024-01-15 11:15:32"
      }
    ],
    fees: {
      commission: 68.77,
      clearingFee: 1.50,
      exchangeFee: 0.75,
      regulatoryFee: 13.75
    },
    status: "ENRICHED",
    enrichedBy: "mike.chen"
  }
]

interface Portfolio {
  clientId: string;
  clientName: string;
  holdings: Record<string, number>;
}

// Mock portfolio data //todo: remove mock functionality
const mockPortfolios: Portfolio[] = [
  { clientId: "1", clientName: "Pension Fund Alpha", holdings: { AAPL: 5000, GOOGL: 2000, MSFT: 3000 } },
  { clientId: "2", clientName: "Mutual Fund Beta", holdings: { AAPL: 3000, GOOGL: 1500, TSLA: 1000 } }
]

interface OperationsBlotterProps {
  username: string
}

export function OperationsBlotter({ username }: OperationsBlotterProps) {
  const { toast } = useToast()
  const [orders, setOrders] = useState(mockFilledOrders)
  const [portfolios, setPortfolios] = useState(mockPortfolios)
  const [selectedOrder, setSelectedOrder] = useState<FilledOrder | null>(null)
  const [feeData, setFeeData] = useState({
    commission: "",
    clearingFee: "",
    exchangeFee: "",
    regulatoryFee: ""
  })

  const enrichOrder = (orderId: string) => {
    if (!feeData.commission || !feeData.clearingFee || !feeData.exchangeFee || !feeData.regulatoryFee) return

    const fees = {
      commission: parseFloat(feeData.commission),
      clearingFee: parseFloat(feeData.clearingFee),
      exchangeFee: parseFloat(feeData.exchangeFee),
      regulatoryFee: parseFloat(feeData.regulatoryFee)
    }

    setOrders(orders.map(order =>
      order.id === orderId
        ? { ...order, fees, status: "ENRICHED" as const, enrichedBy: username }
        : order
    ))

    console.log(`Order ${orderId} enriched with fees:`, fees)
    toast({
      title: "Order Enriched",
      description: `Order ${orderId} has been enriched with fees.`,
    })

    // Reset form
    setFeeData({
      commission: "",
      clearingFee: "",
      exchangeFee: "",
      regulatoryFee: ""
    })
  }

  const bookTrade = (orderId: string) => {
    const order = orders.find(o => o.id === orderId)
    if (!order || order.status !== "ENRICHED") return

    // Update order status
    setOrders(orders.map(o =>
      o.id === orderId
        ? { ...o, status: "BOOKED" as const, bookedBy: username }
        : o
    ))

    // Update client portfolio
    const currentPortfolio = portfolios.find(p => p.clientId === order.clientId)
    if (currentPortfolio) {
      const totalQuantity = order.executions.reduce((sum, exec) => sum + exec.quantity, 0)
      const updatedHoldings = { ...currentPortfolio.holdings }
      
      if (order.side === "BUY") {
        updatedHoldings[order.instrument as keyof typeof updatedHoldings] = 
          (updatedHoldings[order.instrument as keyof typeof updatedHoldings] || 0) + totalQuantity
      } else {
        updatedHoldings[order.instrument as keyof typeof updatedHoldings] = 
          (updatedHoldings[order.instrument as keyof typeof updatedHoldings] || 0) - totalQuantity
      }

      setPortfolios(portfolios.map(p =>
        p.clientId === order.clientId
          ? { ...p, holdings: updatedHoldings }
          : p
      ))
    }

    console.log(`Trade booked for order: ${orderId}`)
    toast({
      title: "Trade Booked",
      description: `Order ${orderId} has been booked to client portfolio.`,
    })
  }

  const calculateOrderValue = (order: FilledOrder) => {
    return order.executions.reduce((total, exec) => total + (exec.quantity * exec.price), 0)
  }

  const calculateTotalFees = (fees?: FilledOrder['fees']) => {
    if (!fees) return 0
    return (fees.commission || 0) + (fees.clearingFee || 0) + (fees.exchangeFee || 0) + (fees.regulatoryFee || 0)
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "FILLED": return "secondary"
      case "ENRICHED": return "default"
      case "BOOKED": return "outline"
      default: return "secondary"
    }
  }

  const getSideBadgeVariant = (side: string) => {
    return side === "BUY" ? "outline" : "secondary"
  }

  return (
    <div className="space-y-6">
      {/* Operations Blotter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5" />
            Operations Blotter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Side</TableHead>
                <TableHead>Instrument</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Order Value</TableHead>
                <TableHead>Total Fees</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-sm" data-testid={`order-id-${order.id}`}>
                    {order.id}
                  </TableCell>
                  <TableCell>{order.client}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={getSideBadgeVariant(order.side)}
                      className={order.side === "BUY" ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300" 
                                : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"}
                    >
                      {order.side}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{order.instrument}</div>
                      <div className="text-sm text-muted-foreground">{order.instrumentName}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {order.quantity.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    ${calculateOrderValue(order).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    ${calculateTotalFees(order.fees).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedOrder(order)}
                            data-testid={`button-manage-${order.id}`}
                          >
                            Manage
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                          <DialogHeader>
                            <DialogTitle>Order Management & Fee Enrichment</DialogTitle>
                          </DialogHeader>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Order Details */}
                            <div className="space-y-4">
                              <h3 className="text-lg font-medium">Order Details</h3>
                              <div className="space-y-2 text-sm">
                                <div><strong>Order ID:</strong> {selectedOrder?.id}</div>
                                <div><strong>Client:</strong> {selectedOrder?.client}</div>
                                <div><strong>Instrument:</strong> {selectedOrder?.instrument} - {selectedOrder?.instrumentName}</div>
                                <div><strong>Side:</strong> 
                                  <Badge 
                                    variant={getSideBadgeVariant(selectedOrder?.side || "")}
                                    className={`ml-2 ${selectedOrder?.side === "BUY" ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300" 
                                              : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"}`}
                                  >
                                    {selectedOrder?.side}
                                  </Badge>
                                </div>
                                <div><strong>Quantity:</strong> {selectedOrder?.quantity?.toLocaleString()}</div>
                                <div><strong>Order Value:</strong> ${selectedOrder ? calculateOrderValue(selectedOrder).toFixed(2) : "0.00"}</div>
                              </div>

                              <Separator />

                              <h4 className="font-medium">Executions</h4>
                              <div className="space-y-2">
                                {selectedOrder?.executions.map((execution, idx) => (
                                  <div key={execution.id} className="text-sm p-2 bg-muted/50 rounded">
                                    <div><strong>Execution {idx + 1}:</strong> {execution.quantity.toLocaleString()} @ ${execution.price.toFixed(2)}</div>
                                    <div><strong>Broker:</strong> {execution.broker}</div>
                                    <div><strong>Time:</strong> {execution.timestamp}</div>
                                  </div>
                                ))}
                              </div>

                              {selectedOrder?.status === "FILLED" && (
                                <>
                                  <Separator />
                                  <h4 className="font-medium">Add Fees</h4>
                                  <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-2">
                                      <div>
                                        <Label htmlFor="commission">Commission ($)</Label>
                                        <Input
                                          id="commission"
                                          type="number"
                                          step="0.01"
                                          min="0"
                                          value={feeData.commission}
                                          onChange={(e) => setFeeData({...feeData, commission: e.target.value})}
                                          data-testid="input-commission"
                                        />
                                      </div>
                                      <div>
                                        <Label htmlFor="clearing">Clearing Fee ($)</Label>
                                        <Input
                                          id="clearing"
                                          type="number"
                                          step="0.01"
                                          min="0"
                                          value={feeData.clearingFee}
                                          onChange={(e) => setFeeData({...feeData, clearingFee: e.target.value})}
                                          data-testid="input-clearing"
                                        />
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div>
                                        <Label htmlFor="exchange">Exchange Fee ($)</Label>
                                        <Input
                                          id="exchange"
                                          type="number"
                                          step="0.01"
                                          min="0"
                                          value={feeData.exchangeFee}
                                          onChange={(e) => setFeeData({...feeData, exchangeFee: e.target.value})}
                                          data-testid="input-exchange"
                                        />
                                      </div>
                                      <div>
                                        <Label htmlFor="regulatory">Regulatory Fee ($)</Label>
                                        <Input
                                          id="regulatory"
                                          type="number"
                                          step="0.01"
                                          min="0"
                                          value={feeData.regulatoryFee}
                                          onChange={(e) => setFeeData({...feeData, regulatoryFee: e.target.value})}
                                          data-testid="input-regulatory"
                                        />
                                      </div>
                                    </div>
                                    <Button 
                                      onClick={() => enrichOrder(selectedOrder!.id)}
                                      disabled={!feeData.commission || !feeData.clearingFee || !feeData.exchangeFee || !feeData.regulatoryFee}
                                      className="w-full"
                                      data-testid="button-enrich-order"
                                    >
                                      <Plus className="h-4 w-4 mr-2" />
                                      Enrich Order
                                    </Button>
                                  </div>
                                </>
                              )}
                            </div>

                            {/* Fees and Booking */}
                            <div className="space-y-4">
                              <h3 className="text-lg font-medium">Fee Breakdown</h3>
                              {selectedOrder?.fees ? (
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span>Commission:</span>
                                    <span>${selectedOrder.fees.commission?.toFixed(2) || "0.00"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Clearing Fee:</span>
                                    <span>${selectedOrder.fees.clearingFee?.toFixed(2) || "0.00"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Exchange Fee:</span>
                                    <span>${selectedOrder.fees.exchangeFee?.toFixed(2) || "0.00"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Regulatory Fee:</span>
                                    <span>${selectedOrder.fees.regulatoryFee?.toFixed(2) || "0.00"}</span>
                                  </div>
                                  <Separator />
                                  <div className="flex justify-between font-medium">
                                    <span>Total Fees:</span>
                                    <span>${calculateTotalFees(selectedOrder.fees).toFixed(2)}</span>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center text-muted-foreground py-4">
                                  No fees added yet
                                </div>
                              )}

                              <Separator />

                              <h4 className="font-medium">Booking Status</h4>
                              <div className="space-y-2">
                                {selectedOrder?.enrichedBy && (
                                  <div className="text-sm">
                                    <strong>Enriched by:</strong> {selectedOrder.enrichedBy}
                                  </div>
                                )}
                                {selectedOrder?.bookedBy && (
                                  <div className="text-sm">
                                    <strong>Booked by:</strong> {selectedOrder.bookedBy}
                                  </div>
                                )}
                                
                                {selectedOrder?.status === "ENRICHED" && (
                                  <Button 
                                    onClick={() => bookTrade(selectedOrder.id)}
                                    className="w-full"
                                    data-testid="button-book-trade"
                                  >
                                    <Check className="h-4 w-4 mr-2" />
                                    Book Trade
                                  </Button>
                                )}
                                
                                {selectedOrder?.status === "BOOKED" && (
                                  <div className="text-center text-green-600 dark:text-green-400 py-2">
                                    ✓ Trade has been booked to client portfolio
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Client Portfolios Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Client Portfolios
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {portfolios.map((portfolio) => (
              <Card key={portfolio.clientId}>
                <CardHeader>
                  <CardTitle className="text-base">{portfolio.clientName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(portfolio.holdings).map(([symbol, quantity]) => (
                      <div key={symbol} className="flex justify-between p-2 bg-muted/50 rounded">
                        <span className="font-medium">{symbol}</span>
                        <span>{quantity.toLocaleString()} shares</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}