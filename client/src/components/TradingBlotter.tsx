import { useState, forwardRef, useImperativeHandle, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, Eye, Plus, Trash2, X, Edit } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { OrderEntryForm } from "./OrderEntryForm"

interface Order {
  id: string;
  timestamp: string;
  client: string;
  side: string;
  instrument: string;
  instrumentName: string;
  quantity: number;
  orderType: string;
  price?: number;
  timeInForce: string;
  status: string;
  assignedTo: string | null;
  executions: any[];
}

// Mock data for orders //todo: remove mock functionality
const mockOrders: Order[] = [
  {
    id: "ORD-123456",
    timestamp: "2024-01-15 09:30:15",
    client: "Pension Fund Alpha",
    side: "BUY",
    instrument: "AAPL",
    instrumentName: "Apple Inc",
    quantity: 1000,
    orderType: "LIMIT",
    price: 150.25,
    timeInForce: "GTC",
    status: "NEW",
    assignedTo: null,
    executions: []
  },
  {
    id: "ORD-123457",
    timestamp: "2024-01-15 09:45:32",
    client: "Mutual Fund Beta",
    side: "SELL",
    instrument: "GOOGL",
    instrumentName: "Alphabet Inc",
    quantity: 500,
    orderType: "MARKET",
    price: undefined,
    timeInForce: "DAY",
    status: "WORKING",
    assignedTo: "john.smith",
    executions: []
  }
]

const mockBrokers = [
  { id: "1", name: "Goldman Sachs" },
  { id: "2", name: "Morgan Stanley" },
  { id: "3", name: "JP Morgan" },
  { id: "4", name: "Credit Suisse" },
  { id: "5", name: "Deutsche Bank" }
]

interface TradingBlotterProps {
  username: string
  userRole?: string
  onNewOrderCreated?: (order: Order) => void
}

export interface TradingBlotterRef {
  takeOwnership: (orderId: string) => void
  releaseOwnership: (orderId: string) => void
}

