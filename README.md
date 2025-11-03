# The Stadium Insiders Ultimate Sports Calendar

A modern, interactive sports calendar application that helps fans track games and events across multiple sports, teams, and venues.

## Features

### Calendar Views
- **Month View**: Traditional calendar layout showing events by day
- **List View**: Chronological list of events with detailed information
- **Multiple Calendar Types**:
  - Team Calendars: Track specific team schedules
  - Metro Calendars: View all sporting events in a metropolitan area
  - Venue Calendars: See all events at specific venues

### Advanced Filtering
- Filter by:
  - Sports (Baseball, Basketball, Football, etc.)
  - Leagues (MLB, NBA, NFL, etc.)
  - Event Types (Regular Season, Preseason, Postseason)
  - Time of Day (Before/After 5 PM)
  - Home/Away Games (for team calendars)
  - Venues

### Event Features
- Detailed event information including:
  - Teams playing
  - Date and time
  - Venue details
  - Stadium guides
  - Ticketing options
- Event starring/favoriting
- Mobile-optimized event cards
- Sport-specific styling and theming

### User Interface
- Responsive design for all screen sizes
- Interactive calendar navigation
- Easy switching between month and list views
- Clean, modern aesthetic with sport-specific theming
- Smooth animations and transitions

## Technical Details

### Built With
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Lucide Icons
- date-fns for date manipulation

### Key Components
- `MonthView`: Main calendar grid component
- `ListView`: Alternative list-based view
- `EventCard`: Individual event display component
- `EventModal`: Detailed event information modal
- `Select`: Custom multi-select filter component

### Data Structure
Events include:
```typescript
interface Event {
  id: string
  name: string
  sport: string
  league: string
  type: string
  startDate: string
  startTime: string
  homeTeam: Team
  awayTeam: Team
  venue: Venue
  ticketing: TicketingInfo
  stadiumGuideLink?: string
  promotions?: Promotion[]
}
```

## Getting Started

1. Clone the repository:
```bash
git clone https://github.com/yourusername/tsi-ultimate-calendar.git
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Stadium Insiders team for venue and event data
- Sports data providers
- Open source community for various tools and libraries used in this project
