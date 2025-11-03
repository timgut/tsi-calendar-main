import Link from "next/link";

export function Footer() {
  const keyTeams = [
    { name: "New York Yankees", href: "/teams/new-york-yankees" },
    { name: "Los Angeles Lakers", href: "/teams/los-angeles-lakers" },
    { name: "Dallas Cowboys", href: "/teams/dallas-cowboys" },
    { name: "Boston Celtics", href: "/teams/boston-celtics" },
    { name: "Chicago Cubs", href: "/teams/chicago-cubs" },
    { name: "Green Bay Packers", href: "/teams/green-bay-packers" },
    { name: "LA Dodgers", href: "/teams/los-angeles-dodgers" },
    { name: "Golden State Warriors", href: "/teams/golden-state-warriors" },
    { name: "New England Patriots", href: "/teams/new-england-patriots" },
    { name: "Boston Red Sox", href: "/teams/boston-red-sox" },
  ];

  const keyMetros = [
    { name: "New York", href: "/metros/new-york" },
    { name: "Los Angeles", href: "/metros/los-angeles" },
    { name: "Chicago", href: "/metros/chicago" },
    { name: "Boston", href: "/metros/boston" },
    { name: "Dallas", href: "/metros/dallas" },
    { name: "San Francisco", href: "/metros/san-francisco" },
    { name: "Miami", href: "/metros/miami" },
    { name: "Philadelphia", href: "/metros/philadelphia" },
    { name: "Houston", href: "/metros/houston" },
    { name: "Phoenix", href: "/metros/phoenix" },
  ];

  const keyVenues = [
    { name: "Yankee Stadium", href: "/venues/yankee-stadium" },
    { name: "Madison Square Garden", href: "/venues/madison-square-garden" },
    { name: "Fenway Park", href: "/venues/fenway-park" },
    { name: "Wrigley Field", href: "/venues/wrigley-field" },
    { name: "Dodger Stadium", href: "/venues/dodger-stadium" },
    { name: "AT&T Stadium", href: "/venues/att-stadium" },
    { name: "Lambeau Field", href: "/venues/lambeau-field" },
    { name: "TD Garden", href: "/venues/td-garden" },
    { name: "Chase Center", href: "/venues/chase-center" },
    { name: "Crypto.com Arena", href: "/venues/crypto-com-arena" },
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Popular Teams */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Popular Teams</h3>
            <ul className="space-y-2">
              {keyTeams.map((team) => (
                <li key={team.href}>
                  <Link href={team.href} className="text-gray-300 hover:text-white text-sm">
                    {team.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Metros */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Popular Metros</h3>
            <ul className="space-y-2">
              {keyMetros.map((metro) => (
                <li key={metro.href}>
                  <Link href={metro.href} className="text-gray-300 hover:text-white text-sm">
                    {metro.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Venues */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Popular Venues</h3>
            <ul className="space-y-2">
              {keyVenues.map((venue) => (
                <li key={venue.href}>
                  <Link href={venue.href} className="text-gray-300 hover:text-white text-sm">
                    {venue.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact & Legal</h3>
            <ul className="space-y-2">
              <li>
                <a 
                  href="mailto:hello@thestadiuminsiders.com"
                  className="text-gray-300 hover:text-white text-sm"
                >
                  Contact Us
                </a>
              </li>
              <li>
                <Link href="/privacy" className="text-gray-300 hover:text-white text-sm">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-gray-300 hover:text-white text-sm">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} The Stadium Insiders. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
