import Link from 'next/link';
import { CalendarBanner } from './CalendarBanner';
import { MapPin, Users, Building2, Home } from 'lucide-react';

interface ErrorPageProps {
  type: 'team' | 'metro' | 'venue' | '404';
  message?: string;
  searchTerm?: string;
}

export function ErrorPage({ type, message, searchTerm }: ErrorPageProps) {
  const getContent = () => {
    switch (type) {
      case 'team':
        return {
          title: 'Team Not Found',
          message: message || `We couldn't find the team "${searchTerm}"`,
          icon: <Users className="w-12 h-12 text-primary" />,
          suggestions: [
            { text: 'Check the team name spelling', icon: '✓' },
            { text: 'Try using the full team name', icon: '✎' },
            { text: 'The team might have relocated or changed names', icon: '↺' }
          ]
        };
      case 'metro':
        return {
          title: 'Metro Area Not Found',
          message: message || `We couldn't find the metro area "${searchTerm}"`,
          icon: <MapPin className="w-12 h-12 text-primary" />,
          suggestions: [
            { text: 'Verify the metro area name', icon: '✓' },
            { text: 'Try searching by state or region', icon: '🔍' },
            { text: 'Check for alternative metro names', icon: '↺' }
          ]
        };
      case 'venue':
        return {
          title: 'Venue Not Found',
          message: message || `We couldn't find the venue "${searchTerm}"`,
          icon: <Building2 className="w-12 h-12 text-primary" />,
          suggestions: [
            { text: 'Check the venue name spelling', icon: '✓' },
            { text: 'The venue might have a new name', icon: '↺' },
            { text: 'Try going back to the homepage and searching again using our search bar', icon: '🔍' }
          ]
        };
      case '404':
      default:
        return {
          title: 'Page Not Found',
          message: "Oops! The page you're looking for doesn't exist.",
          icon: <Home className="w-12 h-12 text-primary" />,
          suggestions: [
            { text: 'Check the URL for typos', icon: '✓' },
            { text: 'The page might have moved', icon: '↺' },
            { text: 'Return to homepage', icon: '🏠' }
          ]
        };
    }
  };

  const content = getContent();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CalendarBanner />
        
        <div className="mt-8 bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Background Pattern */}
          <div className="relative h-32 bg-primary/10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>

          {/* Content */}
          <div className="relative px-6 sm:px-8 py-16 -mt-16">
            <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
              {/* Icon */}
              <div className="p-4 bg-white rounded-full shadow-md mb-6">
                {content.icon}
              </div>

              {/* Title & Message */}
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {content.title}
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                {content.message}
              </p>

              {/* Suggestions */}
              <div className="w-full max-w-md bg-gray-50 rounded-lg p-6 mb-8">
                <h2 className="text-sm font-semibold text-gray-900 mb-4">
                  Helpful Suggestions
                </h2>
                <ul className="space-y-3">
                  {content.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-center gap-3 text-gray-600">
                      <span className="flex-shrink-0 w-6 h-6 flex items-center text-left justify-center bg-primary/10 rounded-full text-primary">
                        {suggestion.icon}
                      </span>
                      <span className="text-left">{suggestion.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/"
                  className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
                >
                  Return Home
                </Link>
                <Link
                  href="mailto:support@thestadiuminsiders.com"
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 