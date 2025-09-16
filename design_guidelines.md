# Order Management System Design Guidelines

## Design Approach
**Selected Approach**: Design System (Material Design + Financial Industry Standards)
**Justification**: This is a utility-focused, information-dense financial application where efficiency, data clarity, and trust are paramount. Material Design provides excellent data visualization patterns and form handling suitable for trading systems.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Light Mode: 216 87% 25% (Professional blue for headers, primary actions)
- Dark Mode: 216 87% 35% (Slightly lighter for contrast)

**Semantic Colors:**
- Buy Orders: 142 71% 35% (Green)
- Sell Orders: 0 84% 45% (Red) 
- Pending Status: 45 93% 55% (Amber)
- Executed Status: 142 71% 35% (Green)
- Error/Alert: 0 84% 60%

**Neutral Palette:**
- Background Light: 0 0% 98%
- Background Dark: 222 13% 11%
- Surface Light: 0 0% 100%
- Surface Dark: 222 13% 16%

### B. Typography
**Font Family**: Inter (Google Fonts)
- Headers: Inter 600 (Semibold)
- Body: Inter 400 (Regular)
- Data/Numbers: Inter 500 (Medium) - critical for financial data readability
- Captions: Inter 400 (Regular, smaller size)

### C. Layout System
**Spacing Units**: Tailwind units of 1, 2, 4, 6, 8, 12, 16
- Tight spacing (1, 2) for data tables and form elements
- Medium spacing (4, 6) for component separation
- Large spacing (8, 12, 16) for section breaks and page layout

### D. Component Library

**Navigation:**
- Top navigation bar with role-based menu items
- Breadcrumb navigation for complex workflows
- Tab navigation within modules (Orders, Blotter, Portfolio)

**Data Display:**
- Dense data tables with alternating row colors
- Status badges with semantic colors
- Expandable row details for order information
- Real-time update indicators

**Forms:**
- Floating label inputs for order entry
- Dropdown selectors for instruments, brokers, clients
- Dynamic Buy/Sell toggle with color feedback
- Validation states with clear error messaging

**Actions:**
- Primary buttons for critical actions (Submit Order, Execute)
- Secondary buttons for supporting actions
- Icon buttons for table actions (Edit, View, Copy)
- Confirmation modals for destructive actions

**Feedback:**
- Toast notifications for system updates
- Loading spinners for data fetching
- Progress indicators for multi-step workflows
- Success/error states with clear messaging

### E. Role-Based Interface Variations

**Account Manager View:**
- Simplified order entry focus
- Client portfolio summaries
- Streamlined navigation

**Trader View:**
- Comprehensive blotter with advanced filtering
- Quick execution controls
- Market data integration areas

**Operations View:**
- Detailed enrichment forms
- Fee calculation displays
- Audit trail prominence

**Admin View:**
- Data management tables
- System configuration panels
- User management interfaces

## Key Design Principles

1. **Data Density**: Maximize information display while maintaining readability
2. **Status Clarity**: Use consistent color coding and iconography for order states
3. **Role Context**: Adapt interface complexity based on user role requirements
4. **Audit Transparency**: Make change tracking visible and accessible
5. **Error Prevention**: Use validation and confirmation patterns to prevent costly mistakes

## Accessibility Requirements
- Maintain consistent dark mode across all form inputs and data tables
- Ensure color coding is supplemented with icons/text for color-blind users
- Implement keyboard navigation for all trading functions
- Use high contrast ratios for financial data readability