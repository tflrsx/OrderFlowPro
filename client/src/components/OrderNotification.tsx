import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, TrendingUp, TrendingDown, Clock, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion, AnimatePresence } from "framer-motion"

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
}

interface OrderNotificationProps {
  newOrders: Order[]
  onClose: (orderId: string) => void
  onTakeOwnership: (orderId: string) => void
  userRole: string
}

export function OrderNotification({ 
  newOrders, 
  onClose, 
  onTakeOwnership, 
  userRole 
}: OrderNotificationProps) {
  const { toast } = useToast()

  // Only show notifications to traders
  if (userRole !== "trader" || newOrders.length === 0) {
    return null
  }

  const handleTakeOwnership = (orderId: string, orderDetails: Order) => {
    onTakeOwnership(orderId)
    toast({
      title: "Order Ownership Taken",
      description: `You are now assigned to ${orderDetails.side} ${orderDetails.quantity.toLocaleString()} ${orderDetails.instrument}`,
    })
  }

  const handleClose = (orderId: string) => {
    onClose(orderId)
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2" data-testid="order-notifications-container">
      <AnimatePresence>
        {newOrders.map((order) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, x: 300, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.8 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Card className="w-96 p-4 bg-card shadow-lg border-l-4 border-l-primary hover-elevate" data-testid={`notification-${order.id}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {order.side === "BUY" ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-semibold text-sm">New Order Created</span>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleClose(order.id)}
                  className="h-6 w-6"
                  data-testid={`button-close-${order.id}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Order ID:</span>
                  <code className="text-xs bg-muted px-1 rounded">{order.id}</code>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm">Client:</span>
                  <span className="text-sm font-medium">{order.client}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm">Instrument:</span>
                  <div className="text-right">
                    <div className="text-sm font-medium">{order.instrument}</div>
                    <div className="text-xs text-muted-foreground">{order.instrumentName}</div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm">Side & Quantity:</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={order.side === "BUY" ? "default" : "secondary"}>
                      {order.side}
                    </Badge>
                    <span className="text-sm font-medium">
                      {order.quantity.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm">Order Type:</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {order.orderType}
                    </Badge>
                    {order.price && (
                      <span className="text-sm font-medium flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {order.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Time in Force:
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {order.timeInForce}
                  </Badge>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm">Created:</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(order.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleClose(order.id)}
                  className="flex-1"
                  data-testid={`button-dismiss-${order.id}`}
                >
                  Dismiss
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleTakeOwnership(order.id, order)}
                  className="flex-1"
                  data-testid={`button-take-ownership-${order.id}`}
                >
                  Take Ownership
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}