# EventHub - College Event Management Platform

A beautiful, modern, and comprehensive centralized digital platform for managing college events end-to-end. Built with pure HTML, CSS, and JavaScript - no backend required!

## 🎯 Features

### 1. **Event Management** (`events.html`)
- Create, edit, and delete events with detailed information
- Filter events by upcoming, past, or today
- Search functionality for quick event lookup
- Beautiful card-based UI with date badges
- Real-time statistics display

### 2. **Fund Transparency** (`funds.html`)
- Complete financial tracking with income and expenses
- Visual charts showing financial overview
- Detailed transaction history
- Income sources breakdown (sponsors, stalls, college)
- Expense categories tracking
- Real-time balance calculation

### 3. **Online Stall Booking** (`stalls.html`)
- Digital stall booking system for vendors
- Link stalls to specific events
- Track vendor details and payments
- Filter by event and stall type
- Automatic income record creation

### 4. **Sponsor Management** (`sponsors.html`)
- Comprehensive sponsor database
- Track sponsor contributions
- AI-powered suggestions for potential sponsors
- Industry categorization
- Search and filter functionality
- Ranking system for top contributors

### 5. **QR-Based Crowd Management** (`crowd.html`)
- Generate QR passes for events
- Real-time entry tracking
- Entry log with timestamps
- Event-based filtering
- Secure pass validation system

### 6. **Reports & Analytics** (`reports.html`)
- Financial overview charts (income vs expenses)
- Income sources breakdown
- Expense categories analysis
- Crowd analytics by event
- Entry timeline visualization
- Detailed event summaries
- Key metrics dashboard

## 🚀 Getting Started

### Quick Start
1. **Open the Application**
   - Simply open `index.html` in any modern web browser
   - No installation, no server setup required!

2. **Navigate Between Pages**
   - Use the navigation menu at the top
   - Each section has its own dedicated page
   - All data persists across pages using browser LocalStorage

3. **Initial Data**
   - The application comes with sample data for demonstration
   - All data is stored locally in your browser

## 📁 Project Structure

```
├── index.html          # Dashboard/Home page
├── events.html         # Event Management page
├── funds.html          # Fund Transparency page
├── stalls.html         # Stall Booking page
├── sponsors.html       # Sponsor Management page
├── crowd.html          # Crowd Management page
├── reports.html        # Reports & Analytics page
├── styles.css          # Main stylesheet (shared across all pages)
├── shared.js           # Shared utilities and data storage
├── dashboard.js        # Dashboard-specific functionality
├── events.js           # Events page functionality
├── funds.js            # Funds page functionality
├── stalls.js           # Stalls page functionality
├── sponsors.js         # Sponsors page functionality
├── crowd.js            # Crowd management functionality
└── reports.js          # Reports page functionality
```

## 🎨 Design Features

- **Modern UI/UX**: Beautiful gradient designs, smooth animations, and intuitive navigation
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Color-Coded System**: Visual indicators for different statuses and types
- **Interactive Elements**: Hover effects, transitions, and engaging user interactions
- **Information Cards**: Clear statistics and metrics display
- **Professional Charts**: Visual data representation using Chart.js

## 💾 Data Storage

- **LocalStorage**: All data is stored locally in your browser
- **No Backend**: Completely frontend-only solution
- **Data Persistence**: Data persists between sessions
- **Privacy**: All data stays on your device

## 🔧 Technology Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with gradients, animations, and responsive design
- **JavaScript (ES6+)**: Vanilla JavaScript, no frameworks
- **Chart.js**: For beautiful charts and graphs
- **QRCode.js**: For QR code generation
- **Font Awesome**: For icons
- **Google Fonts (Poppins)**: Modern typography

## 📱 Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Modern mobile browsers

## 🎯 Usage Guide

### Dashboard (`index.html`)
- Overview of all key metrics
- Quick access to all features
- Recent activity feed
- Upcoming events preview
- Financial summary

### Adding Events
1. Navigate to Events page
2. Click "Add New Event"
3. Fill in event details
4. Save to create the event

### Managing Funds
1. Go to Funds page
2. Click "Add Income" or "Add Expense"
3. Select source/category
4. Enter amount and description
5. All transactions are automatically tracked

### Booking Stalls
1. Navigate to Stalls page
2. Click "Book a Stall"
3. Select event and enter vendor details
4. Payment automatically creates income record

### Managing Sponsors
1. Go to Sponsors page
2. Add sponsor details manually
3. Or use "AI Suggestions" for recommendations
4. Track contributions and industry

### QR Pass Management
1. Select an event from dropdown
2. Click "Generate QR Pass"
3. QR code will be displayed
4. Use scanner to validate entries

### Viewing Reports
1. Navigate to Reports page
2. Select event filter (optional)
3. View comprehensive analytics
4. Financial charts and crowd data

## 🌟 Key Highlights

- **No Backend Required**: Pure frontend solution
- **Multi-Page Architecture**: Separate pages for better organization
- **Beautiful Design**: Modern, attractive UI with animations
- **Informative**: Rich statistics and analytics
- **User-Friendly**: Intuitive navigation and clear information
- **Responsive**: Works on all devices
- **Fast**: Lightweight and performant

## 📊 Sample Data

The application includes sample data:
- 2 sample events
- Sample financial transactions
- 1 sample sponsor
- Ready to use immediately!

## 🔮 Future Enhancements

- Export reports to PDF
- Email notifications
- Multi-user support
- Cloud storage integration
- Real QR scanner integration (camera API)
- Advanced AI sponsor matching
- Event calendar view
- Email reminders

## 📝 Notes

- This is a frontend-only application
- No backend/server required
- Data is stored locally in browser LocalStorage
- QR scanner is simulated (production would use device camera API)
- AI suggestions are rule-based simulations
- To reset data, clear browser LocalStorage

## 🎓 Perfect For

- College event committees
- Student organizations
- Event management teams
- Fundraising coordinators
- Campus activities departments

## 📄 License

Open source - feel free to modify and use as needed.

---

**Built with ❤️ for efficient college event management**