export const TradingBlotter = forwardRef<TradingBlotterRef, TradingBlotterProps>(({ username, userRole, onNewOrderCreated }, ref) => {
  const { toast } = useToast()
  const [orders, setOrders] = useState(mockOrders)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [executionData, setExecutionData] = useState({
    quantity: "",
    price: "",
    broker: "",
    comments: ""
  })
  const [amendOrder, setAmendOrder] = useState<Order | null>(null)
  const [amendData, setAmendData] = useState({
    quantity: "",
    price: "",
    timeInForce: "",
    orderType: ""
  })

  // Handle order type changes - clear price for MARKET orders
  useEffect(() => {
    if (amendData.orderType === 'MARKET') {
      setAmendData(prev => ({ ...prev, price: '' }))
    }
  }, [amendData.orderType])

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    takeOwnership: (orderId: string) => takeOwnership(orderId),
    releaseOwnership: (orderId: string) => releaseOwnership(orderId)
  }))

  const cancelOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId)
    if (!order || order.status === "FILLED" || order.status === "BOOKED" || order.status === "CXLD") {
      toast({
        title: "Cannot Cancel Order",
        description: `Order ${orderId} cannot be cancelled in ${order?.status} status.`,
        variant: "destructive"
      })
      return
    }

    setOrders(orders.map(order => 
      order.id === orderId 
        ? { ...order, status: "CXLD" }
        : order
    ))
    
    toast({
      title: "Order Cancelled",
      description: `Order ${orderId} has been cancelled.`,
      variant: "destructive"
    })
  }

  const openAmendDialog = (order: Order) => {
    if (order.status === "FILLED" || order.status === "BOOKED" || order.status === "CXLD") {
      toast({
        title: "Cannot Amend Order",
        description: `Order ${order.id} cannot be amended in ${order.status} status.`,
        variant: "destructive"
      })
      return
    }
    setAmendOrder(order)
    setAmendData({
      quantity: order.quantity.toString(),
      price: order.price ? order.price.toString() : "",
      timeInForce: order.timeInForce,
      orderType: order.orderType
    })
  }

  const submitAmendment = () => {
    if (!amendOrder || !amendData.quantity) return
    
    // Determine effective order type after amendment
    const effectiveOrderType = (userRole === "account_manager" && amendData.orderType) 
      ? amendData.orderType 
      : amendOrder.orderType
    
    // Validate LIMIT orders have a price (applies to all users)
    if (effectiveOrderType === 'LIMIT' && !amendData.price) {
      toast({
        title: "Validation Error",
        description: "LIMIT orders require a price.",
        variant: "destructive"
      })
      return
    }
    
    const updatedOrder = {
      ...amendOrder,
      quantity: parseInt(amendData.quantity),
      price: amendData.price ? parseFloat(amendData.price) : undefined,
      timeInForce: amendData.timeInForce,
      ...(userRole === "account_manager" && amendData.orderType && {
        orderType: amendData.orderType
      })
    }
    
    setOrders(orders.map(order => 
      order.id === amendOrder.id ? updatedOrder : order
    ))
    
    toast({
      title: "Order Amended",
      description: `Order ${amendOrder.id} has been successfully amended.`
    })
    
    setAmendOrder(null)
    setAmendData({ quantity: "", price: "", timeInForce: "", orderType: "" })
  }

  const takeOwnership = (orderId: string) => {
    setOrders(orders.map(order => 
      order.id === orderId 
        ? { ...order, status: "WORKING", assignedTo: username }
        : order
    ))
    console.log(`Taking ownership of order: ${orderId}`)
    toast({
      title: "Order Assigned",
      description: `Order ${orderId} has been assigned to you.`,
    })
  }

  const releaseOwnership = (orderId: string) => {
    const order = orders.find(o => o.id === orderId)
    if (!order || order.status !== "WORKING" || order.assignedTo !== username) {
      toast({
        title: "Cannot Release Order",
        description: `You can only release orders that are assigned to you and in WORKING status.`,
        variant: "destructive"
      })
      return
    }

    setOrders(orders.map(order => 
      order.id === orderId 
        ? { ...order, status: "NEW", assignedTo: null }
        : order
    ))
    console.log(`Releasing ownership of order: ${orderId}`)
    toast({
      title: "Order Released",
      description: `Order ${orderId} has been released and is now available for assignment.`,
    })
  }

  const addExecution = () => {
    if (!selectedOrder || !executionData.quantity || !executionData.price || !executionData.broker) return
    
    // Prevent execution of cancelled orders
    if (selectedOrder.status === "CXLD") {
      toast({
        title: "Cannot Execute Order",
        description: "Cancelled orders cannot be executed.",
        variant: "destructive"
      })
      return
    }

    const executionPrice = parseFloat(executionData.price)
    
    // Validate execution price for limit orders
    const orderType = String(selectedOrder.orderType).toUpperCase()
    const orderSide = String(selectedOrder.side).toUpperCase()
    
    if (orderType === "LIMIT" && typeof selectedOrder.price === 'number') {
      const limitPrice = selectedOrder.price
      
      if (orderSide === "BUY" && executionPrice > limitPrice) {
        console.warn(`BUY limit validation triggered: execution ${executionPrice} > limit ${limitPrice}`)
        toast({
          title: "Execution Price Error",
          description: `Buy limit order execution price ($${executionPrice.toFixed(2)}) cannot exceed limit price ($${limitPrice.toFixed(2)}).`,
          variant: "destructive"
        })
        return
      }
      
      if (orderSide === "SELL" && executionPrice < limitPrice) {
        console.warn(`SELL limit validation triggered: execution ${executionPrice} < limit ${limitPrice}`)
        toast({
          title: "Execution Price Error",
          description: `Sell limit order execution price ($${executionPrice.toFixed(2)}) cannot be below limit price ($${limitPrice.toFixed(2)}).`,
          variant: "destructive"
        })
        return
      }
    }

    // Validate execution quantity to prevent over-filling the order
    const currentTotalExecuted = selectedOrder.executions.reduce((sum: number, exec: any) => sum + exec.quantity, 0)
    const newExecutionQuantity = parseFloat(executionData.quantity)
    const potentialTotal = currentTotalExecuted + newExecutionQuantity
    
    if (potentialTotal > selectedOrder.quantity) {
      const remaining = selectedOrder.quantity - currentTotalExecuted
      console.warn(`Over-fill validation triggered: potential total ${potentialTotal} > order quantity ${selectedOrder.quantity}`)
      toast({
        title: "Execution Quantity Error",
        description: `Execution quantity (${newExecutionQuantity.toLocaleString()}) would exceed remaining order quantity (${remaining.toLocaleString()}). Order quantity: ${selectedOrder.quantity.toLocaleString()}, Already filled: ${currentTotalExecuted.toLocaleString()}.`,
        variant: "destructive"
      })
      return
    }

    const execution = {
      id: `EXE-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleString(),
      quantity: parseFloat(executionData.quantity),
      price: executionPrice,
      broker: executionData.broker,
      comments: executionData.comments
    }

    const updatedOrder = {
      ...selectedOrder,
      executions: [...(selectedOrder.executions || []), execution]
    }

    setOrders(orders.map(order => 
      order.id === selectedOrder.id ? updatedOrder : order
    ))

    // Calculate if order is fully filled
    const totalExecuted = updatedOrder.executions.reduce((sum: number, exec: any) => sum + exec.quantity, 0)
    if (totalExecuted >= updatedOrder.quantity) {
      setOrders(orders.map(order => 
        order.id === selectedOrder.id 
          ? { ...updatedOrder, status: "FILLED" }
          : order
      ))
    }

    console.log("Execution added:", execution)
    toast({
      title: "Execution Added",
      description: `Execution ${execution.id} has been recorded.`,
    })

    // Reset form
    setExecutionData({
      quantity: "",
      price: "",
      broker: "",
      comments: ""
    })
  }

  const removeExecution = (orderId: string, executionId: string) => {
    const order = orders.find(o => o.id === orderId)
    if (!order) return

    const updatedExecutions = order.executions.filter((exec: any) => exec.id !== executionId)
    const updatedOrder = { 
      ...order, 
      executions: updatedExecutions,
      status: updatedExecutions.length === 0 ? "WORKING" : 
        updatedExecutions.reduce((sum, exec) => sum + exec.quantity, 0) >= order.quantity ? "FILLED" : "WORKING"
    }

    setOrders(orders.map(o => o.id === orderId ? updatedOrder : o))
    setSelectedOrder(updatedOrder)

    console.log(`Removed execution: ${executionId}`)
    toast({
      title: "Execution Removed",
      description: `Execution ${executionId} has been deleted.`,
    })
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "NEW": return "secondary"
      case "WORKING": return "default"
      case "FILLED": return "outline"
      case "BOOKED": return "outline"
      case "CXLD": return "destructive"
      default: return "secondary"
    }
  }

  const getSideBadgeVariant = (side: string) => {
    return side === "BUY" ? "outline" : "secondary"
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Trading Blotter
            </div>
            <OrderEntryForm onSubmit={(orderData) => {
              console.log("Order submitted:", orderData)
              
              // Create the new order object
              const newOrder: Order = {
                id: orderData.orderId,
                timestamp: new Date().toLocaleString(),
                client: orderData.clientName,
                side: orderData.side,
                instrument: orderData.instrumentCode,
                instrumentName: orderData.instrumentName,
                quantity: orderData.quantity,
                orderType: orderData.orderType,
                price: orderData.price || undefined,
                timeInForce: orderData.timeInForce,
                status: "NEW",
                assignedTo: null,
                executions: []
              }
              
              // Add the order to the local state
              setOrders(prevOrders => [...prevOrders, newOrder])
              
              // Trigger notification for traders
              if (onNewOrderCreated) {
                onNewOrderCreated(newOrder)
              }
              
              toast({
                title: "Order Created",
                description: `Order ${orderData.orderId} has been created successfully.`,
              })
            }} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Side</TableHead>
                <TableHead>Instrument</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow 
                  key={order.id}
                  className={order.status === "FILLED" || order.status === "BOOKED" ? "italic opacity-75" : ""}
                >
                  <TableCell className="font-mono text-sm" data-testid={`order-id-${order.id}`}>
                    {order.id}
                  </TableCell>
                  <TableCell className="text-sm">{order.timestamp}</TableCell>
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
                  <TableCell>{order.orderType}</TableCell>
                  <TableCell className="text-right">
                    {order.price ? `$${order.price.toFixed(2)}` : "Market"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {order.assignedTo || "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {/* Disable action buttons for executed orders (FILLED or BOOKED) */}
                      {!(order.status === "FILLED" || order.status === "BOOKED") && (
                        <>
                          {!order.assignedTo && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => takeOwnership(order.id)}
                              data-testid={`button-take-${order.id}`}
                            >
                              Take
                            </Button>
                          )}
                          {order.status === "WORKING" && order.assignedTo === username && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => releaseOwnership(order.id)}
                              data-testid={`button-release-${order.id}`}
                            >
                              Release
                            </Button>
                          )}
                          {(order.status === "NEW" || order.status === "WORKING") && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => openAmendDialog(order)}
                                data-testid={`button-amend-${order.id}`}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => cancelOrder(order.id)}
                                data-testid={`button-cancel-${order.id}`}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </>
                          )}
                        </>
                      )}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedOrder(order)}
                            data-testid={`button-view-${order.id}`}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                          <DialogHeader>
                            <DialogTitle>Order Details & Executions</DialogTitle>
                          </DialogHeader>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Order Details */}
                            <div className="space-y-4">
                              <h3 className="text-lg font-medium">Order Information</h3>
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
                                <div><strong>Order Type:</strong> {selectedOrder?.orderType}</div>
                                {selectedOrder?.price && <div><strong>Price:</strong> ${selectedOrder.price.toFixed(2)}</div>}
                                <div><strong>Time in Force:</strong> {selectedOrder?.timeInForce}</div>
                              </div>

                              <Separator />
                              
                              <h4 className="font-medium">Add Execution</h4>
                              <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <Label htmlFor="exec-quantity">Quantity</Label>
                                    <Input
                                      id="exec-quantity"
                                      type="number"
                                      min="1"
                                      value={executionData.quantity}
                                      onChange={(e) => setExecutionData({...executionData, quantity: e.target.value})}
                                      data-testid="input-exec-quantity"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="exec-price">Price</Label>
                                    <Input
                                      id="exec-price"
                                      type="number"
                                      step="0.01"
                                      min="0"
                                      value={executionData.price}
                                      onChange={(e) => setExecutionData({...executionData, price: e.target.value})}
                                      data-testid="input-exec-price"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <Label htmlFor="exec-broker">Broker</Label>
                                  <Select value={executionData.broker} onValueChange={(value) => setExecutionData({...executionData, broker: value})}>
                                    <SelectTrigger data-testid="select-exec-broker">
                                      <SelectValue placeholder="Select broker" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {mockBrokers.map((broker) => (
                                        <SelectItem key={broker.id} value={broker.name}>
                                          {broker.name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label htmlFor="exec-comments">Comments</Label>
                                  <Textarea
                                    id="exec-comments"
                                    value={executionData.comments}
                                    onChange={(e) => setExecutionData({...executionData, comments: e.target.value})}
                                    rows={2}
                                    data-testid="textarea-exec-comments"
                                  />
                                </div>
                                <Button 
                                  onClick={addExecution}
                                  disabled={!executionData.quantity || !executionData.price || !executionData.broker}
                                  className="w-full"
                                  data-testid="button-add-execution"
                                >
                                  <Plus className="h-4 w-4 mr-2" />
                                  Add Execution
                                </Button>
                              </div>
                            </div>

                            {/* Executions List */}
                            <div className="space-y-4">
                              <h3 className="text-lg font-medium">Executions</h3>
                              {selectedOrder?.executions?.length > 0 ? (
                                <div className="space-y-3">
                                  {selectedOrder.executions.map((execution: any) => (
                                    <Card key={execution.id} className="p-3">
                                      <div className="flex justify-between items-start">
                                        <div className="space-y-1 text-sm">
                                          <div><strong>ID:</strong> {execution.id}</div>
                                          <div><strong>Time:</strong> {execution.timestamp}</div>
                                          <div><strong>Qty:</strong> {execution.quantity.toLocaleString()}</div>
                                          <div><strong>Price:</strong> ${execution.price.toFixed(2)}</div>
                                          <div><strong>Broker:</strong> {execution.broker}</div>
                                          {execution.comments && <div><strong>Comments:</strong> {execution.comments}</div>}
                                        </div>
                                        <Button
                                          size="icon"
                                          variant="outline"
                                          className="h-8 w-8"
                                          onClick={() => removeExecution(selectedOrder.id, execution.id)}
                                          data-testid={`button-delete-exec-${execution.id}`}
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    </Card>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-center text-muted-foreground py-8">
                                  No executions recorded yet
                                </div>
                              )}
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

      {/* Amend Order Dialog */}
      <Dialog open={!!amendOrder} onOpenChange={() => setAmendOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Amend Order {amendOrder?.id}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="amend-quantity">Quantity</Label>
                <Input
                  id="amend-quantity"
                  type="number"
                  value={amendData.quantity}
                  onChange={(e) => setAmendData({...amendData, quantity: e.target.value})}
                  data-testid="input-amend-quantity"
                />
              </div>
              <div>
                <Label htmlFor="amend-price">Price</Label>
                <Input
                  id="amend-price"
                  type="number"
                  step="0.01"
                  value={amendData.price}
                  onChange={(e) => setAmendData({...amendData, price: e.target.value})}
                  placeholder={amendData.orderType === 'MARKET' ? 'Market price - no limit' : 'Enter limit price'}
                  disabled={amendData.orderType === 'MARKET'}
                  data-testid="input-amend-price"
                />
              </div>
            </div>
            
            {/* Order Type field - only for account managers */}
            {userRole === "account_manager" && (
              <div>
                <Label htmlFor="amend-order-type">Order Type</Label>
                <Select 
                  value={amendData.orderType} 
                  onValueChange={(value) => setAmendData({...amendData, orderType: value})}
                >
                  <SelectTrigger data-testid="select-amend-order-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LIMIT">Limit</SelectItem>
                    <SelectItem value="MARKET">Market</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div>
              <Label htmlFor="amend-tif">Time in Force</Label>
              <Select 
                value={amendData.timeInForce} 
                onValueChange={(value) => setAmendData({...amendData, timeInForce: value})}
              >
                <SelectTrigger data-testid="select-amend-tif">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAY">Day</SelectItem>
                  <SelectItem value="GTC">Good Till Cancelled</SelectItem>
                  <SelectItem value="GTD">Good Till Date</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setAmendOrder(null)}
                data-testid="button-cancel-amend"
              >
                Cancel
              </Button>
              <Button 
                onClick={submitAmendment}
                disabled={(() => {
                  const effectiveOrderType = (userRole === "account_manager" && amendData.orderType) 
                    ? amendData.orderType 
                    : amendOrder?.orderType
                  return !amendData.quantity || (effectiveOrderType === 'LIMIT' && !amendData.price)
                })()}
                data-testid="button-submit-amend"
              >
                Submit Amendment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
})