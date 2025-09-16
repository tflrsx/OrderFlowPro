import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Copy, Calendar, Clock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Mock data for dropdowns //todo: remove mock functionality
const mockClients = [
  { id: "1", name: "Pension Fund Alpha", code: "PFA" },
  { id: "2", name: "Mutual Fund Beta", code: "MFB" },
  { id: "3", name: "Insurance Co Gamma", code: "ICG" },
  { id: "4", name: "Hedge Fund Delta", code: "HFD" },
  { id: "5", name: "Endowment Epsilon", code: "EE" },
]

const mockInstruments = [
  { code: "AAPL", name: "Apple Inc", currency: "USD" },
  { code: "GOOGL", name: "Alphabet Inc", currency: "USD" },
  { code: "MSFT", name: "Microsoft Corp", currency: "USD" },
  { code: "TSLA", name: "Tesla Inc", currency: "USD" },
  { code: "NVDA", name: "NVIDIA Corp", currency: "USD" },
]

interface OrderEntryFormProps {
  onSubmit: (orderData: any) => void
}

export function OrderEntryForm({ onSubmit }: OrderEntryFormProps) {
  const { toast } = useToast()
  const [side, setSide] = useState<"" | "BUY" | "SELL">("")
  const [clientId, setClientId] = useState("")
  const [instrumentCode, setInstrumentCode] = useState("")
  const [quantity, setQuantity] = useState("")
  const [orderType, setOrderType] = useState<"" | "LIMIT" | "MARKET">("")
  const [price, setPrice] = useState("")
  const [timeInForce, setTimeInForce] = useState<"" | "DAY" | "GTC" | "IOC" | "FOK">("")
  const [isClientDirected, setIsClientDirected] = useState(false)
  const [comments, setComments] = useState("")

  // Generate order ID and timestamp //todo: remove mock functionality  
  const orderId = `ORD-${Date.now().toString().slice(-6)}`
  const currentTime = new Date().toLocaleString()

  // Get selected client and instrument details
  const selectedClient = mockClients.find(c => c.id === clientId)
  const selectedInstrument = mockInstruments.find(i => i.code === instrumentCode)

  // Generate order details text
  const generateOrderText = () => {
    if (!selectedClient || !selectedInstrument || !side || !quantity) return ""
    
    return `Order ID: ${orderId}
Date/Time: ${currentTime}
Client: ${selectedClient.name} (${selectedClient.code})
Side: ${side}
Instrument: ${selectedInstrument.name} (${selectedInstrument.code})
Currency: ${selectedInstrument.currency}
Quantity: ${quantity}${orderType ? `
Order Type: ${orderType}` : ""}${price ? `
Price: ${price}` : ""}${timeInForce ? `
Time in Force: ${timeInForce}` : ""}
Client Directed: ${isClientDirected ? "Yes" : "No"}${comments ? `
Comments: ${comments}` : ""}`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!side || !clientId || !instrumentCode || !quantity || !orderType || !timeInForce) return

    const orderData = {
      orderId,
      timestamp: currentTime,
      clientId,
      clientName: selectedClient?.name,
      side,
      instrumentCode,
      instrumentName: selectedInstrument?.name,
      currency: selectedInstrument?.currency,
      quantity: parseFloat(quantity),
      orderType,
      price: price ? parseFloat(price) : undefined,
      timeInForce,
      isClientDirected,
      comments,
    }

    console.log("Order submitted:", orderData)
    onSubmit(orderData)
    
    toast({
      title: "Order Created",
      description: `Order ${orderId} has been submitted successfully.`,
    })

    // Reset form
    setSide("")
    setClientId("")
    setInstrumentCode("")
    setQuantity("")
    setOrderType("")
    setPrice("")
    setTimeInForce("")
    setIsClientDirected(false)
    setComments("")
  }

  const copyOrderText = () => {
    const orderText = generateOrderText()
    if (orderText) {
      navigator.clipboard.writeText(orderText)
      toast({
        title: "Order Details Copied",
        description: "Order details have been copied to clipboard.",
      })
    }
  }

  // Dynamic background color based on side
  const cardClassName = side === "BUY" ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800" 
                      : side === "SELL" ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800"
                      : ""

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Order Entry Form */}
      <Card className={cardClassName}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Order Entry
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit}>
            {/* Order ID and Timestamp */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Order ID</Label>
                <Input value={orderId} disabled className="bg-muted/50" />
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Date/Time</Label>
                <Input value={currentTime} disabled className="bg-muted/50" />
              </div>
            </div>

            {/* Client Selection */}
            <div className="space-y-2">
              <Label htmlFor="client">Client *</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger data-testid="select-client">
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {mockClients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name} ({client.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Buy/Sell */}
            <div className="space-y-2">
              <Label htmlFor="side">Buy/Sell *</Label>
              <Select value={side} onValueChange={(value: "BUY" | "SELL") => setSide(value)}>
                <SelectTrigger 
                  className={side === "BUY" ? "border-green-400 bg-green-50 dark:bg-green-950/20" 
                            : side === "SELL" ? "border-red-400 bg-red-50 dark:bg-red-950/20" : ""}
                  data-testid="select-side"
                >
                  <SelectValue placeholder="Select side" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BUY">Buy</SelectItem>
                  <SelectItem value="SELL">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Instrument Selection */}
            <div className="space-y-2">
              <Label htmlFor="instrument">Instrument *</Label>
              <Select value={instrumentCode} onValueChange={setInstrumentCode}>
                <SelectTrigger data-testid="select-instrument">
                  <SelectValue placeholder="Select instrument" />
                </SelectTrigger>
                <SelectContent>
                  {mockInstruments.map((instrument) => (
                    <SelectItem key={instrument.code} value={instrument.code}>
                      {instrument.code} - {instrument.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Currency (Auto-filled) */}
            {selectedInstrument && (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Currency</Label>
                <Input 
                  value={selectedInstrument.currency} 
                  disabled 
                  className="bg-muted/50" 
                />
              </div>
            )}

            {/* Quantity */}
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                data-testid="input-quantity"
              />
            </div>

            {/* Order Type */}
            <div className="space-y-2">
              <Label htmlFor="orderType">Order Type *</Label>
              <Select value={orderType} onValueChange={(value: "LIMIT" | "MARKET") => setOrderType(value)}>
                <SelectTrigger data-testid="select-order-type">
                  <SelectValue placeholder="Select order type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LIMIT">Limit</SelectItem>
                  <SelectItem value="MARKET">Market</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price (only for Limit orders) */}
            {orderType === "LIMIT" && (
              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Enter price"
                  data-testid="input-price"
                />
              </div>
            )}

            {/* Time in Force */}
            <div className="space-y-2">
              <Label htmlFor="timeInForce">Time in Force *</Label>
              <Select value={timeInForce} onValueChange={(value: "DAY" | "GTC" | "IOC" | "FOK") => setTimeInForce(value)}>
                <SelectTrigger data-testid="select-tif">
                  <SelectValue placeholder="Select time in force" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAY">Day</SelectItem>
                  <SelectItem value="GTC">Good Till Cancelled</SelectItem>
                  <SelectItem value="IOC">Immediate or Cancel</SelectItem>
                  <SelectItem value="FOK">Fill or Kill</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Client Directed */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="clientDirected"
                checked={isClientDirected}
                onCheckedChange={(checked) => setIsClientDirected(checked === true)}
                data-testid="checkbox-client-directed"
              />
              <Label htmlFor="clientDirected">Is Client Directed?</Label>
            </div>

            {/* Comments */}
            <div className="space-y-2">
              <Label htmlFor="comments">Comments</Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Enter any additional comments"
                rows={3}
                data-testid="textarea-comments"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={!side || !clientId || !instrumentCode || !quantity || !orderType || !timeInForce}
              data-testid="button-submit-order"
            >
              Create Order
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Order Details Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Order Details
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={copyOrderText}
              disabled={!generateOrderText()}
              data-testid="button-copy-order"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={generateOrderText()}
            placeholder="Order details will appear here as you fill the form..."
            readOnly
            rows={15}
            className="font-mono text-sm resize-none bg-muted/50"
            data-testid="textarea-order-details"
          />
        </CardContent>
      </Card>
    </div>
  )
}