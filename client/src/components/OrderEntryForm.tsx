import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Calendar } from "@/components/ui/calendar"
import { Copy, Calendar as CalendarIcon, Clock, Search, TrendingUp, TrendingDown, Loader2, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

// Mock data for dropdowns //todo: remove mock functionality
const mockClients = [
  { id: "1", name: "Pension Fund Alpha", code: "PFA" },
  { id: "2", name: "Mutual Fund Beta", code: "MFB" },
  { id: "3", name: "Insurance Co Gamma", code: "ICG" },
  { id: "4", name: "Hedge Fund Delta", code: "HFD" },
  { id: "5", name: "Endowment Epsilon", code: "EE" },
]

interface StockQuote {
  symbol: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  currency?: string;
  marketState?: string;
  longName?: string;
  shortName?: string;
  regularMarketTime?: Date;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  regularMarketVolume?: number;
  averageDailyVolume3Month?: number;
  marketCap?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  trailingPE?: number;
}

interface SearchResult {
  symbol: string;
  name: string;
  exch: string;
  type: string;
  exchDisp: string;
  typeDisp: string;
}

const mockInstruments = [
  { code: "AAPL", name: "Apple Inc", currency: "USD" },
  { code: "GOOGL", name: "Alphabet Inc", currency: "USD" },
  { code: "MSFT", name: "Microsoft Corp", currency: "USD" },
  { code: "TSLA", name: "Tesla Inc", currency: "USD" },
  { code: "NVDA", name: "NVIDIA Corp", currency: "USD" },
]

interface OrderEntryFormProps {
  onSubmit: (orderData: any) => void
  triggerButtonText?: string
}

// Helper functions for quantity formatting
const formatQuantity = (value: string): string => {
  // Remove any non-digit characters
  const numericValue = value.replace(/[^\d]/g, '')
  if (!numericValue) return ''
  
  // Add comma separators using US locale
  return parseInt(numericValue).toLocaleString("en-US")
}

const parseQuantity = (formattedValue: string): number => {
  // Remove commas and parse to number
  const parsed = parseInt(formattedValue.replace(/,/g, '') || '0')
  return parsed > 0 ? parsed : 0
}

export function OrderEntryForm({ onSubmit, triggerButtonText = "Create Order" }: OrderEntryFormProps) {
  const { toast } = useToast()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [side, setSide] = useState<"" | "BUY" | "SELL">("")
  const [clientId, setClientId] = useState("")
  const [instrumentCode, setInstrumentCode] = useState("")
  const [quantity, setQuantity] = useState("")
  const [orderType, setOrderType] = useState<"" | "LIMIT" | "MARKET">("")
  const [price, setPrice] = useState("")
  const [timeInForce, setTimeInForce] = useState<"" | "DAY" | "GTC" | "GTD">("DAY")
  const [gtdDate, setGtdDate] = useState<Date | undefined>(undefined)
  const [gtdPopoverOpen, setGtdPopoverOpen] = useState(false)
  const [isClientDirected, setIsClientDirected] = useState(false)
  const [comments, setComments] = useState("")
  
  // Yahoo Finance integration state
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [stockQuote, setStockQuote] = useState<StockQuote | null>(null)
  const [isLoadingQuote, setIsLoadingQuote] = useState(false)
  const [quoteError, setQuoteError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Generate order ID and timestamp //todo: remove mock functionality  
  const orderId = `ORD-${Date.now().toString().slice(-6)}`
  const currentTime = new Date().toLocaleString()

  // Get selected client and instrument details
  const selectedClient = mockClients.find(c => c.id === clientId)
  const selectedInstrument = mockInstruments.find(i => i.code === instrumentCode)
  
  // Search for instruments using Yahoo Finance API
  const searchInstruments = async (query: string) => {
    if (!query || query.length < 2) {
      setSearchResults([])
      return
    }
    
    setIsSearching(true)
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      if (!response.ok) throw new Error('Search failed')
      
      const results = await response.json()
      setSearchResults(results)
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }
  
  // Fetch stock quote when instrument is selected
  const fetchStockQuote = async (symbol: string) => {
    if (!symbol) return
    
    setIsLoadingQuote(true)
    setQuoteError(null)
    
    try {
      const response = await fetch(`/api/quote/${symbol}`)
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Quote not found for ${symbol}`)
        }
        throw new Error('Failed to fetch quote')
      }
      
      const quote = await response.json()
      setStockQuote(quote)
    } catch (error) {
      console.error('Quote error:', error)
      setQuoteError(error instanceof Error ? error.message : 'Failed to fetch quote')
      setStockQuote(null)
    } finally {
      setIsLoadingQuote(false)
    }
  }
  
  // Handle search input with debouncing
  const handleSearchInput = (value: string) => {
    setSearchQuery(value)
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      searchInstruments(value)
    }, 300)
  }
  
  // Handle instrument selection
  const handleInstrumentSelect = (symbol: string, name: string) => {
    setInstrumentCode(symbol)
    setSearchQuery(`${symbol} - ${name}`)
    setOpen(false)
    setStockQuote(null) // Clear previous quote data
    setQuoteError(null) // Clear previous errors
    fetchStockQuote(symbol)
  }
  
  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])
  
  // Handle mock instrument selection via dropdown
  const handleMockInstrumentSelect = (code: string) => {
    setInstrumentCode(code)
    setStockQuote(null) // Clear previous quote data
    setQuoteError(null) // Clear previous errors
    fetchStockQuote(code)
  }

  // Generate order details text
  const generateOrderText = () => {
    if (!selectedClient || (!selectedInstrument && !stockQuote) || !side || !quantity) return ""
    
    const instrumentName = selectedInstrument?.name || stockQuote?.longName || stockQuote?.shortName || stockQuote?.symbol || instrumentCode
    const instrumentCurrency = selectedInstrument?.currency || stockQuote?.currency || 'USD'
    const instrumentDisplay = selectedInstrument ? selectedInstrument.code : instrumentCode
    
    return `Order ID: ${orderId}
Date/Time: ${currentTime}
Client: ${selectedClient.name} (${selectedClient.code})
Side: ${side}
Instrument: ${instrumentName} (${instrumentDisplay})
Currency: ${instrumentCurrency}
Quantity: ${quantity}${orderType ? `
Order Type: ${orderType}` : ""}${price ? `
Price: ${price}` : ""}${timeInForce ? `
Time in Force: ${timeInForce}` : ""}${timeInForce === "GTD" && gtdDate ? `
Good Till Date: ${format(gtdDate, "PPP")}` : ""}
Client Directed: ${isClientDirected ? "Yes" : "No"}${comments ? `
Comments: ${comments}` : ""}`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields including GTD date when GTD is selected
    if (!side || !clientId || !instrumentCode || !quantity || !orderType || !timeInForce) return
    if (timeInForce === "GTD" && !gtdDate) return
    if (orderType === "LIMIT" && (!price || parseFloat(price) <= 0)) return
    if (parseQuantity(quantity) <= 0) return

    // Use stock quote data if selected instrument is from Yahoo Finance (not in mock list)
    const instrumentName = selectedInstrument?.name || stockQuote?.longName || stockQuote?.shortName || stockQuote?.symbol || instrumentCode
    const instrumentCurrency = selectedInstrument?.currency || stockQuote?.currency || 'USD'

    const orderData = {
      orderId,
      timestamp: currentTime,
      clientId,
      clientName: selectedClient?.name,
      side,
      instrumentCode,
      instrumentName,
      currency: instrumentCurrency,
      quantity: parseQuantity(quantity), // Use parseQuantity instead of parseFloat
      orderType,
      price: price ? parseFloat(price) : undefined,
      timeInForce,
      gtdDate: timeInForce === "GTD" ? gtdDate : undefined,
      isClientDirected,
      comments,
    }

    console.log("Order submitted:", orderData)
    onSubmit(orderData)
    
    toast({
      title: "Order Created",
      description: `Order ${orderId} has been submitted successfully.`,
    })
    
    // Close the dialog after successful submission
    setDialogOpen(false)

    // Reset form
    setSide("")
    setClientId("")
    setInstrumentCode("")
    setQuantity("")
    setOrderType("")
    setPrice("")
    setTimeInForce("DAY") // Reset to default
    setGtdDate(undefined)
    setGtdPopoverOpen(false)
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
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button size="default" className="gap-2" data-testid="button-open-order-form">
          <Plus className="h-4 w-4" />
          {triggerButtonText}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Order Entry
          </DialogTitle>
        </DialogHeader>
        <div className="grid lg:grid-cols-2 gap-6">
      {/* Order Entry Form */}
      <Card className={cardClassName}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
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

            {/* Instrument Selection with Yahoo Finance Search */}
            <div className="space-y-2">
              <Label htmlFor="instrument">Instrument *</Label>
              <div className="space-y-2">
                {/* Traditional select for mock instruments */}
                <Select value={instrumentCode} onValueChange={handleMockInstrumentSelect}>
                  <SelectTrigger data-testid="select-instrument">
                    <SelectValue placeholder="Select popular instrument" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockInstruments.map((instrument) => (
                      <SelectItem key={instrument.code} value={instrument.code}>
                        {instrument.code} - {instrument.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {/* Yahoo Finance search */}
                <div className="text-center text-sm text-muted-foreground">or</div>
              </div>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                    data-testid="button-search-instrument"
                  >
                    {instrumentCode ? (
                      <span className="flex items-center gap-2">
                        <span className="font-medium">{instrumentCode}</span>
                        {stockQuote && (
                          <span className="text-sm text-muted-foreground">
                            ${stockQuote.regularMarketPrice?.toFixed(2) || 'N/A'}
                          </span>
                        )}
                      </span>
                    ) : (
                      "Search instruments..."
                    )}
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Search stocks..."
                      value={searchQuery}
                      onValueChange={handleSearchInput}
                    />
                    <CommandEmpty>
                      {isSearching ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="ml-2">Searching...</span>
                        </div>
                      ) : (
                        "No instruments found."
                      )}
                    </CommandEmpty>
                    
                    {/* Mock instruments for quick access */}
                    <CommandGroup heading="Popular">
                      {mockInstruments.map((instrument) => (
                        <CommandItem
                          key={instrument.code}
                          value={instrument.code}
                          onSelect={() => handleInstrumentSelect(instrument.code, instrument.name)}
                        >
                          <span className="font-medium">{instrument.code}</span>
                          <span className="ml-2 text-sm text-muted-foreground">{instrument.name}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                    
                    {/* Search results */}
                    {searchResults.length > 0 && (
                      <CommandGroup heading="Search Results">
                        {searchResults.map((result) => (
                          <CommandItem
                            key={result.symbol}
                            value={result.symbol}
                            onSelect={() => handleInstrumentSelect(result.symbol, result.name)}
                          >
                            <span className="font-medium">{result.symbol}</span>
                            <span className="ml-2 text-sm text-muted-foreground">{result.name}</span>
                            <Badge variant="outline" className="ml-auto text-xs">{result.exchDisp}</Badge>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            
            {/* Stock Quote Display */}
            {instrumentCode && (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Market Data</Label>
                <Card className="p-3 bg-muted/30">
                  {isLoadingQuote ? (
                    <div className="flex items-center justify-center py-2">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      <span className="text-sm text-muted-foreground">Loading quote...</span>
                    </div>
                  ) : quoteError ? (
                    <div className="text-center py-2">
                      <p className="text-sm text-red-600 dark:text-red-400">{quoteError}</p>
                    </div>
                  ) : stockQuote ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{stockQuote.shortName || stockQuote.longName || stockQuote.symbol}</div>
                          <div className="text-sm text-muted-foreground">{stockQuote.symbol}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">
                            ${stockQuote.regularMarketPrice?.toFixed(2) || 'N/A'}
                          </div>
                          {stockQuote.regularMarketChangePercent !== undefined && (
                            <div className={`flex items-center text-sm ${
                              stockQuote.regularMarketChangePercent >= 0 
                                ? 'text-green-600 dark:text-green-400' 
                                : 'text-red-600 dark:text-red-400'
                            }`}>
                              {stockQuote.regularMarketChangePercent >= 0 ? (
                                <TrendingUp className="h-3 w-3 mr-1" />
                              ) : (
                                <TrendingDown className="h-3 w-3 mr-1" />
                              )}
                              {stockQuote.regularMarketChangePercent.toFixed(2)}%
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Additional market data */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t text-xs text-muted-foreground">
                        {stockQuote.regularMarketDayHigh && stockQuote.regularMarketDayLow && (
                          <div>
                            <span className="font-medium">Day Range:</span>
                            <div>${stockQuote.regularMarketDayLow.toFixed(2)} - ${stockQuote.regularMarketDayHigh.toFixed(2)}</div>
                          </div>
                        )}
                        {stockQuote.regularMarketVolume && (
                          <div>
                            <span className="font-medium">Volume:</span>
                            <div>{stockQuote.regularMarketVolume.toLocaleString()}</div>
                          </div>
                        )}
                      </div>
                      
                      {stockQuote.marketState && (
                        <div className="pt-1">
                          <Badge 
                            variant={stockQuote.marketState === 'REGULAR' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {stockQuote.marketState === 'REGULAR' ? 'Market Open' : 
                             stockQuote.marketState === 'CLOSED' ? 'Market Closed' :
                             stockQuote.marketState === 'PRE' ? 'Pre-Market' :
                             stockQuote.marketState === 'POST' ? 'After Hours' :
                             stockQuote.marketState}
                          </Badge>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-2 text-sm text-muted-foreground">
                      Select an instrument to view market data
                    </div>
                  )}
                </Card>
              </div>
            )}

            {/* Currency (Auto-filled from Yahoo Finance or mock data) */}
            {(stockQuote || selectedInstrument) && (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Currency</Label>
                <Input 
                  value={stockQuote?.currency || selectedInstrument?.currency || 'USD'} 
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
                type="text"
                value={quantity}
                onChange={(e) => {
                  const formatted = formatQuantity(e.target.value)
                  setQuantity(formatted)
                }}
                placeholder="Enter quantity (e.g., 1,000)"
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

            {/* Total Consideration (only for Limit orders with price and quantity) */}
            {orderType === "LIMIT" && price && quantity && parseFloat(price) > 0 && parseQuantity(quantity) > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Total Consideration</Label>
                <Input
                  value={`${stockQuote?.currency || selectedInstrument?.currency || 'USD'} ${(parseFloat(price) * parseQuantity(quantity)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  disabled
                  className="bg-muted/50 font-medium"
                  data-testid="input-total-consideration"
                />
              </div>
            )}

            {/* Time in Force */}
            <div className="space-y-2">
              <Label htmlFor="timeInForce">Time in Force *</Label>
              <Select value={timeInForce} onValueChange={(value: "DAY" | "GTC" | "GTD") => setTimeInForce(value)}>
                <SelectTrigger data-testid="select-tif">
                  <SelectValue placeholder="Select time in force" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAY">Day</SelectItem>
                  <SelectItem value="GTC">Good Till Cancelled</SelectItem>
                  <SelectItem value="GTD">Good Till Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* GTD Date Selection - only show when GTD is selected */}
            {timeInForce === "GTD" && (
              <div className="space-y-2">
                <Label htmlFor="gtdDate">Good Till Date *</Label>
                <Popover open={gtdPopoverOpen} onOpenChange={setGtdPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${!gtdDate && "text-muted-foreground"}`}
                      data-testid="button-select-gtd-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {gtdDate ? format(gtdDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={gtdDate}
                      onSelect={(date) => {
                        console.log("GTD date selected:", date)
                        setGtdDate(date)
                        if (date) {
                          setGtdPopoverOpen(false) // Close popover after selection
                        }
                      }}
                      disabled={(date) => {
                        const today = new Date()
                        today.setHours(0, 0, 0, 0)
                        const compareDate = new Date(date)
                        compareDate.setHours(0, 0, 0, 0)
                        return compareDate < today
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}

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
              disabled={!side || !clientId || !instrumentCode || !quantity || !orderType || !timeInForce || (timeInForce === "GTD" && !gtdDate) || (orderType === "LIMIT" && (!price || parseFloat(price) <= 0)) || parseQuantity(quantity) <= 0}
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
      </DialogContent>
    </Dialog>
  )
}