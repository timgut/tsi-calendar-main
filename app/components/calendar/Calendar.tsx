"use client";

import { CalendarInputs } from "./CalendarInputs";
import { CalendarBanner } from '../ui/CalendarBanner';
import { 
  MapPin, 
  Users, 
  Building2,
  Calendar as CalendarIcon,
  Filter,
  Star
} from 'lucide-react';

export function Calendar() {
  // Featured sections data
  const featuredSections = [
    {
      title: 'Popular Teams',
      icon: <Users className="w-5 h-5" />,
      items: [
        { name: 'New York Yankees', href: '/teams/new-york-yankees' },
        { name: 'Los Angeles Lakers', href: '/teams/los-angeles-lakers' },
        { name: 'Green Bay Packers', href: '/teams/green-bay-packers' },
        { name: 'Boston Celtics', href: '/teams/boston-celtics' },
        { name: 'Pittsburgh Steelers', href: '/teams/pittsburgh-steelers' },
        { name: 'Miami Heat', href: '/teams/miami-heat' },
      ]
    },
    {
      title: 'Top Metros',
      icon: <MapPin className="w-5 h-5" />,
      items: [
        { name: 'Houston', href: '/metros/houston' },
        { name: 'Phoenix', href: '/metros/phoenix' },
        { name: 'Seattle', href: '/metros/seattle' },
        { name: 'Denver', href: '/metros/denver' },
        { name: 'Atlanta', href: '/metros/atlanta' },
        { name: 'Detroit', href: '/metros/detroit' },
      ]
    },
    {
      title: 'Featured Venues',
      icon: <Building2 className="w-5 h-5" />,
      items: [
        { name: 'Lambeau Field', href: '/venues/lambeau-field' },
        { name: 'TD Garden', href: '/venues/td-garden' },
        { name: 'Heinz Field', href: '/venues/heinz-field' },
        { name: 'FTX Arena', href: '/venues/ftx-arena' },
        { name: 'Minute Maid Park', href: '/venues/minute-maid-park' },
        { name: 'T-Mobile Park', href: '/venues/t-mobile-park' }
      ]
    }
  ];

  const features = [
    {
      icon: <CalendarIcon className="w-6 h-6" />,
      title: "Comprehensive Calendar",
      description: "Track games and events across all major sports leagues"
    },
    {
      icon: <Filter className="w-6 h-6" />,
      title: "Advanced Filtering",
      description: "Filter by sport, league, time of day, and more"
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Metro Areas",
      description: "View all sporting events in your area"
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: "Highlight Events",
      description: "Star events to more easily organize your top picks"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-12">
          <CalendarBanner className="mb-8" />
          
          {/* Project Description */}
          <div className="max-w-3xl mx-auto text-center mb-8">
            <p className="text-lg text-gray-600">
              Your ultimate destination for tracking sporting events across the country. 
              From team and venue calendars to metro area events, find and follow the events that matter to you.
            </p>
          </div>

          {/* Calendar Inputs */}
          <div className="max-w-7xl mx-auto p-6">
            <CalendarInputs />
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-center mb-8">Everything You Need</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white rounded-xl p-6 text-center shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links Grid */}
        <div>
          <h2 className="text-2xl font-semibold text-center mb-8">Popular Calendars</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredSections.map((section, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-sm overflow-hidden"
              >
                <div className="px-6 py-4 bg-primary/5 border-b border-primary/10">
                  <div className="flex items-center gap-2 text-primary">
                    {section.icon}
                    <h2 className="font-semibold">{section.title}</h2>
                  </div>
                </div>
                <div className="p-4">
                  <ul className="space-y-2">
                    {section.items.map((item, itemIndex) => (
                      <li key={itemIndex}>
                        <a
                          href={item.href}
                          className="block px-3 py-2 rounded-md hover:bg-gray-50 text-gray-700 hover:text-primary transition-colors"
                        >
                          {item.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
