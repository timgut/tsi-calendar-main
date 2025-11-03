"use client";

import { useState, useEffect } from "react";
import { Logo } from "../Logo";
import { Menu, X, ChevronDown, Search, AlertCircle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [newsDropdownOpen, setNewsDropdownOpen] = useState(false);
  const [stadiumDropdownOpen, setStadiumDropdownOpen] = useState(false);
  const [seatingDropdownOpen, setSeatingDropdownOpen] = useState(false);
  const [mailtoUrl, setMailtoUrl] = useState('mailto:corrections@thestadiuminsiders.com?subject=Event Correction&body=Please describe the incorrect information:');

  useEffect(() => {
    setMailtoUrl(`mailto:schedules@thestadiuminsiders.com?subject=Event Correction&body=Please describe the incorrect information:%0D%0A%0D%0APage URL: ${window.location.href}`);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Logo width={100} height={100} />
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </button>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex md:items-center md:space-x-8">
            {/* News Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNewsDropdownOpen(!newsDropdownOpen)}
                className="flex items-center text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 text-md uppercase"
              >
                News <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              {newsDropdownOpen && (
                <div className="absolute z-10 mt-2 w-48 rounded-md shadow-lg bg-white border-t border-black">
                  <div className="py-1">
                    <Link
                      href="https://thestadiuminsiders.com/news"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Latest News
                    </Link>
                    <Link
                      href="https://thestadiuminsiders.com/news/baseball-news"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Baseball News
                    </Link>
                    <Link
                      href="https://thestadiuminsiders.com/news/football-news"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Football News
                    </Link>
                    <Link
                      href="https://thestadiuminsiders.com/news/basketball-news"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Basketball News
                    </Link>
                    <Link
                      href="https://thestadiuminsiders.com/news/hockey-news"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Hockey News
                    </Link>
                    <Link
                      href="https://thestadiuminsiders.com/news/soccer-news"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Soccer News
                    </Link>
                    <Link
                      href="https://thestadiuminsiders.com/news/other-sports-news"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Other Sports News
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Stadium Guides Dropdown */}
            <div className="relative">
              <button
                onClick={() => setStadiumDropdownOpen(!stadiumDropdownOpen)}
                className="flex items-center text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 text-md uppercase"
              >
                Stadium Guides <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              {stadiumDropdownOpen && (
                <div className="absolute z-10 mt-2 w-48 rounded-md shadow-lg bg-white border-t border-black">
                  <div className="py-1">
                    <Link
                      href="https://thestadiuminsiders.com/baseball-stadium-guides"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                    >
                      Baseball Stadium Guides
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Seating Charts Dropdown */}
            <div className="relative">
              <button
                onClick={() => setSeatingDropdownOpen(!seatingDropdownOpen)}
                className="flex items-center text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 text-md uppercase"
              >
                Seating Charts <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              {seatingDropdownOpen && (
                <div className="absolute z-10 mt-2 w-48 rounded-md shadow-lg bg-white border-t border-black">
                  <div className="py-1">
                    <Link
                      href="https://thestadiuminsiders.com/baseball-stadium-seating-charts/"
                      className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                      target="_blank"
                      >
                      Baseball Stadium Seating Charts
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <a
              href="https://thestadiuminsiders.com"
              target="_blank"
              className="text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 rounded-md"
            >
              <Search className="h-5 w-5" />
            </a>

            <a
              href={mailtoUrl}
              className="text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 rounded-md text-sm flex items-center gap-2"
              title="Report incorrect information"
            >
              <span className="hidden sm:inline">Report an Error</span>
              <AlertCircle className="h-5 w-5" />
            </a>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={cn("md:hidden", isOpen ? "block" : "hidden")}>
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <div className="space-y-1">
              <button
                onClick={() => setNewsDropdownOpen(!newsDropdownOpen)}
                className="flex items-center w-full text-primary font-futura font-bold text-md uppercase hover:text-gray-900 px-3 py-2 rounded-md"
              >
                News <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              {newsDropdownOpen && (
                <div className="pl-4 space-y-1 border-t border-black">
                  <Link
                    href="https://thestadiuminsiders.com/news"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Latest News
                  </Link>
                  <Link
                    href="https://thestadiuminsiders.com/news/baseball-news"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Baseball News
                  </Link>
                  <Link
                    href="https://thestadiuminsiders.com/news/football-news"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Football News
                  </Link>
                  <Link
                    href="https://thestadiuminsiders.com/news/basketball-news"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Basketball News
                  </Link>
                  <Link
                    href="https://thestadiuminsiders.com/news/hockey-news"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Hockey News
                  </Link>
                  <Link
                    href="https://thestadiuminsiders.com/news/soccer-news"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Soccer News
                  </Link>
                  <Link
                    href="https://thestadiuminsiders.com/news/other-sports-news"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Other Sports News
                  </Link>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <button
                onClick={() => setStadiumDropdownOpen(!stadiumDropdownOpen)}
                className="flex items-center w-full text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 text-md uppercase"
              >
                Stadium Guides <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              {stadiumDropdownOpen && (
                <div className="pl-4 space-y-1 border-t border-black">
                  <Link
                    href="https://thestadiuminsiders.com/baseball-stadium-guides"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Baseball Stadium Guides
                  </Link>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <button
                onClick={() => setSeatingDropdownOpen(!seatingDropdownOpen)}
                className="flex items-center w-full text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 text-md uppercase"
              >
                Seating Charts <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              {seatingDropdownOpen && (
                <div className="pl-4 space-y-1 border-t border-black">
                  <Link
                    href="https://thestadiuminsiders.com/baseball-stadium-seating-charts/"
                    className="block px-4 py-2 text-sm font-futura text-gray-700 hover:bg-gray-100 uppercase"
                    target="_blank"
                  >
                    Baseball Stadium Seating Charts
                  </Link>
                </div>
              )}
            </div>

            <a
              href="https://thestadiuminsiders.com"
              className="block text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 text-md"
            >
              <Search className="h-5 w-5" />
            </a>

            <a
              href={mailtoUrl}
              className="text-primary font-futura font-bold hover:text-gray-900 px-3 py-2 text-md text-sm flex items-center gap-2"
              title="Report incorrect information"
            >
              <span className="hidden sm:inline">Report an Error</span>
              <AlertCircle className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
