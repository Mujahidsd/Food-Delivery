// Type definitions for JSDoc / documentation purposes
// These are not enforced at runtime but serve as documentation

/**
 * @typedef {Object} Restaurant
 * @property {number} id
 * @property {string} name
 * @property {string} description
 * @property {string} imageUrl
 * @property {string} cuisineType
 * @property {string} addressLine1
 * @property {string} [addressLine2]
 * @property {string} city
 * @property {string} state
 * @property {string} postalCode
 * @property {string} phoneNumber
 * @property {string} email
 * @property {string} openingTime
 * @property {string} closingTime
 * @property {number} deliveryRadiusKm
 * @property {number} minimumOrderAmount
 * @property {number} deliveryFee
 * @property {number} averageRating
 * @property {number} totalReviews
 * @property {boolean} isActive
 * @property {boolean} isOpen
 * @property {boolean} isOpenNow
 * @property {MenuItem[]} [menuItems]
 */

/**
 * @typedef {Object} MenuItem
 * @property {number} id
 * @property {number} restaurantId
 * @property {string} name
 * @property {string} description
 * @property {string} imageUrl
 * @property {string} category
 * @property {number} price
 * @property {number} [originalPrice]
 * @property {number} [discountPercentage]
 * @property {boolean} isVegetarian
 * @property {boolean} isVegan
 * @property {boolean} isSpicy
 * @property {boolean} isAvailable
 * @property {number} preparationTimeMinutes
 * @property {number} [calories]
 * @property {number} sortOrder
 */

/**
 * @typedef {Object} CartItem
 * @property {number} id
 * @property {number} menuItemId
 * @property {MenuItem} menuItem
 * @property {number} quantity
 * @property {number} price
 * @property {number} totalPrice
 */

/**
 * @typedef {Object} Cart
 * @property {string} cartId
 * @property {number} userId
 * @property {number} [restaurantId]
 * @property {CartItem[]} items
 * @property {number} subtotal
 * @property {number} deliveryFee
 * @property {number} taxAmount
 * @property {number} discountAmount
 * @property {number} totalAmount
 * @property {number} totalItems
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {number} version
 */

/**
 * @typedef {Object} DeliveryAddress
 * @property {string} addressLine1
 * @property {string} [addressLine2]
 * @property {string} city
 * @property {string} state
 * @property {string} postalCode
 * @property {string} [country]
 * @property {number} [latitude]
 * @property {number} [longitude]
 * @property {string} contactName
 * @property {string} contactPhone
 */

/**
 * @typedef {Object} OrderItem
 * @property {number} id
 * @property {number} menuItemId
 * @property {string} name
 * @property {string} [imageUrl]
 * @property {number} quantity
 * @property {number} unitPrice
 * @property {number} totalPrice
 * @property {string} [specialInstructions]
 */

/**
 * @typedef {'PENDING'|'CONFIRMED'|'PREPARING'|'READY_FOR_PICKUP'|'OUT_FOR_DELIVERY'|'DELIVERED'|'CANCELLED'|'REFUNDED'} OrderStatus
 */

/**
 * @typedef {'PENDING'|'PROCESSING'|'COMPLETED'|'FAILED'|'REFUNDED'|'PARTIALLY_REFUNDED'} PaymentStatus
 */

/**
 * @typedef {'CREDIT_CARD'|'DEBIT_CARD'|'UPI'|'NET_BANKING'|'WALLET'|'CASH_ON_DELIVERY'} PaymentMethod
 */

/**
 * @typedef {Object} Delivery
 * @property {number} id
 * @property {number} [deliveryPartnerId]
 * @property {string} [deliveryPartnerName]
 * @property {string} status
 * @property {number} [pickupLatitude]
 * @property {number} [pickupLongitude]
 * @property {number} [dropoffLatitude]
 * @property {number} [dropoffLongitude]
 * @property {number} [distanceKm]
 * @property {number} [estimatedDurationMinutes]
 * @property {number} [actualDurationMinutes]
 * @property {string} [pickedUpAt]
 * @property {string} [deliveredAt]
 * @property {string} [trackingUrl]
 * @property {string} [otp]
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Payment
 * @property {number} id
 * @property {string} paymentId
 * @property {number} amount
 * @property {string} currency
 * @property {PaymentMethod} paymentMethod
 * @property {PaymentStatus} status
 * @property {string} [transactionId]
 * @property {string} [processedAt]
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Order
 * @property {number} id
 * @property {string} orderNumber
 * @property {number} userId
 * @property {string} userName
 * @property {number} restaurantId
 * @property {string} restaurantName
 * @property {OrderItem[]} items
 * @property {OrderStatus} status
 * @property {PaymentStatus} paymentStatus
 * @property {number} subtotal
 * @property {number} deliveryFee
 * @property {number} taxAmount
 * @property {number} discountAmount
 * @property {number} totalAmount
 * @property {DeliveryAddress} deliveryAddress
 * @property {string} [specialInstructions]
 * @property {string} [estimatedDeliveryTime]
 * @property {string} [actualDeliveryTime]
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {Payment} [payment]
 * @property {Delivery} [delivery]
 */

/**
 * @template T
 * @typedef {Object} ApiResponse
 * @property {boolean} success
 * @property {string} message
 * @property {T} data
 * @property {string} [errorCode]
 * @property {string} timestamp
 */

/**
 * @typedef {Object} CreateOrderRequest
 * @property {DeliveryAddress} deliveryAddress
 * @property {string} [specialInstructions]
 * @property {PaymentMethod} paymentMethod
 */

/**
 * @typedef {Object} AddToCartRequest
 * @property {number} menuItemId
 * @property {number} quantity
 */

/**
 * @typedef {Object} UpdateCartItemRequest
 * @property {number} quantity
 */

/**
 * @typedef {Object} Category
 * @property {string} id
 * @property {string} name
 * @property {string} imageUrl
 * @property {number} restaurantCount
 */