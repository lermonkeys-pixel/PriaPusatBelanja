# Design Guidelines: Men's E-Commerce Platform

## Design Approach
**Reference-Based Approach** drawing inspiration from premium men's retail platforms like Mr Porter, Huckberry, and Shopify's clean aesthetic. The design emphasizes masculine sophistication, product focus, and effortless shopping experience.

## Core Design Principles
1. **Masculine Sophistication**: Clean, bold, confident visual language
2. **Product Hero**: Product imagery and presentation take center stage
3. **Frictionless Commerce**: Streamlined purchase flow with minimal barriers
4. **Trust & Credibility**: Professional presentation that inspires confidence

---

## Typography System

**Primary Font**: Inter or Manrope (Google Fonts)
- Headings: 600-700 weight
- Body: 400-500 weight

**Type Scale**:
- Hero Headlines: text-5xl to text-6xl (bold, 700)
- Page Titles: text-3xl to text-4xl (semibold, 600)
- Section Headers: text-2xl (semibold, 600)
- Product Names: text-xl (medium, 500)
- Body Text: text-base (regular, 400)
- Small Text/Labels: text-sm (regular, 400)
- Micro Text: text-xs (regular, 400)

---

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4, p-6, p-8
- Section spacing: py-12, py-16, py-20
- Grid gaps: gap-4, gap-6, gap-8
- Margins: m-2, m-4, m-8

**Container Widths**:
- Max container: max-w-7xl
- Content sections: max-w-6xl
- Product grids: max-w-7xl
- Forms: max-w-md to max-w-lg

**Grid Systems**:
- Homepage product grid: grid-cols-2 md:grid-cols-3 lg:grid-cols-4
- Category pages: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Cart layout: Single column on mobile, 2-column (cart + summary) on desktop

---

## Component Library

### Navigation
**Header**: Sticky top navigation with:
- Logo (left-aligned, bold wordmark)
- Category mega-menu (center)
- Search bar (expandable on mobile)
- Icons: Search, Account, Cart with item count badge (right-aligned)
- Height: h-16 to h-20

### Homepage Components

**Hero Section**:
- Full-width image banner (h-[500px] md:h-[600px])
- Overlay with centered headline and CTA
- CTA buttons with backdrop-blur-md background
- Single, powerful product hero image showcasing men's lifestyle

**Featured Categories**: 
- 4-6 category cards in grid (grid-cols-2 lg:grid-cols-4)
- Square aspect ratio with category image
- Overlay text with category name

**Product Grid**:
- Clean product cards with 3:4 aspect ratio product images
- Product name, price, and quick "Add to Cart" on hover
- Grid: 2 columns mobile, 3-4 columns desktop

**Trust Signals**:
- Strip with: Free Shipping, Secure Payment, Easy Returns icons (grid-cols-1 md:grid-cols-3)

### Product Pages

**Product Gallery**:
- Main image: Large display (aspect-[3/4])
- Thumbnail strip below or side gallery (4-6 thumbnails)
- Zoom on hover (desktop)

**Product Details Panel**:
- Product title (text-3xl)
- Price (text-2xl, bold)
- Size selector: Button group with outline states
- Color swatches: Circle buttons with border on selection
- Quantity selector: - / number / + buttons
- Add to Cart: Large, prominent CTA (w-full md:w-auto)
- Product description: Expandable accordion sections (Details, Shipping, Returns)

**Related Products**: 
- Horizontal scroll carousel on mobile
- 4-column grid on desktop

### Shopping Cart

**Cart Items**:
- Product thumbnail (left, square, 80x80px or 100x100px)
- Product details (center): name, size, color
- Quantity adjuster (inline)
- Price and remove option (right-aligned)

**Cart Summary**:
- Sticky sidebar on desktop
- Fixed bottom on mobile
- Subtotal, shipping estimate, total
- Prominent "Proceed to Checkout" button

### Checkout Flow

**Multi-step or Single Page** (recommend single-page for conversion):
- Shipping information form (2-column grid for name/email, address fields)
- Shipping method selection (radio cards)
- Payment section (Stripe Elements integration)
- Order summary (sticky sidebar on desktop)

### User Account

**Dashboard Grid**:
- Profile info card
- Order history table/cards
- Saved addresses
- Wishlist grid (same as product grid)

**Order History**:
- Card-based layout
- Order number, date, status, total
- "View Details" and "Reorder" actions

### Admin Panel

**Sidebar Navigation** with:
- Dashboard, Products, Orders, Customers sections

**Product Management**:
- Table view with product image, name, price, stock, actions
- Add/Edit product form with image upload, variant management
- Category and tag assignment

---

## Interactive Elements

### Buttons
**Primary CTA**: Large, rounded (rounded-lg), bold text
**Secondary**: Outline style, same rounded corners
**Icon Buttons**: Circle or square, consistent sizing (w-10 h-10)

### Forms
- Input fields: rounded-md, border, focus:ring effect
- Labels: text-sm, semibold, mb-2
- Error states: red border + text-red-600 helper text
- Success states: green checkmark icon

### Cards
- Product cards: Minimal border or subtle shadow, rounded-lg
- Hover state: Slight lift (shadow-lg transition)
- Click areas: Entire card clickable

### Modals
- Centered overlay with backdrop-blur
- Close button (top-right)
- Max-width constraints (max-w-2xl)

---

## Responsive Behavior

**Breakpoints Strategy**:
- Mobile-first approach
- Key breakpoints: md (768px), lg (1024px), xl (1280px)
- Navigation: Hamburger menu on mobile, full menu on desktop
- Product grids: Stack to single column on mobile
- Cart: Bottom sheet on mobile, sidebar on desktop

---

## Images

**Hero Image**: 
Large, high-quality lifestyle image featuring men's products in use (e.g., man wearing watch and leather jacket, styled flat lay of products, or atmospheric product photography). Image should be 1920x600px minimum, positioned as background with overlay.

**Product Images**:
- Minimum 800x1000px (3:4 ratio)
- Clean, white or minimal background
- Multiple angles: front, side, detail shots
- Lifestyle context images where applicable

**Category Images**:
Square format (800x800px), representing each category (Clothing, Accessories, Watches, Shoes, Grooming)

**Placement**:
- Homepage hero: Full-width at top
- Product cards: Above product name
- Product detail: Large gallery section
- Category cards: Background images with overlay text

---

## Animations

Use sparingly and purposefully:
- Product card hover: Subtle scale (scale-105) + shadow change
- Cart icon: Bounce animation when item added
- Image gallery: Smooth fade transitions
- Page transitions: None (instant for e-commerce speed)
- Loading states: Simple spinner for async operations